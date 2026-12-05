import React, { useState, useRef, useEffect } from 'react';
import { Menu, Search, Bell, Zap, User, CheckCircle2, ArrowRight, X } from 'lucide-react';
import { NavView, ResumeIntelligenceData } from '../types/career';

interface TopBarProps {
  activeView: NavView;
  onOpenMobileMenu: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onQuickAction: () => void;
  onNavigate: (view: NavView) => void;
  resumeData: ResumeIntelligenceData;
}

const VIEW_TITLES: Record<NavView, string> = {
  dashboard: 'Dashboard',
  resume: 'Resume Intelligence',
  opportunities: 'Opportunity Finder',
  companies: 'Company Intelligence',
  'skill-gap': 'Skill Gap Analysis',
  roadmap: 'Career Roadmap',
  assistant: 'AI Career Assistant',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onOpenMobileMenu,
  searchQuery,
  onSearchChange,
  onQuickAction,
  onNavigate,
  resumeData,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pendingSuggestionsCount = resumeData.suggestions.filter((s) => !s.applied).length;
  const topOpportunity = resumeData.opportunities[0];

  return (
    <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur-md border-b border-outline-variant/20 flex justify-between items-center w-full h-16 px-4 md:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation"
          className="md:hidden p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-150"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="font-display text-[20px] leading-7 text-on-surface font-bold tracking-tight truncate">
          {VIEW_TITLES[activeView]}
        </span>
      </div>

      {/* Right Search & Actions */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="hidden sm:flex items-center bg-surface-container-lowest border border-outline-variant/40 rounded-lg px-3 py-1.5 w-64 lg:w-72 focus-within:border-primary transition-colors">
          <Search className="w-4 h-4 text-outline mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search skills, roles, or insights..."
            className="bg-transparent border-none outline-none p-0 w-full text-[14px] text-on-surface placeholder-outline"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="text-outline hover:text-on-surface ml-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-150 relative"
          >
            <Bell className="w-5 h-5" />
            {pendingSuggestionsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary-container" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl bg-surface-container-low border border-outline-variant/50 shadow-2xl p-4 z-40">
              <div className="flex items-center justify-between mb-3">
                <span className="font-display text-sm font-semibold text-on-surface">
                  Intelligence Alerts
                </span>
                <span className="text-xs text-secondary tabular-nums">
                  {pendingSuggestionsCount} pending
                </span>
              </div>
              <div className="space-y-2.5">
                {pendingSuggestionsCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('resume');
                      setNotifOpen(false);
                    }}
                    className="w-full text-left p-3 rounded-lg bg-surface-container border border-outline-variant/30 hover:border-primary/40 transition-colors"
                  >
                    <p className="text-xs font-medium text-on-surface">
                      {pendingSuggestionsCount} optimization{' '}
                      {pendingSuggestionsCount === 1 ? 'action' : 'actions'} ready
                    </p>
                    <p className="text-xs text-on-surface-variant mt-1">
                      Apply AI suggestions to lift your {resumeData.overall_score}/100 readiness score.
                    </p>
                  </button>
                ) : (
                  <div className="p-3 rounded-lg bg-secondary/5 border border-secondary/20 flex items-center gap-2 text-xs text-secondary">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>All current resume suggestions applied.</span>
                  </div>
                )}

                {topOpportunity && (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('opportunities');
                      setNotifOpen(false);
                    }}
                    className="w-full text-left p-3 rounded-lg bg-surface-container border border-outline-variant/30 hover:border-secondary/40 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-secondary tabular-nums">
                        {topOpportunity.matchScore}% Role Match
                      </span>
                      <span className="text-on-surface-variant">{topOpportunity.postedAgo}</span>
                    </div>
                    <p className="text-xs text-on-surface mt-1 truncate">
                      {topOpportunity.title} · {topOpportunity.company}
                    </p>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Quick AI Action */}
        <button
          type="button"
          onClick={onQuickAction}
          title="Quick AI Paste & Analyze"
          aria-label="Quick AI Action"
          className="p-2 rounded-lg text-secondary hover:bg-secondary/10 transition-colors duration-150"
        >
          <Zap className="w-5 h-5" />
        </button>

        {/* User Profile Popover */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            title="Candidate Profile"
            aria-label="User profile avatar"
            className="w-8 h-8 rounded-full bg-surface-container-high border border-outline-variant/60 flex items-center justify-center overflow-hidden hover:border-primary/60 transition-colors"
          >
            <User className="w-4 h-4 text-primary" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-xl bg-surface-container-low border border-outline-variant/50 shadow-2xl p-4 z-40">
              <div className="pb-3 border-b border-outline-variant/30">
                <p className="font-display text-sm font-semibold text-on-surface">
                  {resumeData.candidate_name}
                </p>
                <p className="text-xs text-on-surface-variant mt-0.5">{resumeData.headline}</p>
                <p className="text-xs text-primary mt-1">Target: {resumeData.target_role}</p>
              </div>
              <div className="pt-3 flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('resume');
                    setProfileOpen(false);
                  }}
                  className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  <span>Resume Diagnostics</span>
                  <ArrowRight className="w-3.5 h-3.5 text-on-surface-variant" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('assistant');
                    setProfileOpen(false);
                  }}
                  className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  <span>Ask AI Career Assistant</span>
                  <ArrowRight className="w-3.5 h-3.5 text-on-surface-variant" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
