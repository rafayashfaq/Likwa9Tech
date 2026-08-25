"use client";

import { useEffect, useState } from "react";
import { useVoiceAgent } from "@/hooks/useVoiceAgent";
import { CallVisualizer } from "./CallVisualizer";
import { TranscriptPanel } from "./TranscriptPanel";
import { OBJECTION_PRESETS, AGENT_NAME, COMPANY_NAME } from "@/lib/agent-config";
import {
  PhoneCall,
  PhoneOff,
  Mic,
  MicOff,
  Settings,
  Send,
  Zap,
  RotateCcw,
  Key,
  Volume2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

export function VoiceAgentPanel() {
  const {
    status,
    transcript,
    error,
    isSpeaking,
    isListening,
    isMuted,
    audioLevel,
    customApiKey,
    modelName,
    setCustomApiKey,
    startCall,
    endCall,
    reset,
    toggleMute,
    sendUserMessage,
    triggerObjection,
  } = useVoiceAgent();

  const [textInput, setTextInput] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(customApiKey);
  const [callDuration, setCallDuration] = useState(0);

  // Call timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === "active") {
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(timer);
  }, [status]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || status !== "active") return;
    sendUserMessage(textInput);
    setTextInput("");
  };

  const handleSaveSettings = () => {
    setCustomApiKey(tempApiKey.trim());
    setShowSettings(false);
  };

  return (
    <div className="w-full space-y-6">
      {/* Main Agent Card */}
      <div className="glass rounded-3xl p-6 md:p-8 relative overflow-hidden border border-white/10 shadow-2xl">
        {/* Top Header & Status */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-brand-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/25">
                {AGENT_NAME.charAt(0)}
              </div>
              <span
                className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-900 ${
                  status === "active"
                    ? "bg-emerald-500 animate-pulse"
                    : status === "connecting"
                    ? "bg-amber-500 animate-ping"
                    : "bg-slate-500"
                }`}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">{AGENT_NAME}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider bg-brand-500/20 text-brand-300 border border-brand-500/30 uppercase">
                  Grok AI SDR
                </span>
              </div>
              <p className="text-xs text-white/50">
                Sales Development Rep &middot; {COMPANY_NAME}
              </p>
            </div>
          </div>

          {/* Status Badge & Actions */}
          <div className="flex items-center gap-3">
            {status === "active" && (
              <div className="px-3.5 py-1.5 rounded-full glass text-xs font-mono text-emerald-400 border border-emerald-500/30 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {formatDuration(callDuration)}
              </div>
            )}

            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2.5 rounded-xl glass hover:bg-white/10 text-white/70 hover:text-white transition-all"
              title="Grok API Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mt-4 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" />
            <div className="flex-1">
              <p className="font-semibold">Call Status Alert</p>
              <p className="text-xs text-rose-300/80 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Audio Wave Visualizer */}
        {status === "active" && (
          <CallVisualizer
            isSpeaking={isSpeaking}
            isListening={isListening}
            audioLevel={audioLevel}
          />
        )}

        {/* Main Call Controls */}
        <div className="my-6 flex flex-wrap items-center justify-center gap-4">
          {status === "idle" || status === "ended" || status === "error" ? (
            <button
              onClick={startCall}
              className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-semibold text-base shadow-xl shadow-emerald-900/30 hover:shadow-emerald-900/50 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <PhoneCall className="w-5 h-5" />
              Start Cold Call with Alex
            </button>
          ) : (
            <>
              <button
                onClick={toggleMute}
                className={`p-4 rounded-2xl font-medium text-sm flex items-center gap-2 transition-all ${
                  isMuted
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    : "glass hover:bg-white/10 text-white/80"
                }`}
                title={isMuted ? "Unmute Mic" : "Mute Mic"}
              >
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                {isMuted ? "Muted" : "Mute Mic"}
              </button>

              <button
                onClick={endCall}
                className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-base shadow-xl shadow-rose-950/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <PhoneOff className="w-5 h-5" />
                End Call
              </button>
            </>
          )}

          {status === "ended" && (
            <button
              onClick={reset}
              className="p-4 rounded-2xl glass hover:bg-white/10 text-white/70 hover:text-white flex items-center gap-2 transition-all"
              title="Reset Call"
            >
              <RotateCcw className="w-5 h-5" />
              Reset
            </button>
          )}
        </div>

        {/* Text Input Option during Call */}
        {status === "active" && (
          <form onSubmit={handleTextSubmit} className="mt-4 flex gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Or type a message to Alex (e.g. 'How much does it cost?')..."
              className="flex-1 px-4 py-3 rounded-xl glass text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-brand-500 border border-white/10"
            />
            <button
              type="submit"
              disabled={!textInput.trim()}
              className="px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-medium text-sm flex items-center gap-2 disabled:opacity-40 transition-all"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        )}

        {/* Objection Handling Quick Test Suite */}
        <div className="mt-8 pt-6 border-t border-white/10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-semibold text-white/80 uppercase tracking-wider">
                Likva9 Assessment Objection Matrix (1-Click Test Triggers)
              </h3>
            </div>
            <span className="text-[11px] text-white/40 hidden sm:inline">
              Test how Grok handles objections naturally
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {OBJECTION_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => triggerObjection(preset.text)}
                disabled={status !== "active"}
                className="px-3 py-2 rounded-xl glass hover:bg-brand-500/20 text-left text-xs font-medium text-white/80 hover:text-white border border-white/5 hover:border-brand-500/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed group flex flex-col justify-between"
              >
                <span className="text-[10px] text-brand-300 font-semibold uppercase tracking-wider block mb-0.5">
                  {preset.category}
                </span>
                <span className="truncate group-hover:whitespace-normal">
                  {preset.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Transcript Panel */}
      <TranscriptPanel entries={transcript} />

      {/* Settings Modal Drawer */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
          <div className="glass rounded-3xl max-w-md w-full p-6 border border-white/10 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-brand-400" />
                <h3 className="font-bold text-white text-lg">Grok API Configuration</h3>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="text-white/50 hover:text-white text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">
                  xAI Grok API Key
                </label>
                <input
                  type="password"
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  placeholder="xai-xxxxxxxxxxxxxxxxxxxx"
                  className="w-full px-4 py-3 rounded-xl glass text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-brand-500 border border-white/10"
                />
                <p className="text-[11px] text-white/40 mt-1.5">
                  If left empty, the server environment key or interactive Grok SDR simulation mode will be used.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-xs text-brand-200 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 shrink-0 text-brand-400 mt-0.5" />
                <span>
                  Model selected: <strong className="text-white font-mono">{modelName}</strong>.
                  Your key is never stored permanently and is sent securely via HTTPS.
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2.5 rounded-xl glass text-xs font-medium text-white/70 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSettings}
                className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs shadow-lg shadow-brand-900/40"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
