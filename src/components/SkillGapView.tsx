import React, { useState } from 'react';
import { BarChart3, Plus, Check, TrendingUp } from 'lucide-react';
import { ResumeIntelligenceData } from '../types/career';

interface SkillGapViewProps {
  resumeData: ResumeIntelligenceData;
  globalSearch: string;
  onAddSkillToResume: (skill: string) => void;
}

type PriorityFilter = 'All' | 'High' | 'Medium' | 'Low';

export const SkillGapView: React.FC<SkillGapViewProps> = ({
  resumeData,
  globalSearch,
  onAddSkillToResume,
}) => {
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');

  const normalizedQuery = globalSearch.trim().toLowerCase();
  const existingSkills = new Set(resumeData.technical_skills.map((s) => s.toLowerCase()));

  const filteredGaps = resumeData.skill_gaps.filter((gap) => {
    const priorityMatch = priorityFilter === 'All' || gap.priority === priorityFilter;
    if (!priorityMatch) return false;
    if (!normalizedQuery) return true;
    return (
      gap.skill.toLowerCase().includes(normalizedQuery) ||
      gap.category.toLowerCase().includes(normalizedQuery) ||
      gap.recommendation.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] leading-8 font-semibold text-on-surface tracking-tight">
            Skill Gap Analysis
          </h1>
          <p className="text-[14px] text-on-surface-variant">
            Competency benchmark comparing current resume signal against{' '}
            <span className="text-primary font-medium">{resumeData.target_role}</span> requirements.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-surface-container-lowest p-1 rounded-lg border border-outline-variant/30 self-start">
          {(['All', 'High', 'Medium', 'Low'] as PriorityFilter[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriorityFilter(p)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                priorityFilter === p
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Gap Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredGaps.map((gap, idx) => {
          const delta = Math.max(0, gap.targetLevel - gap.currentLevel);
          const shortSkillName = gap.skill.split('&')[0].split('/')[0].trim();
          const alreadyAdded = Array.from(existingSkills).some((s) =>
            s.includes(shortSkillName.toLowerCase())
          );

          return (
            <div
              key={`${gap.skill}-${idx}`}
              className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <span className="text-[11px] font-semibold text-on-surface-variant">
                      {gap.category}
                    </span>
                    <h2 className="font-display text-[17px] font-semibold text-on-surface mt-0.5">
                      {gap.skill}
                    </h2>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${
                      gap.priority === 'High'
                        ? 'bg-tertiary-container/15 text-tertiary border border-tertiary/30'
                        : 'bg-primary-container/15 text-primary border border-primary/30'
                    }`}
                  >
                    {gap.priority} Priority
                  </span>
                </div>

                {/* Dual Proficiency Bar */}
                <div className="mt-3 p-3.5 rounded-xl bg-surface-container border border-outline-variant/20 space-y-2">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-on-surface-variant">
                      Current: <strong className="text-on-surface">{gap.currentLevel}%</strong>
                    </span>
                    <span className="text-secondary font-medium">
                      Target: {gap.targetLevel}% (+{delta}% gap)
                    </span>
                  </div>
                  <div className="relative w-full h-2.5 rounded-full bg-surface-container-lowest overflow-hidden">
                    <div
                      className="absolute left-0 top-0 h-full bg-secondary/30 rounded-full"
                      style={{ width: `${gap.targetLevel}%` }}
                    />
                    <div
                      className="absolute left-0 top-0 h-full bg-primary-container rounded-full"
                      style={{ width: `${gap.currentLevel}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-secondary">
                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                  <span>{gap.marketDemand}</span>
                </div>

                <p className="mt-2.5 text-xs leading-5 text-on-surface-variant">
                  {gap.recommendation}
                </p>
              </div>

              <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                <span className="text-[11px] text-on-surface-variant flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-primary" />
                  Benchmark calibrated to {resumeData.target_role}
                </span>

                <button
                  type="button"
                  disabled={alreadyAdded}
                  onClick={() => onAddSkillToResume(shortSkillName)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    alreadyAdded
                      ? 'bg-secondary/15 text-secondary border-secondary/30 cursor-default'
                      : 'bg-primary-container/15 text-primary border-primary/30 hover:bg-primary-container hover:text-on-primary-container'
                  }`}
                >
                  {alreadyAdded ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>In Resume Skills</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to Skills</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
