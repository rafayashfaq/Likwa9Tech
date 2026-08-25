export type CallStatus = "idle" | "connecting" | "active" | "ended" | "error";

export interface TranscriptEntry {
  id: string;
  role: "agent" | "user";
  text: string;
  timestamp: Date;
  isFinal: boolean;
}

export interface ObjectionPreset {
  id: string;
  label: string;
  text: string;
  category: string;
}

export interface AgentVoiceSettings {
  pitch: number;
  rate: number;
  voiceURI: string | null;
}
