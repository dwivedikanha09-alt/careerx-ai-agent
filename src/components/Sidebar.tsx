import React from 'react';
import {
  Brain,
  LayoutDashboard,
  FileText,
  Compass,
  Building2,
  BarChart3,
  Route,
  Bot,
  UserCircle2,
  MoreVertical,
  X,
} from 'lucide-react';
import { NavView } from '../types/career';

interface SidebarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  candidateName: string;
  targetRole: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'resume', label: 'Resume Intelligence', icon: FileText },
  { id: 'opportunities', label: 'Opportunity Finder', icon: Compass },
  { id: 'companies', label: 'Company Intelligence', icon: Building2 },
  { id: 'skill-gap', label: 'Skill Gap Analysis', icon: BarChart3 },
  { id: 'roadmap', label: 'Career Roadmap', icon: Route },
  { id: 'assistant', label: 'AI Career Assistant', icon: Bot },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  candidateName,
  targetRole,
  mobileOpen,
  onCloseMobile,
}) => {
  const renderContent = () => (
    <div className="flex flex-col justify-between h-full w-full py-6 px-4">
      <div className="flex flex-col gap-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3 min-w-0">
            <div
              aria-label="CareerX AI Opportunity Intelligence Agent logo"
              className="w-9 h-9 rounded-xl bg-primary-container/15 border border-primary/30 flex items-center justify-center shrink-0"
            >
              <Brain className="w-5 h-5 text-primary" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-display text-[20px] leading-7 font-semibold text-on-surface tracking-tight truncate">
                CareerX
              </span>
              <span className="text-[11px] leading-4 font-semibold tracking-wide text-on-surface-variant truncate">
                AI Opportunity Intelligence
              </span>
            </div>
          </div>
          {mobileOpen && (
            <button
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="md:hidden p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary Navigation" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 py-2.5 pl-3 pr-3 text-left text-[14px] leading-5 font-medium transition-colors duration-150 whitespace-nowrap ${
                  isActive
                    ? 'rounded-r-lg text-primary border-l-2 border-primary bg-primary/5 hover:bg-surface-container-high'
                    : 'rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer User Profile */}
      <div className="pt-4 border-t border-outline-variant/40">
        <button
          type="button"
          onClick={() => {
            onSelectView('resume');
            onCloseMobile();
          }}
          className="w-full flex items-center justify-between py-2 px-3 rounded-lg text-on-surface-variant font-medium text-[14px] hover:text-on-surface hover:bg-surface-container-high transition-colors duration-150"
        >
          <div className="flex items-center gap-3 min-w-0">
            <UserCircle2 className="w-5 h-5 text-primary shrink-0" />
            <div className="text-left min-w-0">
              <div className="text-on-surface truncate">{candidateName}</div>
              <div className="text-[11px] text-on-surface-variant truncate">{targetRole}</div>
            </div>
          </div>
          <MoreVertical className="w-4 h-4 text-outline shrink-0" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-60 border-r border-outline-variant bg-surface-container-lowest z-30">
        {renderContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-64 max-w-[80vw] h-full bg-surface-container-lowest border-r border-outline-variant z-10">
            {renderContent()}
          </aside>
        </div>
      )}
    </>
  );
};
