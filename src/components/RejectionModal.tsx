import React from 'react';
import { RefundRequest } from '../types';
import { XCircle, ArrowLeft } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden text-left">
        <div className="bg-rose-700 px-5 py-4 text-white flex items-center gap-3">
          <XCircle className="w-5 h-5 text-white shrink-0" />
          <div>
            <h2 className="text-base font-bold text-white">Application Declined</h2>
            <span className="text-xs text-rose-100 font-mono tabular-nums">#{request.id}</span>
          </div>
        </div>

        <div className="p-5 space-y-4 text-xs sm:text-sm">
          <div>
            <span className="text-slate-500 font-medium block text-xs mb-1.5">
              Official Reason
            </span>
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-900 leading-relaxed">
              {request.rejectionReason || 'The application did not satisfy institutional refund eligibility criteria.'}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs">
            <div>
              <span className="text-slate-500 block">Reviewed By</span>
              <strong className="text-slate-950 block mt-0.5">{request.rejectedBy || 'Policy Committee'}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Date</span>
              <strong className="font-mono tabular-nums text-slate-950 block mt-0.5">
                {request.rejectedDate || request.lastUpdatedDate}
              </strong>
            </div>
          </div>

          <button
            id="rejection-back-to-dashboard-btn"
            type="button"
            onClick={onClose}
            className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>
      </div>
    </div>
  );
};
