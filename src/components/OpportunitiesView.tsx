import React, { useState } from 'react';
import {
  Compass,
  Search,
  MapPin,
  DollarSign,
  Building2,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Bookmark,
} from 'lucide-react';
import { OpportunityItem, ResumeIntelligenceData } from '../types/career';

interface OpportunitiesViewProps {
  resumeData: ResumeIntelligenceData;
  globalSearch: string;
  onUpdateOpportunities: (items: OpportunityItem[]) => void;
  onInspectCompany: (companyName: string) => void;
}

type WorkModeFilter = 'All' | 'Remote' | 'Hybrid' | 'On-site';

export const OpportunitiesView: React.FC<OpportunitiesViewProps> = ({
  resumeData,
  globalSearch,
  onUpdateOpportunities,
  onInspectCompany,
}) => {
  const [roleQuery, setRoleQuery] = useState('');
  const [workMode, setWorkMode] = useState<WorkModeFilter>('All');
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const combinedSearch = (roleQuery || globalSearch).trim().toLowerCase();

  const filtered = resumeData.opportunities.filter((opp) => {
    const modeOk =
      workMode === 'All' || opp.workMode.toLowerCase().includes(workMode.toLowerCase());
    if (!modeOk) return false;
    if (!combinedSearch) return true;
    return (
      opp.title.toLowerCase().includes(combinedSearch) ||
      opp.company.toLowerCase().includes(combinedSearch) ||
      opp.matchedSkills.some((s) => s.toLowerCase().includes(combinedSearch))
    );
  });

  const handleFetchFresh = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/career/opportunities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData,
          query: roleQuery || resumeData.target_role,
          workMode,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to match opportunities.');
      }
      if (Array.isArray(json.opportunities) && json.opportunities.length > 0) {
        onUpdateOpportunities(json.opportunities);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to refresh opportunities.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] leading-8 font-semibold text-on-surface tracking-tight">
            Opportunity Finder
          </h1>
          <p className="text-[14px] text-on-surface-variant">
            Roles ranked against {resumeData.candidate_name}&apos;s parsed skill graph and impact history.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-surface-container-lowest p-1 rounded-lg border border-outline-variant/30 self-start">
          {(['All', 'Remote', 'Hybrid', 'On-site'] as WorkModeFilter[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setWorkMode(mode)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                workMode === mode
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Search & AI Discovery Bar */}
      <form
        onSubmit={handleFetchFresh}
        className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-4 flex flex-col sm:flex-row gap-3"
      >
        <div className="flex-1 flex items-center bg-surface-container-lowest border border-outline-variant/40 rounded-lg px-3 py-2 focus-within:border-primary">
          <Search className="w-4 h-4 text-outline mr-2 shrink-0" />
          <input
            type="text"
            value={roleQuery}
            onChange={(e) => setRoleQuery(e.target.value)}
            placeholder={`Search or discover roles (e.g., ${resumeData.target_role}, Agentic AI, MLOps)...`}
            className="bg-transparent border-none outline-none w-full text-sm text-on-surface placeholder-outline"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-medium hover:bg-primary transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          <span>{isLoading ? 'Matching Roles...' : 'Discover Matches with AI'}</span>
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-error-container/25 border border-error/40 text-sm text-error">
          {error}
        </div>
      )}

      {/* Opportunity Cards Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((opp) => {
            const isSaved = savedIds.includes(opp.id);
            return (
              <article
                key={opp.id}
                className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-[17px] font-semibold text-on-surface">
                        {opp.title}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant mt-1">
                        <span className="text-primary font-medium">{opp.company}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {opp.location}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{opp.workMode}</span>
                        <span aria-hidden="true">·</span>
                        <span>{opp.postedAgo}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-display text-2xl font-semibold text-secondary tabular-nums">
                        {opp.matchScore}%
                      </span>
                      <div className="text-[11px] text-on-surface-variant">Fit Score</div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 text-xs text-on-surface tabular-nums">
                    <DollarSign className="w-3.5 h-3.5 text-secondary" />
                    <span className="font-medium">{opp.salaryRange}</span>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-on-surface-variant">{opp.whyFit}</p>

                  {/* Matched & Missing Skills */}
                  <div className="mt-4 space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-secondary shrink-0" />
                      {opp.matchedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 rounded bg-secondary/10 border border-secondary/25 text-[11px] font-medium text-secondary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    {opp.missingSkills.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-tertiary shrink-0" />
                        {opp.missingSkills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded bg-tertiary-container/10 border border-tertiary/30 text-[11px] font-medium text-tertiary"
                          >
                            Gap: {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onInspectCompany(opp.company)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Company Intelligence</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSave(opp.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isSaved
                        ? 'bg-secondary/15 text-secondary border-secondary/30'
                        : 'bg-surface-container-high text-on-surface border-outline-variant/40 hover:border-primary/50'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{isSaved ? 'Saved' : 'Save Role'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-10 text-center">
          <Compass className="w-8 h-8 text-outline mx-auto mb-3" />
          <p className="text-sm font-medium text-on-surface">No opportunities match current filters</p>
          <p className="text-xs text-on-surface-variant mt-1">
            Clear your search filter or click &ldquo;Discover Matches with AI&rdquo; to generate fresh matches.
          </p>
        </div>
      )}
    </div>
  );
};
