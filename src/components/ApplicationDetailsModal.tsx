import React, { useState } from 'react';
import { RefundRequest } from '../types';
import { getStageDetails, calculateReviewTimeline } from '../data/stages';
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
  const { daysPassed, daysRemaining, isExpired } = calculateReviewTimeline(request.submissionDate, 20);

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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 text-left">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-lg border border-zinc-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-zinc-950 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-zinc-800 text-emerald-400 border border-zinc-700 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono tabular-nums font-bold text-emerald-400">#{request.id}</span>
                <span className="text-zinc-500">·</span>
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
              <h2 className="text-sm sm:text-base font-bold text-white mt-0.5 truncate">
                Full Refund Application Details & Submitted Records
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-xs sm:text-sm">
          {/* 20-Day Notice */}
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-zinc-900 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 font-semibold text-xs sm:text-sm text-zinc-950">
                <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                <span>20-Business-Day Review Window Notice</span>
              </div>
              <span className={`font-mono tabular-nums font-semibold text-xs px-2.5 py-0.5 rounded-md border ${
                isExpired
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-white text-zinc-800 border-zinc-200'
              }`}>
                {isExpired ? '20 Days Elapsed' : `${daysPassed} Days Elapsed · ${daysRemaining} Days Left`}
              </span>
            </div>

            <p className="text-xs text-zinc-700 leading-relaxed">
              Your refund application is audited across multiple verification levels within a maximum of <strong>20 business days</strong>. Once all policy conditions and supporting proofs are verified, refund approval and disbursement will be processed.
            </p>

            <div className="pt-2 border-t border-amber-200/70 flex items-center justify-between gap-2 flex-wrap text-xs">
              <span className="text-zinc-600 font-medium">Contact Support for Urgent Queries</span>
              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${supportEmail}`}
                  className="h-8 inline-flex items-center gap-1.5 px-2.5 rounded-lg bg-white border border-zinc-200 text-zinc-800 font-semibold hover:bg-zinc-50 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Email</span>
                </a>
                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-8 inline-flex items-center gap-1.5 px-2.5 rounded-lg bg-[#0088cc] hover:bg-[#0077b3] text-white font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Telegram</span>
                </a>
              </div>
            </div>
          </div>

          {/* Section 1: Reason */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200">
              <span className="font-bold text-zinc-950 text-xs sm:text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-700" />
                <span>Refund Grounds & Detailed Explanation</span>
              </span>
              <span className="text-xs font-semibold text-emerald-800">
                {request.reasonCategory || 'Standard Refund'}
              </span>
            </div>

            <div className="p-3.5 bg-zinc-50 rounded-lg border border-zinc-200 text-zinc-800 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
              {request.reasonDetail || 'No detailed reason provided.'}
            </div>
          </section>

          {/* Section 2: Student Profile */}
          <section className="space-y-2.5">
            <div className="pb-2 border-b border-zinc-200">
              <span className="font-bold text-zinc-950 text-xs sm:text-sm flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-700" />
                <span>Student Profile & Platform Work History</span>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 border border-zinc-200 rounded-lg text-xs">
              <div className="p-3 sm:border-r sm:border-b border-zinc-200">
                <span className="text-zinc-500 block text-[11px]">Student Name</span>
                <strong className="text-zinc-950 font-semibold block truncate mt-0.5">{request.fullName || request.studentName}</strong>
              </div>
              <div className="p-3 sm:border-r sm:border-b border-zinc-200">
                <span className="text-zinc-500 block text-[11px]">Student ID</span>
                <strong className="font-mono tabular-nums text-zinc-950 font-bold block mt-0.5">{request.studentId}</strong>
              </div>
              <div className="p-3 sm:border-r sm:border-b border-zinc-200">
                <span className="text-zinc-500 block text-[11px]">WhatsApp</span>
                <strong className="font-mono tabular-nums text-zinc-950 font-semibold block truncate mt-0.5">{request.whatsapp}</strong>
              </div>
              <div className="p-3 sm:border-b border-zinc-200">
                <span className="text-zinc-500 block text-[11px]">Email</span>
                <strong className="text-zinc-900 font-medium block truncate mt-0.5">{request.email}</strong>
              </div>

              <div className="p-3 sm:border-r border-zinc-200">
                <span className="text-zinc-500 block text-[11px]">Joining Date</span>
                <span className="text-zinc-900 font-medium font-mono tabular-nums block mt-0.5">{request.joiningDate || '—'}</span>
              </div>
              <div className="p-3 sm:border-r border-zinc-200">
                <span className="text-zinc-500 block text-[11px]">Duration Worked</span>
                <span className="text-zinc-900 font-medium block mt-0.5">{request.durationWorked || '—'}</span>
              </div>
              <div className="p-3 sm:border-r border-zinc-200">
                <span className="text-zinc-500 block text-[11px]">Completed Tasks</span>
                <span className="text-zinc-900 font-medium block mt-0.5">{request.hasWorked === 'yes' ? 'Yes' : 'No'}</span>
              </div>
              <div className="p-3">
                <span className="text-zinc-500 block text-[11px]">Submission Date</span>
                <span className="text-zinc-900 font-medium font-mono tabular-nums block mt-0.5">{request.submissionDate}</span>
              </div>
            </div>
          </section>

          {/* Section 3: Team Officers */}
          <section className="space-y-2.5">
            <div className="pb-2 border-b border-zinc-200">
              <span className="font-bold text-zinc-950 text-xs sm:text-sm flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-700" />
                <span>Assigned Team Officers</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 border border-zinc-200 rounded-lg text-xs">
              <div className="p-3.5">
                <span className="text-[11px] font-medium text-zinc-500 block mb-0.5">
                  Team Leader (TL)
                </span>
                <div className="font-bold text-zinc-950 text-sm">
                  {request.teamLeaderName || 'Not specified'}
                </div>
                <div className="mt-1.5 text-zinc-600 flex items-center justify-between gap-2">
                  <span className="font-mono tabular-nums text-xs">{request.teamLeaderWhatsapp || 'No number'}</span>
                  {request.teamLeaderWhatsapp && (
                    <a
                      href={`https://wa.me/88${request.teamLeaderWhatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-[11px]"
                    >
                      <Phone className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="p-3.5">
                <span className="text-[11px] font-medium text-zinc-500 block mb-0.5">
                  Team Trainer
                </span>
                <div className="font-bold text-zinc-950 text-sm">
                  {request.teamTrainerName || 'Not specified'}
                </div>
                <div className="mt-1.5 text-zinc-600 flex items-center justify-between gap-2">
                  <span className="font-mono tabular-nums text-xs">{request.teamTrainerWhatsapp || 'No number'}</span>
                  {request.teamTrainerWhatsapp && (
                    <a
                      href={`https://wa.me/88${request.teamTrainerWhatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-[11px]"
                    >
                      <Phone className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: Admission Payment & Screenshot */}
          <section className="space-y-3">
            <div className="pb-2 border-b border-zinc-200">
              <span className="font-bold text-zinc-950 text-xs sm:text-sm flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-700" />
                <span>Admission Payment & Screenshot Proof</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 border border-zinc-200 rounded-lg text-xs">
              <div className="p-3">
                <span className="text-[11px] text-zinc-500 block font-medium">Fee Paid</span>
                <strong className="text-sm font-bold text-zinc-950 font-mono tabular-nums block mt-0.5">
                  BDT {(request.paidAmount || request.amount || 0).toLocaleString('en-US')}
                </strong>
              </div>

              <div className="p-3">
                <span className="text-[11px] text-zinc-500 block font-medium">Payment Method</span>
                <strong className="text-sm font-semibold text-zinc-950 block mt-0.5">
                  {methodLabels[request.paidMethod || 'bkash'] || request.paidMethod || 'bKash'}
                </strong>
              </div>

              <div className="p-3 bg-emerald-50/40">
                <span className="text-[11px] text-emerald-800 block font-medium">Transaction ID (TrxID)</span>
                <strong className="text-sm font-mono tabular-nums font-bold text-emerald-900 block mt-0.5 tracking-wide break-all">
                  {request.paymentTransactionId || request.transactionId || 'Not provided'}
                </strong>
              </div>
            </div>

            {request.paymentProofUrl ? (
              <div className="space-y-2">
                <span className="text-xs font-semibold text-zinc-700 block">Payment Screenshot</span>
                <div className="relative rounded-xl border border-zinc-200 overflow-hidden bg-zinc-50 group">
                  <img
                    src={request.paymentProofUrl}
                    alt="Payment Screenshot"
                    className="w-full max-h-64 object-contain mx-auto cursor-pointer"
                    onClick={() => setZoomedImageUrl(request.paymentProofUrl || null)}
                  />
                  <div className="absolute inset-0 bg-zinc-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2.5 transition-opacity">
                    <button
                      type="button"
                      onClick={() => setZoomedImageUrl(request.paymentProofUrl || null)}
                      className="h-8 px-3 rounded-lg bg-white text-zinc-900 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Zoom In</span>
                    </button>
                    <a
                      href={request.paymentProofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-3 rounded-lg bg-emerald-700 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open in New Tab</span>
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200 text-zinc-500 text-xs">
                No payment screenshot attached.
              </div>
            )}
          </section>

          {/* Section 5: Payout Details */}
          <section className="space-y-2.5">
            <div className="pb-2 border-b border-zinc-200">
              <span className="font-bold text-zinc-950 text-xs sm:text-sm flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-700" />
                <span>Payout Account Details</span>
              </span>
            </div>

            <div className="p-4 bg-zinc-50 rounded-lg border border-zinc-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs text-zinc-600 block">
                  Payout Method: <strong className="font-semibold text-zinc-950">{payoutMethodName}</strong>
                </span>
                <span className="text-xs text-zinc-600 block mt-0.5">
                  Account Number:{' '}
                  <strong className="font-mono tabular-nums font-bold text-zinc-950 text-sm">
                    {request.payoutAccount || request.paymentAccount}
                  </strong>
                  {request.payoutAccountType && (
                    <span className="ml-1 text-[11px] text-zinc-500 capitalize">({request.payoutAccountType})</span>
                  )}
                </span>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[11px] text-zinc-500 block font-medium">Requested Refund Amount</span>
                <span className="text-xl font-bold text-emerald-800 font-mono tabular-nums">
                  BDT {request.amount.toLocaleString('en-US')}
                </span>
              </div>
            </div>

            {request.bankDetails && (
              <div className="p-3.5 bg-white rounded-lg border border-zinc-200 text-xs space-y-1 text-zinc-700">
                <span className="font-semibold text-zinc-950 block mb-1">Bank Transfer Details</span>
                <div>Account Holder: <strong>{request.bankDetails.accountHolderName}</strong></div>
                <div>Bank: <strong>{request.bankDetails.bankName}</strong> (Branch: {request.bankDetails.branchName})</div>
                <div>Routing Number: <strong className="font-mono tabular-nums">{request.bankDetails.routingNumber}</strong></div>
              </div>
            )}
          </section>

          {/* Section 6: Handwritten Application */}
          <section className="space-y-2.5">
            <div className="pb-2 border-b border-zinc-200">
              <span className="font-bold text-zinc-950 text-xs sm:text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-700" />
                <span>Attached Handwritten Application Letter</span>
              </span>
            </div>

            {request.handwrittenApplicationUrl ? (
              <div className="space-y-1.5">
                <div className="relative rounded-xl border border-zinc-200 overflow-hidden bg-zinc-50 group">
                  <img
                    src={request.handwrittenApplicationUrl}
                    alt="Handwritten Application"
                    className="w-full max-h-72 object-contain mx-auto cursor-pointer"
                    onClick={() => setImageZoomed(true)}
                  />
                  <div className="absolute inset-0 bg-zinc-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2.5 transition-opacity">
                    <button
                      type="button"
                      onClick={() => setImageZoomed(true)}
                      className="h-8 px-3 rounded-lg bg-white text-zinc-900 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Zoom In</span>
                    </button>
                    <a
                      href={request.handwrittenApplicationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-3 rounded-lg bg-emerald-700 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open in New Tab</span>
                    </a>
                  </div>
                </div>
                <span className="text-[11px] text-zinc-500 block text-center">
                  Click the image to inspect the full handwritten application
                </span>
              </div>
            ) : (
              <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200 text-zinc-500 text-xs">
                No handwritten application letter attached.
              </div>
            )}

            {request.handwrittenApplicationNote && (
              <div className="p-3.5 bg-zinc-50 rounded-lg border border-zinc-200 text-xs text-zinc-800">
                <span className="font-semibold text-zinc-950 block mb-1">Application Summary Note</span>
                <p className="whitespace-pre-wrap">{request.handwrittenApplicationNote}</p>
              </div>
            )}
          </section>

          {/* Section 7: Stage History */}
          <section className="space-y-2.5">
            <div className="pb-2 border-b border-zinc-200">
              <span className="font-bold text-zinc-950 text-xs sm:text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-700" />
                <span>Current Review Stage & Logs</span>
              </span>
            </div>

            <div className="p-3.5 bg-zinc-50 rounded-lg border border-zinc-200 flex items-center justify-between gap-2 text-xs">
              <div>
                <span className="text-zinc-500 block text-[11px]">Current Stage</span>
                <strong className="text-zinc-950 font-semibold">{stageDef?.titleEn || stageDef?.titleBn || request.currentStageId}</strong>
              </div>
              <div className="text-right">
                <span className="text-zinc-500 block text-[11px]">Responsible Team</span>
                <strong className="text-zinc-900 font-semibold">{stageDef?.responsibleRoleEn || stageDef?.responsibleRoleBn}</strong>
              </div>
            </div>

            {request.stageLogs && request.stageLogs.length > 0 && (
              <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-lg text-xs">
                {request.stageLogs.map((log, idx) => (
                  <div key={idx} className="p-3 space-y-0.5">
                    <div className="flex items-center justify-between text-zinc-700">
                      <strong className="text-zinc-950 font-semibold">{log.reviewedBy || log.reviewerRoleBn}</strong>
                      <span className="text-zinc-500 font-mono tabular-nums text-[11px]">{log.timestamp}</span>
                    </div>
                    {log.notes && <p className="text-zinc-600">{log.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-zinc-50 border-t border-zinc-200 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>

      {/* Full Size Image Lightbox */}
      {(imageZoomed || zoomedImageUrl) && (
        <div
          className="fixed inset-0 z-60 bg-zinc-950/80 flex items-center justify-center p-4 backdrop-blur-[2px] cursor-pointer"
          onClick={() => {
            setImageZoomed(false);
            setZoomedImageUrl(null);
          }}
        >
          <div className="relative max-w-4xl max-h-[90vh] bg-white p-3.5 rounded-2xl shadow-lg border border-zinc-200 overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-200">
              <span className="text-xs font-bold text-zinc-900">Full-Size Image View</span>
              <button
                type="button"
                onClick={() => {
                  setImageZoomed(false);
                  setZoomedImageUrl(null);
                }}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
                aria-label="Close lightbox"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={zoomedImageUrl || request.handwrittenApplicationUrl || ''}
              alt="Full view"
              className="max-h-[80vh] w-auto mx-auto object-contain rounded"
            />
          </div>
        </div>
      )}
    </div>
  );
};
