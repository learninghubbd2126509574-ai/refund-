import React, { useState } from 'react';
import { RefundRequest } from '../types';
import {
  UserPlus,
  LogIn,
  Search,
  ShieldCheck,
  ArrowRight,
  KeyRound,
  Info,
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
  supportVideoTitle = 'Official Refund Application & Tracking Video Guide',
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
      setSearchError('Please enter your refund Token ID or WhatsApp phone number.');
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
      setSearchError(
        'No refund request found with this Token ID or phone number. Please verify your reference or sign in to submit an application.'
      );
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between text-left">
      {/* Main Content */}
      <section className="py-8 sm:py-12 md:py-14 flex-1 flex flex-col justify-center">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Brand Header, Actions & Token Status Tracker */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <div className="inline-flex items-center gap-2.5 mb-3">
                  <img
                    src={logoUrl || DEFAULT_LOGO_URL}
                    alt="Unity Earning Emblem"
                    className="w-8 h-8 rounded-full object-cover border border-zinc-200 bg-white shrink-0"
                  />
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Unity Earning · Official Student Care Portal</span>
                  </span>
                </div>

                <h1 className="text-[28px] sm:text-4xl font-bold text-zinc-950 tracking-tight text-balance mb-2.5">
                  Refund &amp; Verification Portal
                </h1>

                <p className="text-sm sm:text-[15px] text-zinc-600 leading-relaxed max-w-xl">
                  Register or sign in to your verified student account to submit a formal refund request, attach payment proof, and monitor real-time audit progress.
                </p>
              </div>

              {/* Mandatory Guidelines Note */}
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-zinc-800 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-[13px] leading-relaxed">
                  <span className="font-semibold text-zinc-950 block mb-0.5">
                    Mandatory Submission Guidelines
                  </span>
                  <span className="text-zinc-700">
                    You must complete student registration before submitting a refund application. Upon submission, a unique Token ID will be issued for live tracking across any device.
                  </span>
                </div>
              </div>

              {/* Primary Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  id="landing-register-btn"
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register Account</span>
                </button>

                <button
                  id="landing-login-btn"
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-white hover:bg-zinc-50 text-zinc-900 font-semibold text-sm border border-zinc-300 transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4 text-zinc-600" />
                  <span>Sign In</span>
                </button>
              </div>

              {/* Token ID Search / Status Tracker */}
              <div className="bg-white rounded-xl p-5 border border-zinc-200">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-emerald-700 shrink-0" />
                    <h2 className="text-sm font-bold text-zinc-950">
                      Track Refund Status via Token ID
                    </h2>
                  </div>
                  <span className="text-[11px] font-medium text-zinc-500">
                    Live Tracker
                  </span>
                </div>

                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-400 pointer-events-none" />
                    <input
                      id="landing-search-input"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g., UE-REF-89241 or 01712345678"
                      className="w-full h-11 pl-10 pr-3.5 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 font-mono tabular-nums bg-white text-zinc-900 placeholder:text-zinc-400"
                    />
                  </div>
                  <button
                    id="landing-search-submit-btn"
                    type="submit"
                    className="h-11 inline-flex items-center justify-center gap-1.5 px-5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm transition-colors cursor-pointer shrink-0"
                  >
                    <span>Track Status</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {searchError && (
                  <p className="text-xs text-rose-700 font-medium mt-3 flex items-start gap-2 leading-relaxed bg-rose-50/80 p-3 rounded-lg border border-rose-200">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{searchError}</span>
                  </p>
                )}

                <div className="mt-3.5 pt-3 border-t border-zinc-100 text-xs text-zinc-500 flex items-center gap-2 leading-relaxed">
                  <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>
                    Enter your Token ID from any device to inspect current audit stage and status updates.
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Directly Embedded YouTube Support Video */}
            <div className="lg:col-span-6">
              <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between gap-3 bg-zinc-50/70">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-md bg-rose-50 text-rose-700 border border-rose-200 flex items-center justify-center shrink-0">
                      <Youtube className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-xs sm:text-sm font-bold text-zinc-950 truncate">
                        {supportVideoTitle || 'Official Refund Application & Tracking Video Guide'}
                      </h2>
                      <span className="text-[11px] text-zinc-500 block">
                        Official Video Tutorial · Watch Directly Here
                      </span>
                    </div>
                  </div>

                  {onOpenSupportVideo && (
                    <button
                      id="landing-support-video-btn"
                      type="button"
                      onClick={onOpenSupportVideo}
                      className="h-8 px-2.5 rounded-lg bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-200 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                      title="Expand Video Player"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Expand</span>
                    </button>
                  )}
                </div>

                <div className="aspect-video w-full bg-zinc-950 relative flex items-center justify-center">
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
                    <div className="p-8 text-center text-white space-y-3">
                      <div className="w-12 h-12 rounded-full bg-rose-700/20 text-rose-400 flex items-center justify-center mx-auto">
                        <Play className="w-6 h-6 fill-current ml-0.5" />
                      </div>
                      <p className="text-xs text-zinc-300 max-w-sm mx-auto">
                        Click below to watch the official step-by-step refund guide on YouTube.
                      </p>
                      <a
                        href={supportVideoUrl || 'https://www.youtube.com'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-9 inline-flex items-center gap-2 px-4 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold transition-colors"
                      >
                        <Youtube className="w-4 h-4" />
                        <span>Watch on YouTube</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>

                <div className="px-4 sm:px-5 py-3 bg-white border-t border-zinc-200 flex items-center justify-between gap-2 text-xs text-zinc-600">
                  <span>
                    Watch this walkthrough before submitting your refund request.
                  </span>
                  <a
                    href={supportVideoUrl || 'https://www.youtube.com'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-zinc-900 hover:text-emerald-700 shrink-0"
                  >
                    <span>Open on YouTube</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Formal Footer */}
      <footer className="bg-white border-t border-zinc-200 py-5 text-center text-xs text-zinc-500">
        <div className="max-w-6xl mx-auto px-4">
          <p className="font-semibold text-zinc-800 mb-0.5">
            © 2026 Unity Earning E-learning Platform. All rights reserved.
          </p>
          <p className="text-zinc-500 text-[11px]">
            Official Helpdesk &amp; Student Care Portal · Dhaka, Bangladesh
          </p>
        </div>
      </footer>
    </div>
  );
};
