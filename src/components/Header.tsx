import React from 'react';
import { User } from '../types';
import { Shield, LogOut, LayoutDashboard, Send, HelpCircle } from 'lucide-react';
import { DEFAULT_LOGO_URL } from '../lib/firebase';

interface HeaderProps {
  currentUser: User | null;
  currentView: string;
  logoUrl?: string;
  telegramUrl?: string;
  supportEmail?: string;
  onOpenChatBot?: () => void;
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'register' | 'admin') => void;
  onLogout: () => void;
  onTrackRequest?: (query: string) => boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  currentView,
  logoUrl = DEFAULT_LOGO_URL,
  telegramUrl = 'https://t.me/unityearning12',
  onOpenChatBot,
  onNavigate,
  onOpenAuth,
  onLogout,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-4">
          {/* Zone 1: Brand Emblem & Single-Line Wordmark */}
          <button
            id="header-brand-logo"
            type="button"
            onClick={() => onNavigate(currentUser ? (currentUser.role === 'student' ? 'dashboard' : 'admin') : 'landing')}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#0F294A] rounded-md"
          >
            <img
              src={logoUrl || DEFAULT_LOGO_URL}
              alt="Unity Earning Logo"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-slate-200 bg-white shrink-0"
            />
            <span className="text-sm sm:text-base font-bold text-[#0F294A] tracking-tight whitespace-nowrap">
              Unity Earning
            </span>
          </button>

          {/* Zone 2 & 3: Utility Links & Primary Action */}
          <div className="flex items-center gap-2 sm:gap-5 shrink-0">
            <nav className="flex items-center gap-1 sm:gap-5">
              <button
                id="header-unity-chat-btn"
                type="button"
                onClick={onOpenChatBot}
                className="min-h-[40px] px-2 sm:px-1 text-xs sm:text-sm font-medium text-slate-600 hover:text-[#0F294A] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                title="Help Desk"
                aria-label="Help Desk"
              >
                <HelpCircle className="w-4 h-4 text-[#0F294A] sm:hidden shrink-0" />
                <span className="hidden sm:inline">Help Center</span>
              </button>

              <a
                id="header-support-telegram-btn"
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-2 sm:px-1 text-xs sm:text-sm font-medium text-slate-600 hover:text-[#0F294A] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                title="Telegram Support"
                aria-label="Telegram Support"
              >
                <Send className="w-4 h-4 text-[#0F294A] sm:hidden shrink-0" />
                <span className="hidden sm:inline">Telegram</span>
              </a>
            </nav>

            <div className="flex items-center shrink-0 pl-2 sm:pl-4 border-l border-slate-200">
              {!currentUser ? (
                <button
                  id="nav-admin-login-btn"
                  type="button"
                  onClick={() => onOpenAuth('admin')}
                  className="h-9 sm:h-10 px-3.5 sm:px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  title="Admin Access"
                  aria-label="Admin Access"
                >
                  <Shield className="w-3.5 h-3.5 text-slate-200 shrink-0" />
                  <span>Admin</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {currentUser.role === 'student' ? (
                    <button
                      id="nav-student-dashboard-btn"
                      type="button"
                      onClick={() => onNavigate('dashboard')}
                      className={`h-9 sm:h-10 inline-flex items-center gap-1.5 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        currentView === 'dashboard'
                          ? 'text-[#0F294A] bg-slate-100 border-slate-300'
                          : 'text-slate-700 bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-[#0F294A] shrink-0" />
                      <span className="hidden sm:inline">Dashboard</span>
                    </button>
                  ) : (
                    <button
                      id="nav-admin-dashboard-btn"
                      type="button"
                      onClick={() => onNavigate('admin')}
                      className={`h-9 sm:h-10 inline-flex items-center gap-1.5 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        currentView === 'admin'
                          ? 'text-[#0F294A] bg-slate-100 border-slate-300'
                          : 'text-slate-700 bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-[#0F294A] shrink-0" />
                      <span className="hidden sm:inline">Admin Panel</span>
                    </button>
                  )}

                  <div
                    className="w-9 h-9 rounded-lg bg-slate-100 text-[#0F294A] border border-slate-200 flex items-center justify-center font-bold text-xs shrink-0"
                    title={currentUser.fullName}
                  >
                    {currentUser.firstName ? currentUser.firstName.charAt(0) : 'U'}
                  </div>

                  <button
                    id="nav-logout-btn"
                    type="button"
                    onClick={onLogout}
                    title="Sign Out"
                    aria-label="Sign Out"
                    className="w-9 h-9 inline-flex items-center justify-center text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
