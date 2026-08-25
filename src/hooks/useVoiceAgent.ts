"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CallStatus, TranscriptEntry, AgentVoiceSettings } from "@/lib/types";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useVoiceAgent() {
  const [status, setStatus] = useState<CallStatus>("idle");
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [customApiKey, setCustomApiKey] = useState<string>("");
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [modelName, setModelName] = useState<string>("grok-2-latest");

  const [voiceSettings, setVoiceSettings] = useState<AgentVoiceSettings>({
    pitch: 1.0,
    rate: 1.0,
    voiceURI: null,
  });

  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const historyRef = useRef<Array<{ role: string; content: string }>>([]);

  // Sync history ref whenever transcript changes
  useEffect(() => {
    historyRef.current = transcript.map((t) => ({
      role: t.role,
      content: t.text,
    }));
  }, [transcript]);

  // Audio level monitoring for visualizer
  const stopAudioMonitoring = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  const startAudioMonitoring = useCallback(async (stream: MediaStream) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateLevel = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        const normalized = Math.min(1, average / 128);
        setAudioLevel(normalized);
        animFrameRef.current = requestAnimationFrame(updateLevel);
      };
      updateLevel();
    } catch {
      // Ignore audio level monitoring errors
    }
  }, []);

  // Text to Speech synthesis helper
  const speakText = useCallback(
    (text: string, onEnd?: () => void) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        onEnd?.();
        return;
      }

      window.speechSynthesis.cancel(); // Cancel any ongoing speech
      setIsSpeaking(true);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = voiceSettings.pitch;
      utterance.rate = voiceSettings.rate;

      // Select natural voice if available
      const voices = window.speechSynthesis.getVoices();
      if (voiceSettings.voiceURI) {
        const found = voices.find((v) => v.voiceURI === voiceSettings.voiceURI);
        if (found) utterance.voice = found;
      } else {
        const preferred = voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            (v.name.includes("Natural") ||
              v.name.includes("Google") ||
              v.name.includes("Samantha") ||
              v.name.includes("Daniel") ||
              v.name.includes("Alex"))
        );
        if (preferred) utterance.voice = preferred;
      }

      utterance.onend = () => {
        setIsSpeaking(false);
        onEnd?.();
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
        onEnd?.();
      };

      window.speechSynthesis.speak(utterance);
    },
    [voiceSettings]
  );

  // Send user message to Grok API backend route
  const sendUserMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      const userEntry: TranscriptEntry = {
        id: generateId(),
        role: "user",
        text,
        timestamp: new Date(),
        isFinal: true,
      };

      setTranscript((prev) => [...prev, userEntry]);
      setIsListening(false);

      const currentHistory = [...historyRef.current, { role: "user", content: text }];

      try {
        const response = await fetch("/api/grok", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(customApiKey ? { "x-grok-api-key": customApiKey } : {}),
          },
          body: JSON.stringify({
            messages: currentHistory,
            customApiKey,
          }),
        });

        if (!response.ok) {
          throw new Error(`API error ${response.status}`);
        }

        const data = await response.json();
        const replyText = data.response || "I hear you, could you elaborate?";
        if (data.modelUsed) {
          setModelName(data.modelUsed);
        }

        const agentEntry: TranscriptEntry = {
          id: generateId(),
          role: "agent",
          text: replyText,
          timestamp: new Date(),
          isFinal: true,
        };

        setTranscript((prev) => [...prev, agentEntry]);

        // Speak Grok's response out loud
        speakText(replyText, () => {
          if (recognitionRef.current && status === "active" && !isMuted) {
            try {
              recognitionRef.current.start();
              setIsListening(true);
            } catch {
              // Ignore if already active
            }
          }
        });
      } catch (err) {
        console.error("Grok response error:", err);
        const errMessage = "Sorry, I had trouble connecting to Grok API. Let's try again.";
        setError(errMessage);
        const errEntry: TranscriptEntry = {
          id: generateId(),
          role: "agent",
          text: errMessage,
          timestamp: new Date(),
          isFinal: true,
        };
        setTranscript((prev) => [...prev, errEntry]);
        speakText(errMessage);
      }
    },
    [customApiKey, isMuted, speakText, status]
  );

  // Initialize Speech Recognition (STT)
  const initSpeechRecognition = useCallback(() => {
    if (typeof window === "undefined") return null;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) return null;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      const results = event.results;
      const lastIndex = results.length - 1;
      const text = results[lastIndex][0].transcript;

      if (results[lastIndex].isFinal && text.trim()) {
        recognition.stop();
        sendUserMessage(text);
      }
    };

    recognition.onerror = (e: any) => {
      if (e.error !== "no-speech") {
        console.warn("Speech recognition error:", e.error);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    return recognition;
  }, [sendUserMessage]);

  // Clean up all resources
  const cleanup = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    stopAudioMonitoring();
    setIsSpeaking(false);
    setIsListening(false);
  }, [stopAudioMonitoring]);

  // Start Voice Call
  const startCall = useCallback(async () => {
    setError(null);
    setTranscript([]);
    setStatus("connecting");

    try {
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      startAudioMonitoring(stream);

      // Setup STT
      const recognition = initSpeechRecognition();
      recognitionRef.current = recognition;

      setStatus("active");

      // Opening Greeting from Alex Rivera (SDR)
      const greeting =
        "Hi there! This is Alex Rivera calling from CloudFlow. I noticed your team works with workflow automations. Do you have 2 minutes to chat?";

      const greetingEntry: TranscriptEntry = {
        id: generateId(),
        role: "agent",
        text: greeting,
        timestamp: new Date(),
        isFinal: true,
      };

      setTranscript([greetingEntry]);

      // Speak opening greeting out loud
      speakText(greeting, () => {
        if (recognitionRef.current && !isMuted) {
          try {
            recognitionRef.current.start();
            setIsListening(true);
          } catch {}
        }
      });
    } catch (err) {
      cleanup();
      const message =
        err instanceof Error ? err.message : "Microphone access is required for voice calls.";
      setError(message);
      setStatus("error");
    }
  }, [cleanup, initSpeechRecognition, isMuted, speakText, startAudioMonitoring]);

  // End Call
  const endCall = useCallback(() => {
    cleanup();
    setStatus("ended");
  }, [cleanup]);

  // Reset Call
  const reset = useCallback(() => {
    cleanup();
    setStatus("idle");
    setTranscript([]);
    setError(null);
  }, [cleanup]);

  // Toggle Mute Microphone
  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (recognitionRef.current) {
        if (next) {
          try {
            recognitionRef.current.stop();
          } catch {}
          setIsListening(false);
        } else if (status === "active" && !isSpeaking) {
          try {
            recognitionRef.current.start();
            setIsListening(true);
          } catch {}
        }
      }
      return next;
    });
  }, [isSpeaking, status]);

  // Trigger preset objection for testing
  const triggerObjection = useCallback(
    (objectionText: string) => {
      if (status !== "active") return;
      sendUserMessage(objectionText);
    },
    [sendUserMessage, status]
  );

  return {
    status,
    transcript,
    error,
    isSpeaking,
    isListening,
    isMuted,
    audioLevel,
    customApiKey,
    modelName,
    voiceSettings,
    setCustomApiKey,
    setVoiceSettings,
    startCall,
    endCall,
    reset,
    toggleMute,
    sendUserMessage,
    triggerObjection,
  };
}
