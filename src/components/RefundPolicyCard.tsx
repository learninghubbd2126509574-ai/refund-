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
    <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 text-left">
      <div className="max-w-3xl">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-lg bg-slate-100 text-[#0F294A] border border-slate-200 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[#0F294A]">
            Refund Policy Summary
          </h2>
        </div>

        <div className="space-y-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <p className="font-semibold text-slate-900 bg-slate-50 p-3 rounded-lg border border-slate-200">
            Admission fees are generally non-refundable unless supported by verified, documented grounds.
          </p>

          <p>
            Every request undergoes a multi-stage verification audit. Submission does not guarantee approval; clearance depends on verified records and valid payment proof.
          </p>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <FileCheck className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Standard audit window: 21 days</span>
          </div>

          <button
            id="policy-accept-and-proceed-btn"
            type="button"
            onClick={onProceed}
            className="w-full sm:w-auto h-11 inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>
              {hasExistingRequest
                ? `Track Application (${existingRequestId || ''})`
                : 'Accept & Submit Request'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
