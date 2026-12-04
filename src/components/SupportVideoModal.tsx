import React from 'react';
import { X, ExternalLink, Play, Youtube, CheckCircle2 } from 'lucide-react';

interface SupportVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
  videoTitle?: string;
}

export function getYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  try {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  } catch {
    return null;
  }
}

export const SupportVideoModal: React.FC<SupportVideoModalProps> = ({
  isOpen,
  onClose,
  videoUrl,
  videoTitle = 'Official Refund Application & Tracking Video Guide',
}) => {
  if (!isOpen) return null;

  const videoId = getYouTubeVideoId(videoUrl);
  const embedUrl = videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0` : null;
  const targetUrl = videoUrl || 'https://www.youtube.com';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-950/75 backdrop-blur-[2px]">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-lg border border-zinc-200 overflow-hidden flex flex-col max-h-[92vh] text-left">
        {/* Header */}
        <div className="px-5 py-4 bg-zinc-950 text-white flex items-center justify-between border-b border-zinc-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-rose-700 text-white flex items-center justify-center shrink-0">
              <Youtube className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-zinc-400 block">
                Official YouTube Tutorial
              </span>
              <h3 className="text-sm sm:text-base font-bold text-white line-clamp-1">
                {videoTitle}
              </h3>
            </div>
          </div>

          <button
            id="support-video-modal-close-btn"
            type="button"
            onClick={onClose}
            className="w-8 h-8 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close video modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Video Player Area */}
        <div className="bg-black relative aspect-video w-full flex items-center justify-center overflow-hidden">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={videoTitle}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <div className="p-8 text-center text-white space-y-3">
              <div className="w-14 h-14 rounded-full bg-rose-700/20 text-rose-500 flex items-center justify-center mx-auto">
                <Play className="w-7 h-7 fill-current ml-0.5" />
              </div>
              <div>
                <h4 className="font-bold text-base">Open Video on YouTube</h4>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto mt-1">
                  Click the button below to view the official tutorial video directly on YouTube.
                </p>
              </div>
              <a
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 inline-flex items-center gap-2 px-5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-semibold text-xs transition-colors"
              >
                <Youtube className="w-4 h-4" />
                <span>Watch on YouTube</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="px-5 py-4 bg-zinc-50 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-zinc-600">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Follow the walkthrough instructions carefully when filling out your application.</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <a
              id="support-video-direct-btn"
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-initial h-9 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-semibold text-xs transition-colors"
            >
              <Youtube className="w-4 h-4" />
              <span>Open on YouTube</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg bg-white hover:bg-zinc-100 text-zinc-800 font-semibold text-xs border border-zinc-300 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
