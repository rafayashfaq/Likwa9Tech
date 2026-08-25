import { Phone, Sparkles, Shield, MessageCircle, Bot, Zap, Cpu } from "lucide-react";
import { VoiceAgentPanel } from "@/components/VoiceAgentPanel";
import { AGENT_NAME, COMPANY_NAME } from "@/lib/agent-config";

export default function Home() {
  return (
    <main className="min-h-screen relative overflow-hidden bg-slate-950 text-white selection:bg-brand-500 selection:text-white">
      {/* Dynamic ambient gradient background */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-900/40 via-slate-950 to-slate-950" />
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-brand-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        {/* Likva9 Assessment Header */}
        <header className="text-center mb-10 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-semibold text-brand-300 mb-6 border border-brand-500/20 shadow-lg shadow-brand-950/50">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Likva9 Technical Assessment Submission &middot; 2026
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 leading-tight">
            Cold-Calling <span className="gradient-text">AI Voice Agent</span>
          </h1>
          <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Powered by <strong className="text-white">xAI Grok API</strong> with real-time speech synthesis, human-like voice responses, and graceful objection handling.
          </p>
        </header>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <FeatureCard
            icon={<Cpu className="w-5 h-5" />}
            title="Grok Intelligence"
            description="Powered by xAI's Grok API for fast, human-like conversational reasoning"
          />
          <FeatureCard
            icon={<MessageCircle className="w-5 h-5" />}
            title="Objection Handling"
            description="Gracefully handles 'not interested', 'send email', competitor, and timing objections"
          />
          <FeatureCard
            icon={<Phone className="w-5 h-5" />}
            title="Fluid Voice Agent"
            description="Real-time Speech Recognition & Text-to-Speech synthesis with animated waveform"
          />
        </div>

        {/* Voice Agent Panel */}
        <VoiceAgentPanel />

        {/* Evaluation Summary Footer */}
        <footer className="mt-16 text-center text-xs text-slate-500 border-t border-slate-800/80 pt-8">
          <p className="flex items-center justify-center gap-2">
            <span>Built for Likva9 Technical Assessment</span>
            <span>&middot;</span>
            <span>Candidate: Rafay</span>
            <span>&middot;</span>
            <span className="text-brand-400">Powered by xAI Grok API</span>
          </p>
        </footer>
      </div>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="glass rounded-2xl p-5 border border-white/5 hover:border-white/15 transition-all">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2.5 rounded-xl bg-brand-500/20 text-brand-300">
          {icon}
        </div>
        <h3 className="font-semibold text-white/90 text-sm">{title}</h3>
      </div>
      <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
    </div>
  );
}
