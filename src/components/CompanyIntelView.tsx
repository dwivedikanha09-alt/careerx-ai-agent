import React, { useState } from 'react';
import {
  Building2,
  Search,
  Sparkles,
  Loader2,
  Layers,
  Clock,
  DollarSign,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { CompanyIntelProfile, ResumeIntelligenceData } from '../types/career';

interface CompanyIntelViewProps {
  resumeData: ResumeIntelligenceData;
  profiles: CompanyIntelProfile[];
  selectedCompanyName: string;
  onAddProfile: (profile: CompanyIntelProfile) => void;
  onSelectCompanyName: (name: string) => void;
}

export const CompanyIntelView: React.FC<CompanyIntelViewProps> = ({
  resumeData,
  profiles,
  selectedCompanyName,
  onAddProfile,
  onSelectCompanyName,
}) => {
  const [companyInput, setCompanyInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeProfile =
    profiles.find((p) => p.company.toLowerCase() === selectedCompanyName.toLowerCase()) ||
    profiles[0];

  const handleResearchCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = companyInput.trim();
    if (!target) return;

    const existing = profiles.find((p) => p.company.toLowerCase() === target.toLowerCase());
    if (existing) {
      onSelectCompanyName(existing.company);
      setCompanyInput('');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/career/company-intel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName: target, resumeData }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to generate company intelligence.');
      }
      if (json.profile) {
        onAddProfile(json.profile);
        onSelectCompanyName(json.profile.company);
        setCompanyInput('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze company.');
    } finally {
      setIsLoading(false);
    }
  };

  const normalizedSkills = new Set(resumeData.technical_skills.map((s) => s.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] leading-8 font-semibold text-on-surface tracking-tight">
            Company Intelligence
          </h1>
          <p className="text-[14px] text-on-surface-variant">
            Technical stack overlap, interview loop breakdown, and compensation benchmarks tailored to your resume.
          </p>
        </div>
      </div>

      {/* Research Company Form + Quick Switcher */}
      <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-4 space-y-3">
        <form onSubmit={handleResearchCompany} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center bg-surface-container-lowest border border-outline-variant/40 rounded-lg px-3 py-2 focus-within:border-primary">
            <Search className="w-4 h-4 text-outline mr-2 shrink-0" />
            <input
              type="text"
              value={companyInput}
              onChange={(e) => setCompanyInput(e.target.value)}
              placeholder="Enter any company name (e.g., Anthropic, Databricks, Stripe, Groq)..."
              className="bg-transparent border-none outline-none w-full text-sm text-on-surface placeholder-outline"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !companyInput.trim()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-medium hover:bg-primary transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{isLoading ? 'Generating Dossier...' : 'Analyze Company Fit'}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-on-surface-variant">Loaded Dossiers:</span>
          {profiles.map((p) => (
            <button
              key={p.company}
              type="button"
              onClick={() => onSelectCompanyName(p.company)}
              className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                activeProfile?.company === p.company
                  ? 'bg-primary-container text-on-primary-container border-primary-container'
                  : 'bg-surface-container text-on-surface-variant border-outline-variant/40 hover:text-on-surface'
              }`}
            >
              {p.company}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-error-container/25 border border-error/40 text-sm text-error">
          {error}
        </div>
      )}

      {activeProfile && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Dossier Overview (7 cols) */}
          <section className="lg:col-span-7 bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" />
                  <h2 className="font-display text-xl font-semibold text-on-surface">
                    {activeProfile.company}
                  </h2>
                </div>
                <p className="text-xs text-on-surface-variant mt-1">
                  {activeProfile.sector} · {activeProfile.headquarters}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="font-display text-3xl font-semibold text-secondary tabular-nums">
                  {activeProfile.fitScore}%
                </span>
                <div className="text-[11px] text-on-surface-variant">Candidate Fit</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-surface-container border border-outline-variant/20">
                <div className="flex items-center gap-1.5 text-xs text-on-surface-variant mb-1">
                  <Users className="w-3.5 h-3.5 text-primary" />
                  <span>Engineering Org</span>
                </div>
                <p className="text-xs font-medium text-on-surface">{activeProfile.engineeringSize}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-container border border-outline-variant/20">
                <div className="flex items-center gap-1.5 text-xs text-on-surface-variant mb-1">
                  <Layers className="w-3.5 h-3.5 text-secondary" />
                  <span>AI Maturity</span>
                </div>
                <p className="text-xs font-medium text-on-surface">{activeProfile.aiMaturity}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-container border border-outline-variant/20">
                <div className="flex items-center gap-1.5 text-xs text-on-surface-variant mb-1">
                  <DollarSign className="w-3.5 h-3.5 text-secondary" />
                  <span>Target Band</span>
                </div>
                <p className="text-xs font-medium text-on-surface tabular-nums">
                  {activeProfile.compensationBand}
                </p>
              </div>
            </div>

            {/* Candidate Fit Summary */}
            <div className="p-4 rounded-xl bg-secondary/5 border border-secondary/25">
              <h3 className="text-xs font-semibold text-secondary mb-1.5">
                Resume Alignment Briefing
              </h3>
              <p className="text-sm leading-6 text-on-surface">
                {activeProfile.candidateFitSummary}
              </p>
            </div>

            {/* Stack Overlap */}
            <div>
              <h3 className="text-sm font-medium text-on-surface mb-2.5">
                Core Technical Stack (Highlighted = In Your Resume)
              </h3>
              <div className="flex flex-wrap gap-2">
                {activeProfile.techStack.map((tech) => {
                  const matched = Array.from(normalizedSkills).some(
                    (s) => s.includes(tech.toLowerCase()) || tech.toLowerCase().includes(s)
                  );
                  return (
                    <span
                      key={tech}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-medium ${
                        matched
                          ? 'bg-secondary/15 text-secondary border-secondary/35'
                          : 'bg-surface-container text-on-surface-variant border-outline-variant/30'
                      }`}
                    >
                      {tech}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Culture Signals */}
            <div>
              <h3 className="text-sm font-medium text-on-surface mb-2.5">
                Engineering Culture Signals
              </h3>
              <ul className="space-y-2">
                {activeProfile.cultureSignals.map((signal, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-on-surface-variant">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{signal}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Right Interview Loop Breakdown (5 cols) */}
          <aside className="lg:col-span-5 bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-[18px] h-[18px] text-secondary" />
              <h2 className="font-display text-[16px] font-semibold text-on-surface">
                Expected Interview Loop
              </h2>
            </div>

            <div className="space-y-3">
              {activeProfile.interviewProcess.map((stage, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-surface-container border border-outline-variant/25"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-on-surface">
                      0{idx + 1}. {stage.stage}
                    </span>
                    <span className="text-xs font-medium text-primary tabular-nums">
                      {stage.duration}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant">{stage.focus}</p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
