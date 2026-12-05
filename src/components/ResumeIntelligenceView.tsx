import React, { useState, useRef } from 'react';
import {
  Braces,
  Sparkles,
  Upload,
  CloudUpload,
  FileCheck2,
  X,
  ShieldCheck,
  TrendingUp,
  Eye,
  CheckCircle2,
  GitBranch,
  Code2,
  Briefcase,
  Rocket,
  GraduationCap,
  Award,
  BrainCircuit,
  AlertTriangle,
  Lightbulb,
  Wand2,
  Terminal,
  Check,
  Loader2,
  Copy,
  FileText,
  Plus,
} from 'lucide-react';
import {
  ResumeIntelligenceData,
  SuggestionItem,
  UploadedFileMeta,
} from '../types/career';

interface ResumeIntelligenceViewProps {
  resumeData: ResumeIntelligenceData;
  fileMeta: UploadedFileMeta | null;
  searchQuery: string;
  isAnalyzing: boolean;
  applyingSuggestionId: string | null;
  errorMessage: string | null;
  onDismissError: () => void;
  onUploadFile: (file: File, targetRole?: string) => Promise<void>;
  onParseRawText: (rawText: string, fileName?: string, targetRole?: string) => Promise<void>;
  onClearFile: () => void;
  onReanalyze: () => Promise<void>;
  onApplySuggestion: (suggestion: SuggestionItem) => Promise<void>;
  onUpdateTargetRole: (role: string) => void;
  onAddCustomSkill: (skill: string) => void;
  showPasteModal: boolean;
  onSetShowPasteModal: (show: boolean) => void;
}

type SectionTab = 'all' | 'skills' | 'experience' | 'projects' | 'education';

