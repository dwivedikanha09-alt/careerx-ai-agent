import React from 'react';
import { Route, CheckSquare, Square, Target, Sparkles } from 'lucide-react';
import { ResumeIntelligenceData } from '../types/career';

interface RoadmapViewProps {
  resumeData: ResumeIntelligenceData;
  completedMilestones: string[];
  onToggleMilestone: (key: string) => void;
  onOpenAssistant: () => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  resumeData,
  completedMilestones,
  onToggleMilestone,
  onOpenAssistant,
}) => {
  const totalMilestones = resumeData.roadmap.reduce((acc, p) => acc + p.milestones.length, 0);
  const completedCount = completedMilestones.length;
  const progressPct = totalMilestones > 0 ? Math.round((completedCount / totalMilestones) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] leading-8 font-semibold text-on-surface tracking-tight">
            Career Roadmap
          </h1>
          <p className="text-[14px] text-on-surface-variant">
            Structured 10-week execution plan to elevate {resumeData.candidate_name} toward{' '}
            <span className="text-primary font-medium">{resumeData.target_role}</span>.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <div className="text-sm font-semibold text-secondary tabular-nums">
              {completedCount} / {totalMilestones} Milestones ({progressPct}%)
            </div>
            <div className="w-40 h-2 rounded-full bg-surface-container-lowest overflow-hidden mt-1">
              <div
                className="h-full bg-secondary rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAssistant}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-medium hover:bg-primary transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>Coach Me on Next Step</span>
          </button>
        </div>
      </div>

      {/* 3-Phase Roadmap */}
      <div className="space-y-4">
        {resumeData.roadmap.map((phase, pIdx) => (
          <section
            key={pIdx}
            className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-outline-variant/20">
              <div className="flex items-center gap-2.5">
                <Route className="w-5 h-5 text-primary shrink-0" />
                <div>
                  <h2 className="font-display text-[17px] font-semibold text-on-surface">
                    {phase.phase}
                  </h2>
                  <p className="text-xs text-on-surface-variant mt-0.5">{phase.focus}</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-secondary tabular-nums whitespace-nowrap">
                {phase.timeframe}
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {phase.milestones.map((milestone, mIdx) => {
                const key = `${pIdx}-${mIdx}`;
                const done = completedMilestones.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onToggleMilestone(key)}
                    className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-colors ${
                      done
                        ? 'bg-secondary/5 border-secondary/30 text-on-surface-variant'
                        : 'bg-surface-container border-outline-variant/25 text-on-surface hover:border-primary/40'
                    }`}
                  >
                    {done ? (
                      <CheckSquare className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-outline shrink-0 mt-0.5" />
                    )}
                    <span className={`text-sm leading-5 ${done ? 'line-through' : ''}`}>
                      {milestone}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 p-3 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/20 flex items-center gap-2 text-xs">
              <Target className="w-4 h-4 text-secondary shrink-0" />
              <span className="text-on-surface-variant">
                <strong className="text-on-surface font-medium">Target Outcome:</strong>{' '}
                {phase.targetOutcome}
              </span>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
