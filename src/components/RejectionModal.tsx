import React from 'react';
import { RefundRequest } from '../types';
import { XCircle, ArrowLeft, HelpCircle } from 'lucide-react';

interface RejectionModalProps {
  isOpen: boolean;
  request: RefundRequest | null;
  onClose: () => void;
}

export const RejectionModal: React.FC<RejectionModalProps> = ({
  isOpen,
  request,
  onClose,
}) => {
  if (!isOpen || !request) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-lg border border-zinc-200 overflow-hidden text-left">
        {/* Clean Header */}
        <div className="bg-rose-700 px-6 py-4 text-white flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
              Refund Request Declined
            </h2>
            <span className="text-xs text-rose-100 font-mono tabular-nums">
              Request ID: {request.id}
            </span>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-3.5 rounded-lg bg-rose-50/70 border border-rose-200 text-zinc-900 text-xs sm:text-sm leading-relaxed">
            <p className="font-semibold mb-0.5 text-rose-950">
              Your refund request has been reviewed.
            </p>
            <p className="text-zinc-700">
              Based on the submitted documentation and institutional guidelines, your application did not meet the eligibility criteria for a refund.
            </p>
          </div>

          <div className="space-y-3 border-t border-zinc-200 pt-4 text-xs sm:text-sm">
            <div>
              <span className="text-zinc-500 font-medium block text-xs mb-1.5">
                Reason for Decline
              </span>
              <div className="p-3.5 bg-zinc-50 rounded-lg border border-zinc-200 text-zinc-900 font-medium leading-relaxed">
                {request.rejectionReason || 'The submitted application did not satisfy the required institutional refund policy criteria.'}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-zinc-500 font-medium block text-xs">
                  Reviewed By
                </span>
                <span className="font-semibold text-zinc-950">
                  {request.rejectedBy || 'Syed Akramul Haque'}
                </span>
                <span className="text-[11px] text-zinc-500 block">
                  ({request.rejectedRoleBn || 'Refund Policy Team Head'})
                </span>
              </div>

              <div>
                <span className="text-zinc-500 font-medium block text-xs">
                  Review Date
                </span>
                <span className="font-semibold font-mono tabular-nums text-zinc-950">
                  {request.rejectedDate || request.lastUpdatedDate}
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-600 flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
            <span>
              For further clarification or assistance, please contact our official student helpdesk via email or Telegram.
            </span>
          </div>

          <button
            id="rejection-back-to-dashboard-btn"
            type="button"
            onClick={onClose}
            className="w-full h-10 inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
};