export const ResumeIntelligenceView: React.FC<ResumeIntelligenceViewProps> = ({
  resumeData,
  fileMeta,
  searchQuery,
  isAnalyzing,
  applyingSuggestionId,
  errorMessage,
  onDismissError,
  onUploadFile,
  onParseRawText,
  onClearFile,
  onReanalyze,
  onApplySuggestion,
  onUpdateTargetRole,
  onAddCustomSkill,
  showPasteModal,
  onSetShowPasteModal,
}) => {
  const [activeTab, setActiveTab] = useState<SectionTab>('all');
  const [showJsonDrawer, setShowJsonDrawer] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [pasteTargetRole, setPasteTargetRole] = useState(resumeData.target_role);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [showAllSkills, setShowAllSkills] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonDrawerRef = useRef<HTMLDivElement>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesSearch = (text: string) => {
    if (!normalizedQuery) return true;
    return text.toLowerCase().includes(normalizedQuery);
  };

  const filteredSkills = resumeData.technical_skills.filter((skill) => matchesSearch(skill));
  const displayedSkills =
    showAllSkills || normalizedQuery ? filteredSkills : filteredSkills.slice(0, 10);

  const filteredExperience = resumeData.experience.filter(
    (exp) =>
      matchesSearch(exp.role) ||
      matchesSearch(exp.company) ||
      exp.bullets.some((b) => matchesSearch(b))
  );

  const filteredProjects = resumeData.projects.filter(
    (proj) =>
      matchesSearch(proj.name) ||
      matchesSearch(proj.description) ||
      proj.tags.some((t) => matchesSearch(t))
  );

  const filteredEducation = resumeData.education.filter(
    (edu) => matchesSearch(edu.degree) || matchesSearch(edu.institution)
  );

  const filteredCerts = resumeData.certifications.filter((cert) => matchesSearch(cert.name));

  // SVG Gauge math: circumference = 2 * pi * 42 = 263.89
  const circumference = 263.89;
  const clampedScore = Math.max(0, Math.min(100, resumeData.overall_score));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    await onUploadFile(file);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await handleFileSelected(file);
    }
  };

  const handleToggleJson = () => {
    const next = !showJsonDrawer;
    setShowJsonDrawer(next);
    if (next) {
      setTimeout(() => {
        jsonDrawerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  };

  const schemaJsonPayload = {
    candidate_name: resumeData.candidate_name,
    target_role: resumeData.target_role,
    overall_score: resumeData.overall_score,
    diagnostics: {
      impact: resumeData.diagnostics.impact,
      clarity: resumeData.diagnostics.clarity,
      ats_compatibility: resumeData.diagnostics.ats_compatibility,
    },
    technical_skills: resumeData.technical_skills,
    experience_count: resumeData.experience.length,
    projects_count: resumeData.projects.length,
    education: resumeData.education.map((e) => ({
      degree: e.degree,
      institution: e.institution,
      gpa: e.gpa,
    })),
    certifications: resumeData.certifications.map((c) => c.name),
  };

  const handleCopyJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(schemaJsonPayload, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 1800);
  };

  const handleSubmitPaste = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteText.trim()) return;
    onSetShowPasteModal(false);
    await onParseRawText(pasteText, 'Pasted_Resume_Draft.txt', pasteTargetRole);
  };

  const handleAddSkillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillInput.trim()) return;
    onAddCustomSkill(newSkillInput.trim());
    setNewSkillInput('');
  };

  const renderHighlightedText = (text: string, terms: string[]) => {
    if (!terms.length) return text;
    const escaped = terms
      .filter(Boolean)
      .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!escaped.length) return text;
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, idx) => {
      const isMatch = terms.some((t) => t.toLowerCase() === part.toLowerCase());
      if (!isMatch) return <React.Fragment key={idx}>{part}</React.Fragment>;
      const colorClass = part.toLowerCase().includes('finpulse')
        ? 'text-secondary font-medium'
        : 'text-primary font-medium';
      return (
        <span key={idx} className={colorClass}>
          {part}
        </span>
      );
    });
  };

  return (
    <div className="space-y-5">
      {/* Page Title & Engine Metadata Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-1">
            <h1 className="font-display text-[24px] leading-8 font-semibold text-on-surface tracking-tight">
              Resume Intelligence
            </h1>
            <span className="text-xs font-medium text-primary">
              · Structured Schema Parser
            </span>
          </div>
          <p className="text-[14px] leading-5 text-on-surface-variant">
            Upload your resume for deterministic structured extraction, ATS diagnostics, and AI-driven impact optimization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleToggleJson}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface-container-high border border-outline-variant/50 text-on-surface text-[14px] font-medium hover:border-primary/50 transition-colors active:scale-95 duration-150 whitespace-nowrap shrink-0"
          >
            <Braces className="w-4 h-4 text-secondary" />
            <span>{showJsonDrawer ? 'Hide Schema JSON' : 'View Pydantic JSON'}</span>
          </button>

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={onReanalyze}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-[14px] font-medium hover:bg-primary transition-colors active:scale-95 duration-150 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isAnalyzing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{isAnalyzing ? 'Analyzing...' : 'Re-Analyze Resume'}</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-error-container/25 border border-error/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-error">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="p-1 rounded-lg text-error/80 hover:text-error hover:bg-error/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 12-Column Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 1) Clean PDF/DOCX Resume Upload Dropzone (5 cols) */}
        <section className="lg:col-span-5 bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Upload className="w-[18px] h-[18px] text-primary" />
                <h2 className="font-display text-[16px] leading-6 font-semibold text-on-surface">
                  Resume Upload
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSetShowPasteModal(true)}
                  className="text-xs font-medium text-primary hover:underline underline-offset-4 whitespace-nowrap"
                >
                  Paste Text
                </button>
                <span className="text-[11px] font-semibold tracking-wide text-on-surface-variant whitespace-nowrap">
                  PDF / DOCX · Max 10MB
                </span>
              </div>
            </div>

            {/* Interactive Dropzone */}
            <label
              htmlFor="resume-file-input"
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`group cursor-pointer flex flex-col items-center justify-center text-center border border-dashed rounded-xl p-6 transition-all duration-150 ${
                isDragging
                  ? 'border-primary bg-primary/10'
                  : 'border-outline-variant hover:border-primary bg-surface-container-lowest/70 hover:bg-surface-container-high/40'
              }`}
            >
              <input
                ref={fileInputRef}
                id="resume-file-input"
                type="file"
                accept=".pdf,.docx,.txt,.md"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  handleFileSelected(file);
                  e.target.value = '';
                }}
              />
              <div className="w-12 h-12 rounded-full bg-primary-container/15 border border-primary/30 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                {isAnalyzing ? (
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                ) : (
                  <CloudUpload className="w-5 h-5 text-primary" />
                )}
              </div>
              <p className="text-[14px] font-medium text-on-surface mb-1">
                {isAnalyzing ? (
                  'Extracting structured schema...'
                ) : (
                  <>
                    Drop your resume here, or{' '}
                    <span className="text-primary underline underline-offset-4">
                      browse files
                    </span>
                  </>
                )}
              </p>
              <p className="text-[12px] text-on-surface-variant">
                Supports structured text extraction from PDF, DOCX, and TXT
              </p>
            </label>
          </div>

          {/* Active Uploaded File Status */}
          {fileMeta ? (
            <div className="mt-4 p-3.5 rounded-xl bg-surface-container border border-outline-variant/30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-secondary/15 border border-secondary/30 flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-[18px] h-[18px] text-secondary" />
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-on-surface truncate">
                    {fileMeta.filename}
                  </p>
                  <p className="text-[12px] text-secondary flex items-center gap-1.5 tabular-nums">
                    <span>Parsed in {fileMeta.parseDurationSec}s</span>
                    <span aria-hidden="true">·</span>
                    <span>{fileMeta.sizeKb} KB</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClearFile}
                title="Clear active file"
                className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="mt-4 p-3.5 rounded-xl bg-surface-container border border-outline-variant/20 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-on-surface-variant">
                <FileText className="w-4 h-4 text-outline" />
                <span>No file selected — upload a resume or paste text to analyze.</span>
              </div>
            </div>
          )}
        </section>

        {/* 2) AI Resume Score & Diagnostics Card (7 cols) */}
        <section className="lg:col-span-7 bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-[18px] h-[18px] text-secondary" />
              <h2 className="font-display text-[16px] leading-6 font-semibold text-on-surface">
                AI Resume Score &amp; Diagnostics
              </h2>
            </div>
            <span className="text-[12px] font-semibold text-secondary tabular-nums whitespace-nowrap">
              {resumeData.benchmark_label}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            {/* Overall Score Gauge */}
            <div className="md:col-span-4 flex flex-col items-center justify-center p-4 rounded-xl bg-surface-container-lowest/60 border border-outline-variant/20">
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    className="text-surface-container-high"
                    cx="50"
                    cy="50"
                    fill="transparent"
                    r="42"
                    stroke="currentColor"
                    strokeWidth="8"
                  />
                  <circle
                    className="text-secondary transition-all duration-500"
                    cx="50"
                    cy="50"
                    fill="transparent"
                    r="42"
                    stroke="currentColor"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    strokeWidth="8"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-[36px] font-semibold text-on-surface leading-none tabular-nums">
                    {clampedScore}
                  </span>
                  <span className="text-[11px] font-semibold text-on-surface-variant mt-1 tabular-nums">
                    / 100
                  </span>
                </div>
              </div>
              <span className="text-[14px] font-medium text-on-surface mt-2">
                Overall Readiness
              </span>
              <span className="text-[12px] text-secondary">{resumeData.readiness_label}</span>
            </div>

            {/* 3 Diagnostic Sub-Scores */}
            <div className="md:col-span-8 flex flex-col gap-3.5">
              {/* Impact */}
              <div className="p-3 rounded-xl bg-surface-container border border-outline-variant/20">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    <span className="text-[14px] font-medium text-on-surface">Impact</span>
                  </div>
                  <span className="text-[14px] font-semibold text-primary tabular-nums">
                    {resumeData.diagnostics.impact}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-lowest overflow-hidden">
                  <div
                    className="h-full bg-primary-container rounded-full transition-all duration-500"
                    style={{ width: `${resumeData.diagnostics.impact}%` }}
                  />
                </div>
                <p className="text-[12px] text-on-surface-variant mt-1.5">
                  {resumeData.diagnostics.impact_note}
                </p>
              </div>

              {/* Clarity */}
              <div className="p-3 rounded-xl bg-surface-container border border-outline-variant/20">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-secondary" />
                    <span className="text-[14px] font-medium text-on-surface">Clarity</span>
                  </div>
                  <span className="text-[14px] font-semibold text-secondary tabular-nums">
                    {resumeData.diagnostics.clarity}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-lowest overflow-hidden">
                  <div
                    className="h-full bg-secondary rounded-full transition-all duration-500"
                    style={{ width: `${resumeData.diagnostics.clarity}%` }}
                  />
                </div>
                <p className="text-[12px] text-on-surface-variant mt-1.5">
                  {resumeData.diagnostics.clarity_note}
                </p>
              </div>

              {/* ATS Compatibility */}
              <div className="p-3 rounded-xl bg-surface-container border border-outline-variant/20">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    <span className="text-[14px] font-medium text-on-surface">
                      ATS Compatibility
                    </span>
                  </div>
                  <span className="text-[14px] font-semibold text-primary tabular-nums">
                    {resumeData.diagnostics.ats_compatibility}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-lowest overflow-hidden">
                  <div
                    className="h-full bg-primary-container rounded-full transition-all duration-500"
                    style={{ width: `${resumeData.diagnostics.ats_compatibility}%` }}
                  />
                </div>
                <p className="text-[12px] text-on-surface-variant mt-1.5">
                  {resumeData.diagnostics.ats_note}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3) Structured Parsed Resume Sections (8 cols) */}
        <section className="lg:col-span-8 bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <GitBranch className="w-[18px] h-[18px] text-primary" />
              <h2 className="font-display text-[16px] leading-6 font-semibold text-on-surface">
                Structured Parsed Resume Sections
              </h2>
            </div>

            {/* Section Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1 bg-surface-container-lowest p-1 rounded-lg border border-outline-variant/30">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'skills', label: 'Technical Skills' },
                  { id: 'experience', label: 'Experience' },
                  { id: 'projects', label: 'Projects' },
                  { id: 'education', label: 'Education & Certs' },
                ] as { id: SectionTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-primary-container text-on-primary-container'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Technical Skills */}
          {(activeTab === 'all' || activeTab === 'skills') && (
            <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/25">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-[14px] font-medium text-on-surface flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-secondary" />
                  Technical Skills
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-semibold text-on-surface-variant tabular-nums">
                    {resumeData.technical_skills.length} Extracted Entities
                  </span>
                  {filteredSkills.length > 10 && !normalizedQuery && (
                    <button
                      type="button"
                      onClick={() => setShowAllSkills((prev) => !prev)}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {showAllSkills ? 'Show Top 10' : `Show All (${filteredSkills.length})`}
                    </button>
                  )}
                </div>
              </div>

              {displayedSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {displayedSkills.map((skill, index) => {
                    const styleVariant =
                      index < 3
                        ? 'bg-primary-container/15 text-primary border-primary/30'
                        : index < 5
                        ? 'bg-secondary/15 text-secondary border-secondary/30'
                        : 'bg-surface-container-high text-on-surface border-outline-variant/40';
                    return (
                      <span
                        key={skill}
                        className={`px-2.5 py-1 rounded-lg border text-[12px] font-medium ${styleVariant}`}
                      >
                        {skill}
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-on-surface-variant">
                  No skills match &ldquo;{searchQuery}&rdquo;.
                </p>
              )}

              <form onSubmit={handleAddSkillSubmit} className="mt-3 pt-3 border-t border-outline-variant/20 flex items-center gap-2">
                <input
                  type="text"
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  placeholder="Add a missing skill (e.g., LangSmith, Ray)..."
                  className="flex-1 bg-surface-container-lowest border border-outline-variant/40 rounded-lg px-3 py-1.5 text-xs text-on-surface placeholder-outline focus:border-primary outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container-high border border-outline-variant/40 text-xs font-medium text-on-surface hover:border-primary/50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 text-primary" />
                  <span>Add Skill</span>
                </button>
              </form>
            </div>
          )}

          {/* Experience */}
          {(activeTab === 'all' || activeTab === 'experience') && (
            <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/25">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[14px] font-medium text-on-surface flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-primary" />
                  Experience
                </span>
                <span className="text-[11px] font-semibold text-on-surface-variant tabular-nums">
                  {filteredExperience.length}{' '}
                  {filteredExperience.length === 1 ? 'Role' : 'Roles'} Parsed
                </span>
              </div>

              {filteredExperience.length > 0 ? (
                <div className="space-y-4">
                  {filteredExperience.map((exp, idx) => (
                    <div
                      key={`${exp.company}-${idx}`}
                      className={
                        idx < filteredExperience.length - 1
                          ? 'pb-4 border-b border-outline-variant/20'
                          : ''
                      }
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                        <div>
                          <h3 className="font-display text-[16px] font-semibold text-on-surface">
                            {exp.role}
                          </h3>
                          <p className="text-[12px] text-primary">
                            {exp.company} · {exp.location}
                          </p>
                        </div>
                        <span className="text-[12px] font-medium text-on-surface-variant tabular-nums whitespace-nowrap">
                          {exp.period}
                        </span>
                      </div>
                      <ul className="list-disc list-inside space-y-1.5 text-[14px] leading-5 text-on-surface-variant">
                        {exp.bullets.map((bullet, bIdx) => (
                          <li key={bIdx}>{bullet}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-on-surface-variant">
                  No experience entries match &ldquo;{searchQuery}&rdquo;.
                </p>
              )}
            </div>
          )}

          {/* Projects */}
          {(activeTab === 'all' || activeTab === 'projects') && (
            <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/25">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[14px] font-medium text-on-surface flex items-center gap-2">
                  <Rocket className="w-4 h-4 text-secondary" />
                  Projects
                </span>
                <span className="text-[11px] font-semibold text-on-surface-variant tabular-nums">
                  {filteredProjects.length}{' '}
                  {filteredProjects.length === 1 ? 'Project' : 'Projects'} Parsed
                </span>
              </div>

              {filteredProjects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredProjects.map((proj, idx) => (
                    <div
                      key={`${proj.name}-${idx}`}
                      className="p-3.5 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/20 flex flex-col justify-between"
                    >
                      <div>
                        <h4 className="text-[14px] font-medium text-on-surface mb-1">
                          {proj.name}
                        </h4>
                        <p className="text-[12px] leading-[18px] text-on-surface-variant mb-2.5">
                          {proj.description}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {proj.tags.map((tag, tIdx) => (
                          <span
                            key={tag}
                            className={`px-2 py-0.5 rounded bg-surface-container-high text-[11px] font-semibold ${
                              tIdx % 2 === 0 ? 'text-primary' : 'text-secondary'
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-on-surface-variant">
                  No projects match &ldquo;{searchQuery}&rdquo;.
                </p>
              )}
            </div>
          )}

          {/* Education & Certifications */}
          {(activeTab === 'all' || activeTab === 'education') && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/25">
                <span className="text-[14px] font-medium text-on-surface flex items-center gap-2 mb-3">
                  <GraduationCap className="w-4 h-4 text-primary" />
                  Education
                </span>
                {filteredEducation.length > 0 ? (
                  <div className="space-y-3">
                    {filteredEducation.map((edu, idx) => (
                      <div key={idx}>
                        <h4 className="font-display text-[16px] font-semibold text-on-surface">
                          {edu.degree}
                        </h4>
                        <p className="text-[12px] text-primary">{edu.institution}</p>
                        <p className="text-[12px] text-on-surface-variant mt-1 tabular-nums">
                          {edu.period}
                          {edu.gpa ? ` · GPA: ${edu.gpa}` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-on-surface-variant">No matching education entries.</p>
                )}
              </div>

              <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/25">
                <span className="text-[14px] font-medium text-on-surface flex items-center gap-2 mb-3">
                  <Award className="w-4 h-4 text-secondary" />
                  Certifications
                </span>
                {filteredCerts.length > 0 ? (
                  <ul className="space-y-2">
                    {filteredCerts.map((cert, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between gap-2 text-[12px]"
                      >
                        <span className="text-on-surface">{cert.name}</span>
                        <span className="text-secondary font-semibold tabular-nums shrink-0">
                          {cert.year}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-on-surface-variant">No matching certifications.</p>
                )}
              </div>
            </div>
          )}
        </section>

        {/* 4) AI Strengths, Weaknesses & Actionable Improvement Suggestions (4 cols) */}
        <aside className="lg:col-span-4 bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-[18px] h-[18px] text-secondary" />
              <h2 className="font-display text-[16px] leading-6 font-semibold text-on-surface">
                AI Diagnostics &amp; Actions
              </h2>
            </div>
          </div>

          {/* Target Role Calibration */}
          <div className="p-3 rounded-xl bg-surface-container border border-outline-variant/25">
            <label
              htmlFor="target-role-input"
              className="block text-[11px] font-semibold text-on-surface-variant mb-1"
            >
              Target Role Benchmark
            </label>
            <input
              id="target-role-input"
              type="text"
              value={resumeData.target_role}
              onChange={(e) => onUpdateTargetRole(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-lg px-3 py-1.5 text-xs text-on-surface focus:border-primary outline-none"
            />
          </div>

          {/* Strengths */}
          <div className="p-4 rounded-xl bg-secondary/5 border border-secondary/25">
            <h3 className="text-[14px] font-medium text-secondary flex items-center gap-2 mb-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Key Strengths</span>
            </h3>
            <ul className="space-y-2 text-[12px] leading-[18px] text-on-surface">
              {resumeData.strengths.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div className="p-4 rounded-xl bg-tertiary-container/10 border border-tertiary/30">
            <h3 className="text-[14px] font-medium text-tertiary flex items-center gap-2 mb-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Detected Weaknesses</span>
            </h3>
            <ul className="space-y-2 text-[12px] leading-[18px] text-on-surface">
              {resumeData.weaknesses.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary mt-1.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Actionable Improvement Suggestions */}
          <div className="flex flex-col gap-3">
            <h3 className="text-[14px] font-medium text-on-surface flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-primary" />
              <span>Actionable Improvements</span>
            </h3>

            {resumeData.suggestions.map((sug) => {
              const isApplying = applyingSuggestionId === sug.id;
              return (
                <div
                  key={sug.id}
                  className="p-3.5 rounded-xl bg-surface-container border border-outline-variant/30 flex flex-col gap-2.5"
                >
                  <p className="text-[12px] leading-[18px] text-on-surface">
                    {renderHighlightedText(sug.text, sug.highlightTerms)}
                  </p>
                  <button
                    type="button"
                    disabled={sug.applied || isApplying}
                    onClick={() => onApplySuggestion(sug)}
                    className={`self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[12px] font-medium transition-colors active:scale-95 whitespace-nowrap shrink-0 ${
                      sug.applied
                        ? 'bg-secondary/15 text-secondary border-secondary/30 cursor-default'
                        : 'bg-primary-container/15 text-primary border-primary/30 hover:bg-primary-container hover:text-on-primary-container'
                    }`}
                  >
                    {isApplying ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : sug.applied ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Wand2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isApplying
                        ? 'Applying...'
                        : sug.applied
                        ? 'Applied to Draft'
                        : sug.actionLabel}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Collapsible Raw Pydantic JSON Drawer */}
      {showJsonDrawer && (
        <div
          ref={jsonDrawerRef}
          className="mt-5 bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-3 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Terminal className="w-4 h-4 text-secondary shrink-0" />
              <span className="font-display text-[16px] font-semibold text-on-surface truncate">
                Structured Output Schema (ResumeSchema)
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-container border border-outline-variant/40 text-xs text-on-surface hover:border-primary/50"
              >
                {copiedJson ? (
                  <Check className="w-3.5 h-3.5 text-secondary" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-on-surface-variant" />
                )}
                <span>{copiedJson ? 'Copied' : 'Copy JSON'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowJsonDrawer(false)}
                aria-label="Close JSON drawer"
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <pre className="font-mono text-[12px] leading-5 text-secondary overflow-x-auto p-4 rounded-lg bg-surface-container border border-outline-variant/20">
            {JSON.stringify(schemaJsonPayload, null, 2)}
          </pre>
        </div>
      )}

      {/* Paste Resume Text Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-xl bg-surface-container-low border border-outline-variant/50 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-on-surface">
                  Paste Resume Content
                </h3>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Paste plain text or Markdown from any resume to run full CareerX structured extraction.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSetShowPasteModal(false)}
                className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitPaste} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                  Target Role (optional)
                </label>
                <input
                  type="text"
                  value={pasteTargetRole}
                  onChange={(e) => setPasteTargetRole(e.target.value)}
                  placeholder="e.g. Principal AI Engineer, Staff Backend Engineer"
                  className="w-full bg-surface-container-lowest border border-outline-variant/50 rounded-lg px-3 py-2 text-sm text-on-surface focus:border-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                  Resume Text
                </label>
                <textarea
                  rows={10}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="Paste full resume text (experience, skills, projects, education)..."
                  className="w-full bg-surface-container-lowest border border-outline-variant/50 rounded-lg p-3 text-sm text-on-surface font-mono focus:border-primary outline-none resize-y"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => onSetShowPasteModal(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container-high border border-outline-variant/40 text-sm font-medium text-on-surface hover:border-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-medium hover:bg-primary transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Parse &amp; Analyze</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
