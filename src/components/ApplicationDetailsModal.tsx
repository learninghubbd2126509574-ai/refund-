import React, { useState } from 'react';
import { RefundRequest } from '../types';
import { getStageDetails, calculateReviewTimeline, MAX_REVIEW_DAYS } from '../data/stages';
import {
  X,
  FileText,
  User,
  Phone,
  Mail,
  CreditCard,
  Clock,
  ExternalLink,
  MessageCircle,
  Maximize2,
  Receipt
} from 'lucide-react';

interface ApplicationDetailsModalProps {
  isOpen: boolean;
  request: RefundRequest | null;
  onClose: () => void;
  supportEmail?: string;
  telegramUrl?: string;
}

export const ApplicationDetailsModal: React.FC<ApplicationDetailsModalProps> = ({
  isOpen,
  request,
  onClose,
  supportEmail = 'unityearning12@gmail.com',
  telegramUrl = 'https://t.me/unityearning12',
}) => {
  const [imageZoomed, setImageZoomed] = useState(false);
  const [zoomedImageUrl, setZoomedImageUrl] = useState<string | null>(null);

  if (!isOpen || !request) return null;

  const stageDef = getStageDetails(request.currentStageId);
  const isRejected = request.status === 'rejected';
  const isCompleted = request.status === 'completed';
  const { daysPassed, daysRemaining, isExpired } = calculateReviewTimeline(request.submissionDate, MAX_REVIEW_DAYS);

  const methodLabels: Record<string, string> = {
    bkash: 'bKash',
    nagad: 'Nagad',
    rocket: 'Rocket',
    upay: 'Upay',
    mcash: 'mCash',
    binance: 'Binance (USDT)',
    bank: 'Bank Transfer'
  };

  const payoutMethodName = methodLabels[request.payoutMethod || request.paymentMethod || 'bkash'] || request.payoutMethod || 'bKash';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-6 text-left">
      <div className="relative w-full max-w-3xl bg-white rounded-t-2xl sm:rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#0F294A] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <FileText className="w-4 h-4 text-slate-300 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono tabular-nums font-bold text-white">#{request.id}</span>
                <span className="text-slate-400">·</span>
                <span className={`font-semibold ${
                  isRejected
                    ? 'text-rose-300'
                    : isCompleted
                    ? 'text-emerald-300'
                    : 'text-amber-300'
                }`}>
                  {isRejected ? 'Declined' : isCompleted ? 'Completed' : 'In Review'}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                Application File
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
          {/* Review Window Strip */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 font-semibold text-xs text-[#0F294A]">
              <Clock className="w-4 h-4 shrink-0" />
              <span>
                {isExpired
                  ? `${MAX_REVIEW_DAYS}-Day Review Window Elapsed`
                  : `Review Window: ${daysPassed}/${MAX_REVIEW_DAYS} Days · ${daysRemaining} Days Left`}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <a
                href={`mailto:${supportEmail}`}
                className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 font-semibold hover:bg-slate-100"
              >
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span>Email</span>
              </a>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Telegram</span>
              </a>
            </div>
          </div>

          {/* Reason */}
          <section className="space-y-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
              <span className="font-bold text-[#0F294A] text-xs sm:text-sm">Refund Reason</span>
              <span className="text-xs font-semibold text-slate-600">{request.reasonCategory || 'Standard Refund'}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-800 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
              {request.reasonDetail || 'No detailed reason provided.'}
            </div>
          </section>

          {/* Student Profile */}
          <section className="space-y-2">
            <div className="pb-1.5 border-b border-slate-200 font-bold text-[#0F294A] text-xs sm:text-sm flex items-center gap-1.5">
              <User className="w-4 h-4" />
              <span>Applicant Profile</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 rounded-lg text-xs overflow-hidden">
              <div className="p-3 border-r border-b border-slate-200">
                <span className="text-slate-500 block text-[11px]">Name</span>
                <strong className="text-slate-950 font-semibold block truncate mt-0.5">{request.fullName || request.studentName}</strong>
              </div>
              <div className="p-3 sm:border-r border-b border-slate-200">
                <span className="text-slate-500 block text-[11px]">Student ID</span>
                <strong className="font-mono tabular-nums text-slate-950 font-bold block mt-0.5">{request.studentId}</strong>
              </div>
              <div className="p-3 border-r border-b sm:border-b-0 sm:border-r border-slate-200">
                <span className="text-slate-500 block text-[11px]">WhatsApp</span>
                <strong className="font-mono tabular-nums text-slate-950 font-semibold block truncate mt-0.5">{request.whatsapp}</strong>
              </div>
              <div className="p-3 border-b sm:border-b-0 border-slate-200">
                <span className="text-slate-500 block text-[11px]">Email</span>
                <strong className="text-slate-900 font-medium block truncate mt-0.5">{request.email}</strong>
              </div>
            </div>
          </section>

          {/* Team Officers */}
          <section className="space-y-2">
            <div className="pb-1.5 border-b border-slate-200 font-bold text-[#0F294A] text-xs sm:text-sm">
              Assigned Officers
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 rounded-lg text-xs">
              <div className="p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] text-slate-500 block">Team Leader</span>
                  <strong className="text-slate-950 block truncate">{request.teamLeaderName || 'Not specified'}</strong>
                  <span className="font-mono tabular-nums text-slate-500">{request.teamLeaderWhatsapp || '—'}</span>
                </div>
                {request.teamLeaderWhatsapp && (
                  <a
                    href={`https://wa.me/88${request.teamLeaderWhatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-8 inline-flex items-center gap-1 px-2.5 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-[11px] shrink-0"
                  >
                    <Phone className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>

              <div className="p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] text-slate-500 block">Trainer</span>
                  <strong className="text-slate-950 block truncate">{request.teamTrainerName || 'Not specified'}</strong>
                  <span className="font-mono tabular-nums text-slate-500">{request.teamTrainerWhatsapp || '—'}</span>
                </div>
                {request.teamTrainerWhatsapp && (
                  <a
                    href={`https://wa.me/88${request.teamTrainerWhatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-8 inline-flex items-center gap-1 px-2.5 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-[11px] shrink-0"
                  >
                    <Phone className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          </section>

          {/* Payment Confirmation Proof */}
          <section className="space-y-2.5">
            <div className="pb-1.5 border-b border-slate-200 font-bold text-[#0F294A] text-xs sm:text-sm flex items-center gap-1.5">
              <Receipt className="w-4 h-4" />
              <span>Admission Payment Confirmation</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 rounded-lg text-xs">
              <div className="p-3">
                <span className="text-[11px] text-slate-500 block">Fee Paid</span>
                <strong className="text-sm font-bold text-slate-950 font-mono tabular-nums block mt-0.5">
                  BDT {(request.paidAmount || request.amount || 0).toLocaleString('en-US')}
                </strong>
              </div>
              <div className="p-3">
                <span className="text-[11px] text-slate-500 block">Method Used</span>
                <strong className="text-sm font-semibold text-slate-950 block mt-0.5">
                  {methodLabels[request.paidMethod || 'bkash'] || request.paidMethod || 'bKash'}
                </strong>
              </div>
              <div className="p-3 bg-slate-50">
                <span className="text-[11px] text-slate-500 block">Transaction ID</span>
                <strong className="text-sm font-mono tabular-nums font-bold text-[#0F294A] block mt-0.5 break-all">
                  {request.paymentTransactionId || request.transactionId || 'Not provided'}
                </strong>
              </div>
            </div>

            {request.paymentProofUrl && (
              <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-50 p-2 text-center">
                <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                  {methodLabels[request.paidMethod || 'bkash'] || request.paidMethod || 'Payment'} Confirmation Screenshot
                </span>
                <img
                  src={request.paymentProofUrl}
                  alt="Payment Confirmation Screenshot"
                  className="w-full max-h-60 object-contain mx-auto cursor-pointer rounded"
                  onClick={() => setZoomedImageUrl(request.paymentProofUrl || null)}
                />
                <button
                  type="button"
                  onClick={() => setZoomedImageUrl(request.paymentProofUrl || null)}
                  className="mt-2 h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-800 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Inspect Confirmation Screenshot</span>
                </button>
              </div>
            )}
          </section>

          {/* Payout Details */}
          <section className="space-y-2">
            <div className="pb-1.5 border-b border-slate-200 font-bold text-[#0F294A] text-xs sm:text-sm flex items-center gap-1.5">
              <CreditCard className="w-4 h-4" />
              <span>Payout Account</span>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="text-xs text-slate-600">
                <div>Method: <strong className="text-slate-950">{payoutMethodName}</strong></div>
                <div className="mt-0.5">
                  Account: <strong className="font-mono tabular-nums text-slate-950">{request.payoutAccount || request.paymentAccount}</strong>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[11px] text-slate-500 block">Refund Amount</span>
                <span className="text-lg font-bold text-[#0F294A] font-mono tabular-nums">
                  BDT {request.amount.toLocaleString('en-US')}
                </span>
              </div>
            </div>
          </section>

          {/* Handwritten Letter */}
          <section className="space-y-2">
            <div className="pb-1.5 border-b border-slate-200 font-bold text-[#0F294A] text-xs sm:text-sm">
              Handwritten Application Letter
            </div>
            {request.handwrittenApplicationUrl ? (
              <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-50 p-2 text-center">
                <img
                  src={request.handwrittenApplicationUrl}
                  alt="Handwritten Application"
                  className="w-full max-h-64 object-contain mx-auto cursor-pointer rounded"
                  onClick={() => setImageZoomed(true)}
                />
                <button
                  type="button"
                  onClick={() => setImageZoomed(true)}
                  className="mt-2 h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-800 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Inspect Letter</span>
                </button>
              </div>
            ) : (
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-500 text-xs">
                No letter attached.
              </div>
            )}
          </section>

          {/* Stage Status */}
          <section className="space-y-2">
            <div className="pb-1.5 border-b border-slate-200 font-bold text-[#0F294A] text-xs sm:text-sm">
              Stage History
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between gap-2 text-xs">
              <div>
                <span className="text-slate-500 block text-[11px]">Current Stage</span>
                <strong className="text-slate-950">{stageDef?.titleEn || stageDef?.titleBn || request.currentStageId}</strong>
              </div>
              <div className="text-right">
                <span className="text-slate-500 block text-[11px]">Reviewer</span>
                <strong className="text-slate-900">{stageDef?.responsibleRoleEn || stageDef?.responsibleRoleBn}</strong>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto h-10 px-5 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>

      {/* Full Size Lightbox */}
      {(imageZoomed || zoomedImageUrl) && (
        <div
          className="fixed inset-0 z-60 bg-slate-950/80 flex items-center justify-center p-4 backdrop-blur-[2px] cursor-pointer"
          onClick={() => {
            setImageZoomed(false);
            setZoomedImageUrl(null);
          }}
        >
          <div className="relative max-w-4xl w-full max-h-[90dvh] bg-white p-3.5 rounded-2xl shadow-lg border border-slate-200 overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-900">Full-Size Document</span>
              <div className="flex items-center gap-2">
                <a
                  href={zoomedImageUrl || request.handwrittenApplicationUrl || ''}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-8 px-3 rounded-lg bg-[#0F294A] text-white font-semibold text-xs inline-flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Tab</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setImageZoomed(false);
                    setZoomedImageUrl(null);
                  }}
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                  aria-label="Close lightbox"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <img
              src={zoomedImageUrl || request.handwrittenApplicationUrl || ''}
              alt="Full view"
              className="max-h-[75dvh] w-auto mx-auto object-contain rounded"
            />
          </div>
        </div>
      )}
    </div>
  );
};
