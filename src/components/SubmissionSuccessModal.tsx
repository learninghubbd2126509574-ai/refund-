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
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-5 sm:p-6 text-left">
        <div className="flex items-center gap-3 pb-3.5 mb-4 border-b border-slate-200">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-[#0F294A]">
            Application Submitted
          </h2>
        </div>

        <div className="mb-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span className="flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-[#0F294A]" />
              <span>Tracking Token ID</span>
            </span>
            <span className="text-slate-500 font-normal">Save this code</span>
          </div>

          <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-200">
            <span className="text-base sm:text-lg font-bold font-mono tabular-nums text-[#0F294A] tracking-wide">
              {request.id}
            </span>
            <button
              onClick={handleCopyId}
              type="button"
              className="h-9 px-3 rounded-md bg-[#0F294A] hover:bg-[#163A66] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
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
        </div>

        <p className="text-xs text-slate-600 mb-4 leading-relaxed">
          Your application is queued for multi-stage review within the 21-day verification cycle.
        </p>

        <button
          id="success-view-status-btn"
          type="button"
          onClick={onViewStatus}
          className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-sm transition-colors cursor-pointer"
        >
          <span>View Verification Timeline</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
