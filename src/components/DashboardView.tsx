import React from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  Briefcase,
  CheckCircle2,
  Compass,
  FileText,
  Route,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { NavView, ResumeIntelligenceData, UploadedFileMeta } from '../types/career';

interface DashboardViewProps {
  resumeData: ResumeIntelligenceData;
  fileMeta: UploadedFileMeta | null;
  onNavigate: (view: NavView) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  resumeData,
  fileMeta,
  onNavigate,
}) => {
  const pendingSuggestions = resumeData.suggestions.filter((s) => !s.applied).length;
  const highPriorityGaps = resumeData.skill_gaps.filter((g) => g.priority === 'High').length;
  const topMatch = resumeData.opportunities[0];

  return (
    <div className="space-y-5">
      {/* Welcome & Summary Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] leading-8 font-semibold text-on-surface tracking-tight">
            Career Intelligence Overview
          </h1>
          <p className="text-[14px] text-on-surface-variant mt-0.5">
            Active profile for <span className="text-on-surface font-medium">{resumeData.candidate_name}</span> · Targeting{' '}
            <span className="text-primary font-medium">{resumeData.target_role}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('resume')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-medium hover:bg-primary transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="w-4 h-4" />
            <span>Open Resume Intelligence</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-on-surface-variant mb-2">
            <span>Resume Readiness</span>
            <TrendingUp className="w-4 h-4 text-secondary" />
          </div>
          <div className="font-display text-3xl font-semibold text-on-surface tabular-nums">
            {resumeData.overall_score}
            <span className="text-sm font-normal text-on-surface-variant ml-1">/ 100</span>
          </div>
          <p className="text-xs text-secondary mt-2">{resumeData.benchmark_label}</p>
        </div>

        <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-on-surface-variant mb-2">
            <span>Top Role Alignment</span>
            <Compass className="w-4 h-4 text-primary" />
          </div>
          <div className="font-display text-3xl font-semibold text-on-surface tabular-nums">
            {topMatch ? `${topMatch.matchScore}%` : '—'}
          </div>
          <p className="text-xs text-on-surface-variant mt-2 truncate">
            {topMatch ? `${topMatch.title}` : 'Run Opportunity Finder'}
          </p>
        </div>

        <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-on-surface-variant mb-2">
            <span>High-Priority Skill Gaps</span>
            <BarChart3 className="w-4 h-4 text-tertiary" />
          </div>
          <div className="font-display text-3xl font-semibold text-on-surface tabular-nums">
            {highPriorityGaps}
          </div>
          <p className="text-xs text-tertiary mt-2">
            {resumeData.skill_gaps.length} total tracked competencies
          </p>
        </div>

        <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-on-surface-variant mb-2">
            <span>Pending Optimizations</span>
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          <div className="font-display text-3xl font-semibold text-on-surface tabular-nums">
            {pendingSuggestions}
          </div>
          <p className="text-xs text-on-surface-variant mt-2 truncate">
            {fileMeta ? fileMeta.filename : 'Draft active in workspace'}
          </p>
        </div>
      </div>

      {/* Main 12-Col Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top Matched Opportunities */}
        <section className="lg:col-span-7 bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Briefcase className="w-[18px] h-[18px] text-primary" />
                <h2 className="font-display text-[16px] font-semibold text-on-surface">
                  Highest-Fit Opportunities
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {resumeData.opportunities.slice(0, 3).map((opp) => (
                <div
                  key={opp.id}
                  className="p-4 rounded-xl bg-surface-container border border-outline-variant/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-on-surface truncate">{opp.title}</h3>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {opp.company} · {opp.location} · {opp.workMode}
                    </p>
                    <p className="text-xs text-primary mt-1 tabular-nums">{opp.salaryRange}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-base font-semibold text-secondary tabular-nums">
                        {opp.matchScore}%
                      </div>
                      <div className="text-[11px] text-on-surface-variant">Match</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Execution & Quick Modules */}
        <section className="lg:col-span-5 bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Route className="w-[18px] h-[18px] text-secondary" />
              <h2 className="font-display text-[16px] font-semibold text-on-surface">
                Active Career Roadmap
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-medium text-secondary hover:underline"
            >
              Open Roadmap
            </button>
          </div>

          <div className="space-y-3">
            {resumeData.roadmap.map((phase, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-surface-container border border-outline-variant/25"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-primary">{phase.phase}</span>
                  <span className="text-[11px] text-on-surface-variant tabular-nums">
                    {phase.timeframe}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant">{phase.focus}</p>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-outline-variant/20 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('skill-gap')}
              className="p-3 rounded-xl bg-surface-container border border-outline-variant/30 hover:border-primary/50 text-left transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 text-secondary mb-1.5" />
              <div className="text-xs font-semibold text-on-surface">Skill Gap Matrix</div>
              <div className="text-[11px] text-on-surface-variant mt-0.5">
                Inspect target deltas
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="p-3 rounded-xl bg-surface-container border border-outline-variant/30 hover:border-primary/50 text-left transition-colors"
            >
              <Bot className="w-4 h-4 text-primary mb-1.5" />
              <div className="text-xs font-semibold text-on-surface">Career Assistant</div>
              <div className="text-[11px] text-on-surface-variant mt-0.5">
                Prep &amp; bullet coaching
              </div>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
