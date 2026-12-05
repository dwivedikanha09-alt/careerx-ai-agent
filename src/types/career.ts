export type NavView =
  | 'dashboard'
  | 'resume'
  | 'opportunities'
  | 'companies'
  | 'skill-gap'
  | 'roadmap'
  | 'assistant';

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
}

export interface ProjectItem {
  name: string;
  description: string;
  tags: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  gpa: string;
}

export interface CertificationItem {
  name: string;
  year: string;
}

export interface SuggestionItem {
  id: string;
  type: 'skills' | 'rewrite' | 'summary';
  text: string;
  actionLabel: string;
  highlightTerms: string[];
  targetCompany?: string;
  skillsToAdd?: string[];
  applied?: boolean;
}

export interface SkillGapItem {
  skill: string;
  category: string;
  currentLevel: number;
  targetLevel: number;
  priority: 'High' | 'Medium' | 'Low';
  marketDemand: string;
  recommendation: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  company: string;
  location: string;
  workMode: string;
  salaryRange: string;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  whyFit: string;
  postedAgo: string;
}

export interface RoadmapPhase {
  phase: string;
  timeframe: string;
  focus: string;
  milestones: string[];
  targetOutcome: string;
}

export interface ResumeDiagnostics {
  impact: number;
  impact_note: string;
  clarity: number;
  clarity_note: string;
  ats_compatibility: number;
  ats_note: string;
}

export interface ResumeIntelligenceData {
  candidate_name: string;
  headline: string;
  target_role: string;
  summary: string;
  overall_score: number;
  benchmark_label: string;
  readiness_label: string;
  diagnostics: ResumeDiagnostics;
  technical_skills: string[];
  total_skills_extracted: number;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  strengths: string[];
  weaknesses: string[];
  suggestions: SuggestionItem[];
  skill_gaps: SkillGapItem[];
  opportunities: OpportunityItem[];
  roadmap: RoadmapPhase[];
}

export interface UploadedFileMeta {
  filename: string;
  parseDurationSec: string;
  sizeKb: number;
  rawText?: string;
}

export interface CompanyIntelProfile {
  company: string;
  sector: string;
  headquarters: string;
  engineeringSize: string;
  aiMaturity: string;
  techStack: string[];
  cultureSignals: string[];
  interviewProcess: {
    stage: string;
    focus: string;
    duration: string;
  }[];
  compensationBand: string;
  candidateFitSummary: string;
  fitScore: number;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
