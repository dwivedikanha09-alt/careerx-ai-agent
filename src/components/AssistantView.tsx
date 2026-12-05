import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Loader2, User, Sparkles, RotateCcw } from 'lucide-react';
import { AssistantMessage, ResumeIntelligenceData } from '../types/career';

interface AssistantViewProps {
  resumeData: ResumeIntelligenceData;
  messages: AssistantMessage[];
  onSendMessage: (content: string) => Promise<void>;
  onResetChat: () => void;
  isReplying: boolean;
  error: string | null;
}

const STARTER_PROMPTS = [
  'Draft a sharp 2-line executive summary for my resume',
  'Rewrite my FinPulse Analytics bullet with stronger business impact',
  'What system design topics should I prep for Principal AI roles?',
  'Which 3 skill gaps give the highest ROI for my next jump?',
];

export const AssistantView: React.FC<AssistantViewProps> = ({
  resumeData,
  messages,
  onSendMessage,
  onResetChat,
  isReplying,
  error,
}) => {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isReplying]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isReplying) return;
    setInput('');
    await onSendMessage(trimmed);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] leading-8 font-semibold text-on-surface tracking-tight">
            AI Career Assistant
          </h1>
          <p className="text-[14px] text-on-surface-variant">
            Context-aware resume coaching, interview prep, and compensation strategy grounded in{' '}
            <span className="text-on-surface font-medium">{resumeData.candidate_name}</span>&apos;s parsed profile.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetChat}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface-container-high border border-outline-variant/40 text-xs font-medium text-on-surface hover:border-primary/50 self-start whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New Thread</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Chat Canvas (8 cols) */}
        <section className="lg:col-span-8 bg-surface-container-low border border-outline-variant/30 rounded-xl flex flex-col h-[580px]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                    msg.role === 'assistant'
                      ? 'bg-primary-container/15 border-primary/30 text-primary'
                      : 'bg-secondary/15 border-secondary/30 text-secondary'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <Bot className="w-4 h-4" />
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                </div>
                <div
                  className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-6 whitespace-pre-wrap ${
                    msg.role === 'assistant'
                      ? 'bg-surface-container border border-outline-variant/30 text-on-surface'
                      : 'bg-primary-container/20 border border-primary/30 text-on-surface'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {isReplying && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary-container/15 border border-primary/30 text-primary flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="rounded-xl px-4 py-3 bg-surface-container border border-outline-variant/30 text-xs text-on-surface-variant flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span>Analyzing resume context...</span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-error-container/25 border border-error/40 text-xs text-error">
                {error}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-outline-variant/25 flex items-center gap-3 bg-surface-container-lowest/60 rounded-b-xl"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for bullet rewrites, interview prep, or offer negotiation..."
              className="flex-1 bg-surface-container border border-outline-variant/40 rounded-lg px-3.5 py-2.5 text-sm text-on-surface placeholder-outline focus:border-primary outline-none"
            />
            <button
              type="submit"
              disabled={isReplying || !input.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary-container text-on-primary-container text-sm font-medium hover:bg-primary transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        </section>

        {/* Right Context & Starter Prompts (4 cols) */}
        <aside className="lg:col-span-4 bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-secondary" />
            <h2 className="font-display text-[16px] font-semibold text-on-surface">
              Suggested Prompts
            </h2>
          </div>

          <div className="space-y-2.5">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isReplying}
                onClick={() => onSendMessage(prompt)}
                className="w-full text-left p-3 rounded-xl bg-surface-container border border-outline-variant/30 hover:border-primary/50 text-xs leading-5 text-on-surface transition-colors disabled:opacity-60"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-outline-variant/20 space-y-2">
            <h3 className="text-xs font-semibold text-on-surface-variant">
              Active Grounding Context
            </h3>
            <div className="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/20 text-xs space-y-1 text-on-surface-variant">
              <div className="flex justify-between">
                <span>Candidate</span>
                <span className="text-on-surface font-medium">{resumeData.candidate_name}</span>
              </div>
              <div className="flex justify-between">
                <span>Target Role</span>
                <span className="text-primary font-medium">{resumeData.target_role}</span>
              </div>
              <div className="flex justify-between tabular-nums">
                <span>Readiness Score</span>
                <span className="text-secondary font-medium">{resumeData.overall_score} / 100</span>
              </div>
              <div className="flex justify-between tabular-nums">
                <span>Extracted Skills</span>
                <span className="text-on-surface font-medium">
                  {resumeData.technical_skills.length}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
