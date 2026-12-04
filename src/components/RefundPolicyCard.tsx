import React from 'react';
import { ShieldAlert, ArrowRight, FileCheck } from 'lucide-react';

interface RefundPolicyCardProps {
  onProceed: () => void;
  compact?: boolean;
  hasExistingRequest?: boolean;
  existingRequestId?: string;
}

export const RefundPolicyCard: React.FC<RefundPolicyCardProps> = ({
  onProceed,
  hasExistingRequest = false,
  existingRequestId,
}) => {
  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-5 sm:p-7 text-left">
      <div className="max-w-3xl">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-950">
            Refund Policy Guidelines
          </h2>
        </div>

        <div className="space-y-3 text-xs sm:text-sm text-zinc-700 leading-relaxed">
          <p className="font-semibold text-zinc-900 bg-amber-50/70 p-3.5 rounded-lg border border-amber-200">
            Standard course or admission fee payments are generally non-refundable under unconditional terms.
          </p>

          <p>
            However, if you have a genuine and verifiable personal or technical circumstance, you may submit a formal refund request. Every submission undergoes a multi-stage institutional verification audit.
          </p>

          <p className="text-zinc-600 text-xs sm:text-sm">
            Submitting a request does not guarantee approval. Final clearance is determined solely after reviewing your submitted reasons, payment proof, and compliance records.
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-zinc-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-600">
            <FileCheck className="w-4 h-4 text-zinc-500 shrink-0" />
            <span>Standard audit processing takes up to 20–24 business days</span>
          </div>

          <button
            id="policy-accept-and-proceed-btn"
            type="button"
            onClick={onProceed}
            className={`w-full sm:w-auto h-10 inline-flex items-center justify-center gap-2 px-5 rounded-lg font-semibold text-xs sm:text-sm transition-colors cursor-pointer ${
              hasExistingRequest
                ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                : 'bg-zinc-900 hover:bg-zinc-800 text-white'
            }`}
          >
            <span>
              {hasExistingRequest
                ? `View My Application Status (${existingRequestId || ''})`
                : 'I Understand, Submit Refund Request'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
