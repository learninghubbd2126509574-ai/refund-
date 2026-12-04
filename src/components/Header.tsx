import React from 'react';
import { User } from '../types';
import { Shield, LogOut, LayoutDashboard, Send, Bot } from 'lucide-react';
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
    <header className="sticky top-0 z-40 bg-white border-b border-zinc-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo & Wordmark */}
          <button
            id="header-brand-logo"
            type="button"
            onClick={() => onNavigate(currentUser ? (currentUser.role === 'student' ? 'dashboard' : 'admin') : 'landing')}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0 group focus-visible:outline-2 focus-visible:outline-zinc-900 rounded-md"
          >
            <img
              src={logoUrl || DEFAULT_LOGO_URL}
              alt="Unity Earning Logo"
              className="w-9 h-9 rounded-full object-cover border border-zinc-200 bg-white shrink-0"
            />
            <span className="text-sm sm:text-base font-bold text-zinc-950 tracking-tight whitespace-nowrap">
              Unity Earning
            </span>
          </button>

          {/* Right Utility & Navigation Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Chatbot */}
            <button
              id="header-unity-chat-btn"
              type="button"
              onClick={onOpenChatBot}
              className="h-9 px-2.5 sm:px-3 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              title="Unity Help Chat"
              aria-label="Unity Help Chat"
            >
              <Bot className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="hidden md:inline whitespace-nowrap">Help Center</span>
            </button>

            {/* Telegram Support */}
            <a
              id="header-support-telegram-btn"
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-2.5 sm:px-3 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              title="Telegram Support"
              aria-label="Telegram Support"
            >
              <Send className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
              <span className="hidden sm:inline whitespace-nowrap">Telegram</span>
            </a>

            {/* Auth / Dashboard / Logout */}
            <nav className="flex items-center shrink-0 pl-1 border-l border-zinc-200">
              {!currentUser ? (
                <button
                  id="nav-admin-login-btn"
                  type="button"
                  onClick={() => onOpenAuth('admin')}
                  className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  title="Admin Access"
                  aria-label="Admin Access"
                >
                  <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Admin</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {currentUser.role === 'student' ? (
                    <button
                      id="nav-student-dashboard-btn"
                      type="button"
                      onClick={() => onNavigate('dashboard')}
                      className={`h-9 inline-flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        currentView === 'dashboard'
                          ? 'text-zinc-950 bg-zinc-100 border-zinc-300'
                          : 'text-zinc-700 bg-white border-zinc-200 hover:bg-zinc-50'
                      }`}
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span className="hidden xs:inline">Dashboard</span>
                    </button>
                  ) : (
                    <button
                      id="nav-admin-dashboard-btn"
                      type="button"
                      onClick={() => onNavigate('admin')}
                      className={`h-9 inline-flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        currentView === 'admin'
                          ? 'text-zinc-950 bg-zinc-100 border-zinc-300'
                          : 'text-zinc-700 bg-white border-zinc-200 hover:bg-zinc-50'
                      }`}
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span className="hidden xs:inline">Admin Panel</span>
                    </button>
                  )}

                  <div className="flex items-center gap-1.5">
                    <div
                      className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-800 border border-zinc-200 flex items-center justify-center font-semibold text-xs shrink-0"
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
                      className="w-9 h-9 inline-flex items-center justify-center text-zinc-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};
