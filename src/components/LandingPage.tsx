import React, { useState } from 'react';
import { RefundRequest } from '../types';
import {
  UserPlus,
  LogIn,
  Search,
  ArrowRight,
  AlertCircle,
  Youtube,
  ExternalLink,
  Maximize2,
  Play,
} from 'lucide-react';
import { getYouTubeVideoId } from './SupportVideoModal';
import { DEFAULT_LOGO_URL } from '../lib/firebase';

interface LandingPageProps {
  logoUrl?: string;
  supportVideoUrl?: string;
  supportVideoTitle?: string;
  onOpenAuth: (mode: 'login' | 'register' | 'admin') => void;
  onTrackRequest: (requestId: string) => void;
  onOpenSupportVideo?: () => void;
  allRequests: RefundRequest[];
}

export const LandingPage: React.FC<LandingPageProps> = ({
  logoUrl = DEFAULT_LOGO_URL,
  supportVideoUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  supportVideoTitle = 'Application & Tracking Guide',
  onOpenAuth,
  onTrackRequest,
  onOpenSupportVideo,
  allRequests,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchError, setSearchError] = useState('');

  const videoId = getYouTubeVideoId(supportVideoUrl);
  const embedUrl = videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?rel=0` : null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchError('Enter your Token ID or registered phone number.');
      return;
    }

    const match = allRequests.find(
      (r) =>
        r.id.toLowerCase() === trimmed.toLowerCase() ||
        r.whatsapp === trimmed ||
        r.studentId.toLowerCase() === trimmed.toLowerCase()
    );

    if (match) {
      onTrackRequest(match.id);
    } else {
      setSearchError('No matching application found. Verify your Token ID or sign in.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] sm:min-h-[calc(100vh-4rem)] flex flex-col justify-between text-left">
      <section className="py-6 sm:py-12 lg:py-16 flex-1 flex flex-col justify-center">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
            {/* Left Column: Concise Formal Actions & Token Status Tracker */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <div>
                <div className="flex items-center gap-2.5 mb-3">
                  <img
                    src={logoUrl || DEFAULT_LOGO_URL}
                    alt="Unity Earning Emblem"
                    className="w-8 h-8 rounded-full object-cover border border-slate-200 bg-white shrink-0"
                  />
                  <span className="text-xs font-semibold text-slate-600 tracking-tight">
                    Unity Earning · Student Care Portal
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-bold text-[#0F294A] tracking-tight text-balance mb-2">
                  Refund &amp; Verification Portal
                </h1>

                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-lg">
                  Submit an official refund application or track your verification progress using your Token ID.
                </p>
              </div>

              {/* Primary Actions */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <button
                    id="landing-register-btn"
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="w-full h-11 sm:h-12 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <UserPlus className="w-4 h-4 shrink-0" />
                    <span>Register</span>
                  </button>

                  <button
                    id="landing-login-btn"
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="w-full h-11 sm:h-12 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-white hover:bg-slate-50 text-slate-900 font-semibold text-sm border border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LogIn className="w-4 h-4 text-slate-600 shrink-0" />
                    <span>Sign In</span>
                  </button>
                </div>

                <p className="text-xs text-slate-500">
                  Student registration is required prior to submitting a refund application.
                </p>
              </div>

              {/* Token ID Status Tracker */}
              <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-sm font-bold text-[#0F294A]">
                    Track Application Status
                  </h2>
                  <span className="text-xs text-slate-400 font-medium">
                    Token ID / Phone
                  </span>
                </div>

                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      id="landing-search-input"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g., UE-REF-89241 or 017..."
                      className="w-full h-11 pl-10 pr-3.5 text-base sm:text-sm rounded-lg border border-slate-300 focus:border-[#0F294A] font-mono tabular-nums bg-white text-slate-900 placeholder:text-slate-400"
                    />
                  </div>
                  <button
                    id="landing-search-submit-btn"
                    type="submit"
                    className="h-11 inline-flex items-center justify-center gap-1.5 px-5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <span>Track</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {searchError && (
                  <p className="text-xs text-rose-700 font-medium mt-3 flex items-start gap-2 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{searchError}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Right Column: Clean Embedded YouTube Guide */}
            <div className="lg:col-span-6">
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/80">
                  <div className="flex items-center gap-2 min-w-0">
                    <Youtube className="w-4 h-4 text-rose-600 shrink-0" />
                    <h2 className="text-xs sm:text-sm font-bold text-[#0F294A] truncate">
                      {supportVideoTitle || 'Application & Tracking Guide'}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={supportVideoUrl || 'https://www.youtube.com'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-2.5 rounded-md text-xs font-medium text-slate-600 hover:text-[#0F294A] hover:bg-slate-100 inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                    >
                      <span>YouTube</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    {onOpenSupportVideo && (
                      <button
                        id="landing-support-video-btn"
                        type="button"
                        onClick={onOpenSupportVideo}
                        className="h-8 px-2.5 rounded-md bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                        title="Expand Video"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Expand</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="aspect-video w-full bg-slate-950 relative flex items-center justify-center">
                  {embedUrl ? (
                    <iframe
                      id="landing-embedded-youtube-iframe"
                      src={embedUrl}
                      title={supportVideoTitle || 'Official Support Video'}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  ) : (
                    <div className="p-6 text-center text-white space-y-3">
                      <div className="w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center mx-auto">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                      <a
                        href={supportVideoUrl || 'https://www.youtube.com'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-10 inline-flex items-center gap-2 px-4 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold transition-colors"
                      >
                        <Youtube className="w-4 h-4" />
                        <span>Watch on YouTube</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Formal Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-1">
          <span className="font-medium text-slate-700">
            © 2026 Unity Earning E-Learning Platform
          </span>
          <span className="text-slate-500">
            Official Student Care Portal · Dhaka, Bangladesh
          </span>
        </div>
      </footer>
    </div>
  );
};
