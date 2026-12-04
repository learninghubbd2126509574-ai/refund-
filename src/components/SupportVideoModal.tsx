import React from 'react';
import { X, ExternalLink, Play, Youtube } from 'lucide-react';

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
  videoTitle = 'Application & Tracking Guide',
}) => {
  if (!isOpen) return null;

  const videoId = getYouTubeVideoId(videoUrl);
  const embedUrl = videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0` : null;
  const targetUrl = videoUrl || 'https://www.youtube.com';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-[2px]">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col max-h-[92dvh] text-left">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#0F294A] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <Youtube className="w-5 h-5 text-rose-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-white truncate">
              {videoTitle}
            </h3>
          </div>

          <button
            id="support-video-modal-close-btn"
            type="button"
            onClick={onClose}
            className="w-9 h-9 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0"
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
              <Play className="w-10 h-10 text-rose-500 mx-auto" />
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
        <div className="px-4 sm:px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <a
            id="support-video-direct-btn"
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-semibold text-xs transition-colors"
          >
            <Youtube className="w-4 h-4" />
            <span>Open YouTube</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg bg-white hover:bg-slate-100 text-slate-800 font-semibold text-xs border border-slate-300 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
