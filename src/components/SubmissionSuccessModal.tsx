import React, { useState } from 'react';
import { RefundRequest } from '../types';
import { CheckCircle2, Copy, Check, ArrowRight, KeyRound } from 'lucide-react';

interface SubmissionSuccessModalProps {
  isOpen: boolean;
  request: RefundRequest | null;
  onViewStatus: () => void;
}

export const SubmissionSuccessModal: React.FC<SubmissionSuccessModalProps> = ({
  isOpen,
  request,
  onViewStatus,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !request) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(request.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-lg border border-zinc-200 p-6 sm:p-7 text-left">
        {/* Header */}
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-zinc-200">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-zinc-950 leading-snug">
            Refund Request Submitted Successfully
          </h2>
        </div>

        {/* Highlighted Token ID */}
        <div className="mb-4 p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
              <KeyRound className="w-4 h-4 text-emerald-700" />
              <span>Your Refund Token ID</span>
            </div>
            <span className="text-[11px] font-medium text-emerald-800">
              Save for tracking
            </span>
          </div>

          <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-emerald-200">
            <span className="text-base sm:text-lg font-bold font-mono tabular-nums text-zinc-950 tracking-wide">
              {request.id}
            </span>
            <button
              onClick={handleCopyId}
              type="button"
              className="h-8 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Use this Token ID in the homepage tracker anytime from any device to check live review progress.
          </p>
        </div>

        {/* Status Note */}
        <div className="text-xs text-zinc-600 space-y-1.5 leading-relaxed mb-5 pt-1">
          <p className="font-semibold text-zinc-800">
            Current Stage: <span className="text-emerald-700">Step 1 · Application Registered & Queued for Review</span>
          </p>
          <p>
            Full multi-stage verification takes approximately 20–24 business days across all 9 checkpoints.
          </p>
        </div>

        {/* Action Button */}
        <button
          id="success-view-status-btn"
          type="button"
          onClick={onViewStatus}
          className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
        >
          <span>Track Timeline & Status</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
