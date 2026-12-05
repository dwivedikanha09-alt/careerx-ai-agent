import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ResumeIntelligenceView } from './components/ResumeIntelligenceView';
import { DashboardView } from './components/DashboardView';
import { OpportunitiesView } from './components/OpportunitiesView';
import { CompanyIntelView } from './components/CompanyIntelView';
import { SkillGapView } from './components/SkillGapView';
import { RoadmapView } from './components/RoadmapView';
import { AssistantView } from './components/AssistantView';
import {
  DEFAULT_COMPANY_INTEL,
  DEFAULT_FILE_META,
  DEFAULT_RESUME_DATA,
} from './data/defaultResume';
import {
  AssistantMessage,
  CompanyIntelProfile,
  NavView,
  OpportunityItem,
  ResumeIntelligenceData,
  SuggestionItem,
  UploadedFileMeta,
} from './types/career';

function buildWelcomeMessage(data: ResumeIntelligenceData): AssistantMessage {
  return {
    id: 'msg-welcome',
    role: 'assistant',
    content: `I have loaded ${data.candidate_name}'s parsed profile (${data.overall_score}/100 overall readiness, targeting ${data.target_role}). Ask me to rewrite experience bullets, draft an executive summary, prepare for technical interviews, or prioritize skill gaps.`,
    timestamp: new Date().toISOString(),
  };
}

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('resume');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [resumeData, setResumeData] = useState<ResumeIntelligenceData>(DEFAULT_RESUME_DATA);
  const [fileMeta, setFileMeta] = useState<UploadedFileMeta | null>(DEFAULT_FILE_META);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [applyingSuggestionId, setApplyingSuggestionId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPasteModal, setShowPasteModal] = useState(false);

  const [companyProfiles, setCompanyProfiles] =
    useState<CompanyIntelProfile[]>(DEFAULT_COMPANY_INTEL);
  const [selectedCompanyName, setSelectedCompanyName] = useState(
    DEFAULT_COMPANY_INTEL[0].company
  );

  const [completedMilestones, setCompletedMilestones] = useState<string[]>(['0-0']);

  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>(() => [
    buildWelcomeMessage(DEFAULT_RESUME_DATA),
  ]);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantError, setAssistantError] = useState<string | null>(null);

  const handleUploadFile = async (file: File, targetRole?: string) => {
    setIsAnalyzing(true);
    setErrorMessage(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (targetRole || resumeData.target_role) {
        formData.append('targetRole', targetRole || resumeData.target_role);
      }

      const res = await fetch('/api/resume/parse', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to parse uploaded resume.');
      }
      setResumeData(json.data);
      setFileMeta(json.meta);
      setAssistantMessages([buildWelcomeMessage(json.data)]);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to parse resume file.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleParseRawText = async (
    rawText: string,
    fileName = 'Pasted_Resume_Draft.txt',
    targetRole?: string
  ) => {
    setIsAnalyzing(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/resume/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText,
          fileName,
          targetRole: targetRole || resumeData.target_role,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to parse resume text.');
      }
      setResumeData(json.data);
      setFileMeta(json.meta);
      setAssistantMessages([buildWelcomeMessage(json.data)]);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to parse resume text.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReanalyze = async () => {
    setIsAnalyzing(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/resume/reanalyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData,
          targetRole: resumeData.target_role,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to re-analyze resume.');
      }
      setResumeData(json.data);
      if (fileMeta && json.parseDurationSec) {
        setFileMeta({ ...fileMeta, parseDurationSec: json.parseDurationSec });
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to re-analyze resume.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplySuggestion = async (suggestion: SuggestionItem) => {
    setApplyingSuggestionId(suggestion.id);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/resume/apply-suggestion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData,
          suggestion,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to apply AI suggestion.');
      }
      const updatedData: ResumeIntelligenceData = json.data;
      // Preserve applied flags for suggestions so user sees instant confirmation
      const mergedSuggestions = updatedData.suggestions.map((s) =>
        s.id === suggestion.id || s.text === suggestion.text ? { ...s, applied: true } : s
      );
      const alreadyIncluded = mergedSuggestions.some(
        (s) => s.id === suggestion.id || s.text === suggestion.text
      );
      setResumeData({
        ...updatedData,
        suggestions: alreadyIncluded
          ? mergedSuggestions
          : [{ ...suggestion, applied: true }, ...mergedSuggestions],
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to apply suggestion.');
    } finally {
      setApplyingSuggestionId(null);
    }
  };

  const handleAddCustomSkill = (skill: string) => {
    if (resumeData.technical_skills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      return;
    }
    setResumeData((prev) => ({
      ...prev,
      technical_skills: [...prev.technical_skills, skill],
      total_skills_extracted: prev.technical_skills.length + 1,
    }));
  };

  const handleUpdateTargetRole = (role: string) => {
    setResumeData((prev) => ({ ...prev, target_role: role }));
  };

  const handleInspectCompany = (companyName: string) => {
    const cleanName = companyName.replace(/^.*·\s*/, '').trim();
    setSelectedCompanyName(cleanName);
    setActiveView('companies');
  };

  const handleAddCompanyProfile = (profile: CompanyIntelProfile) => {
    setCompanyProfiles((prev) => {
      const filtered = prev.filter(
        (p) => p.company.toLowerCase() !== profile.company.toLowerCase()
      );
      return [profile, ...filtered];
    });
  };

  const handleToggleMilestone = (key: string) => {
    setCompletedMilestones((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleSendAssistantMessage = async (content: string) => {
    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...assistantMessages, userMsg];
    setAssistantMessages(nextHistory);
    setAssistantLoading(true);
    setAssistantError(null);

    try {
      const res = await fetch('/api/career/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          history: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          resumeData,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Assistant request failed.');
      }
      setAssistantMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: json.reply,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setAssistantError(err instanceof Error ? err.message : 'Unable to reach AI Career Assistant.');
    } finally {
      setAssistantLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        candidateName={resumeData.candidate_name}
        targetRole={resumeData.target_role}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="md:pl-60 min-h-screen flex flex-col">
        <TopBar
          activeView={activeView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onQuickAction={() => {
            setActiveView('resume');
            setShowPasteModal(true);
          }}
          onNavigate={setActiveView}
          resumeData={resumeData}
        />

        <main className="flex-1 px-4 md:px-6 pb-8 pt-4 max-w-[1440px] w-full mx-auto">
          {activeView === 'resume' && (
            <ResumeIntelligenceView
              resumeData={resumeData}
              fileMeta={fileMeta}
              searchQuery={searchQuery}
              isAnalyzing={isAnalyzing}
              applyingSuggestionId={applyingSuggestionId}
              errorMessage={errorMessage}
              onDismissError={() => setErrorMessage(null)}
              onUploadFile={handleUploadFile}
              onParseRawText={handleParseRawText}
              onClearFile={() => setFileMeta(null)}
              onReanalyze={handleReanalyze}
              onApplySuggestion={handleApplySuggestion}
              onUpdateTargetRole={handleUpdateTargetRole}
              onAddCustomSkill={handleAddCustomSkill}
              showPasteModal={showPasteModal}
              onSetShowPasteModal={setShowPasteModal}
            />
          )}

          {activeView === 'dashboard' && (
            <DashboardView
              resumeData={resumeData}
              fileMeta={fileMeta}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'opportunities' && (
            <OpportunitiesView
              resumeData={resumeData}
              globalSearch={searchQuery}
              onUpdateOpportunities={(opportunities: OpportunityItem[]) =>
                setResumeData((prev) => ({ ...prev, opportunities }))
              }
              onInspectCompany={handleInspectCompany}
            />
          )}

          {activeView === 'companies' && (
            <CompanyIntelView
              resumeData={resumeData}
              profiles={companyProfiles}
              selectedCompanyName={selectedCompanyName}
              onAddProfile={handleAddCompanyProfile}
              onSelectCompanyName={setSelectedCompanyName}
            />
          )}

          {activeView === 'skill-gap' && (
            <SkillGapView
              resumeData={resumeData}
              globalSearch={searchQuery}
              onAddSkillToResume={handleAddCustomSkill}
            />
          )}

          {activeView === 'roadmap' && (
            <RoadmapView
              resumeData={resumeData}
              completedMilestones={completedMilestones}
              onToggleMilestone={handleToggleMilestone}
              onOpenAssistant={() => setActiveView('assistant')}
            />
          )}

          {activeView === 'assistant' && (
            <AssistantView
              resumeData={resumeData}
              messages={assistantMessages}
              onSendMessage={handleSendAssistantMessage}
              onResetChat={() => {
                setAssistantError(null);
                setAssistantMessages([buildWelcomeMessage(resumeData)]);
              }}
              isReplying={assistantLoading}
              error={assistantError}
            />
          )}
        </main>
      </div>
    </div>
  );
}
