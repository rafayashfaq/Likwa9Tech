"use client";

import { useEffect, useRef, useState } from "react";
import type { TranscriptEntry } from "@/lib/types";
import { AGENT_NAME } from "@/lib/agent-config";
import { Copy, Check, Download, Bot, User } from "lucide-react";

interface TranscriptPanelProps {
  entries: TranscriptEntry[];
}

export function TranscriptPanel({ entries }: TranscriptPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries]);

  const handleCopy = () => {
    const fullText = entries
      .map(
        (e) =>
          `[${new Date(e.timestamp).toLocaleTimeString()}] ${
            e.role === "agent" ? AGENT_NAME : "You"
          }: ${e.text}`
      )
      .join("\n");
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const fullText = entries
      .map(
        (e) =>
          `[${new Date(e.timestamp).toLocaleTimeString()}] ${
            e.role === "agent" ? AGENT_NAME : "You"
          }: ${e.text}`
      )
      .join("\n");
    const blob = new Blob([fullText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `likva9-grok-call-transcript-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/40 rounded-2xl border border-white/10 overflow-hidden">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-white/5">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <h3 className="text-xs font-semibold text-white/70 uppercase tracking-wider">
            Live Call Transcript
          </h3>
        </div>

        {entries.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg glass text-white/70 hover:text-white transition-colors"
              title="Copy transcript"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg glass text-white/70 hover:text-white transition-colors"
              title="Download transcript"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          </div>
        )}
      </div>

      {/* Transcript List */}
      <div className="flex-1 px-5 py-4 min-h-[220px] max-h-[380px] overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-white/10">
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center text-white/40">
            <Bot className="w-8 h-8 mb-2 stroke-[1.5] text-brand-400/60" />
            <p className="text-sm">Call is inactive.</p>
            <p className="text-xs text-white/30 mt-1">
              Click &quot;Start Call&quot; to begin your cold-calling conversation with Alex.
            </p>
          </div>
        ) : (
          entries.map((entry) => (
            <div
              key={entry.id}
              className={`flex gap-3 animate-fade-in ${
                entry.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-md ${
                  entry.role === "agent"
                    ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white"
                    : "bg-slate-700 text-white/80"
                }`}
              >
                {entry.role === "agent" ? (
                  <Bot className="w-4 h-4" />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </div>

              <div
                className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  entry.role === "agent"
                    ? "bg-indigo-950/60 border border-indigo-500/20 text-indigo-50 rounded-tl-xs shadow-sm"
                    : "bg-slate-800/80 border border-slate-700/50 text-white/90 rounded-tr-xs shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-1">
                  <span className="text-[11px] font-semibold tracking-wide text-white/60">
                    {entry.role === "agent" ? `${AGENT_NAME} (CloudFlow SDR)` : "You (Prospect)"}
                  </span>
                  <span className="text-[10px] text-white/40">
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                </div>
                <p className="whitespace-pre-wrap">{entry.text}</p>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
