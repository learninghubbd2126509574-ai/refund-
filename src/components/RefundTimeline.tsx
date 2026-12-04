import React, { useState } from 'react';
import { RefundRequest } from '../types';
import { REFUND_STAGES, getStageIndex, calculateReviewTimeline } from '../data/stages';
import { ApplicationDetailsModal } from './ApplicationDetailsModal';
import {
  Check,
  Clock,
  X,
  ArrowLeft,
  XCircle,
  Printer,
  FileText,
  UserCheck,
  Eye,
  Mail,
  Send,
  ShieldCheck,
  Receipt
} from 'lucide-react';
import { formatTrackingDate } from '../utils/formatDate';

interface RefundTimelineProps {
  request: RefundRequest;
  onBack?: () => void;
  onOpenRejectionModal?: () => void;
  supportEmail?: string;
  telegramUrl?: string;
  isStudentView?: boolean;
}

export const RefundTimeline: React.FC<RefundTimelineProps> = ({
  request,
  onBack,
  onOpenRejectionModal,
  supportEmail = 'unityearning13@gmail.com',
  telegramUrl = 'https://t.me/unityearning12',
  isStudentView = false,
}) => {
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const currentIndex = getStageIndex(request.currentStageId);
  const isRejected = request.status === 'rejected';
  const isCompleted = request.status === 'completed';
  const progressPercent = Math.round(((currentIndex + 1) / REFUND_STAGES.length) * 100);

  const currentStageObj = REFUND_STAGES[currentIndex] || REFUND_STAGES[0];
  const nextStageObj = REFUND_STAGES[currentIndex + 1] || null;

  const { daysPassed, daysRemaining } = calculateReviewTimeline(request.submissionDate, 20);

  const methodLabels: Record<string, string> = {
    bkash: 'bKash (Personal)',
    nagad: 'Nagad (Personal)',
    rocket: 'Rocket (Personal)',
    upay: 'Upay',
    mcash: 'mCash',
    binance: 'Binance (USDT)',
    bank: 'Bank Transfer'
  };

  const studentDisplayName = request.fullName || request.studentName || 'Student';

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-5 sm:py-7 text-left space-y-4 text-zinc-900">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between gap-2 pb-1">
        {onBack && !isStudentView && (
          <button
            id="timeline-back-btn"
            type="button"
            onClick={onBack}
            className="h-9 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:text-zinc-950 bg-white px-3 rounded-lg border border-zinc-300 hover:bg-zinc-50 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>
        )}

        {isStudentView && (
          <div className="text-xs sm:text-sm font-semibold text-zinc-900 flex items-center gap-2 min-w-0">
            <UserCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="truncate">Welcome, {studentDisplayName}</span>
          </div>
        )}

        <div className="flex items-center gap-2 ml-auto">
          {!isStudentView && (
            <button
              id="timeline-view-details-btn"
              type="button"
              onClick={() => setIsDetailsModalOpen(true)}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer"
              title="View submitted application details"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View Details</span>
            </button>
          )}

          {!isStudentView && (
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex h-9 items-center gap-1 px-3 rounded-lg border border-zinc-300 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          )}

          <span className="text-xs font-mono tabular-nums font-bold text-zinc-800 bg-white px-2.5 py-1.5 rounded-lg border border-zinc-200 shrink-0">
            #{request.id}
          </span>
        </div>
      </div>

      {/* 20-Day Notice or Rejection Notice */}
      {isRejected ? (
        <div className="p-4 sm:p-5 rounded-xl bg-rose-50/70 border border-rose-200 space-y-3 text-left">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <XCircle className="w-5 h-5 text-rose-700 shrink-0" />
              <div className="min-w-0">
                <span className="font-bold text-xs sm:text-sm text-rose-950 block">
                  Refund Application Cancelled & Policy Void Notice
                </span>
                <span className="text-[11px] text-rose-800 block">
                  Cancelled at 20-business-day mark due to lack of verified valid grounds
                </span>
              </div>
            </div>

            <span className="font-mono font-semibold text-[11px] px-2.5 py-1 rounded-md bg-rose-700 text-white">
              Officially Declined
            </span>
          </div>

          <div className="p-3 bg-white rounded-lg border border-rose-200 text-zinc-800 text-xs sm:text-sm leading-relaxed space-y-1">
            <p className="font-semibold text-rose-900">
              Official Audit Clearance Notice
            </p>
            <p className="text-zinc-700 text-xs leading-relaxed">
              {request.rejectionReason ||
                'Following institutional compliance and policy committee audit, your refund request has been declined. No verified qualifying grounds were established under standard refund terms.'}
            </p>
          </div>

          <div className="pt-2.5 border-t border-rose-200 flex items-center justify-between gap-2 flex-wrap text-xs">
            <span className="text-[11px] text-rose-900 font-medium">
              Contact Official Support
            </span>
            <div className="flex items-center gap-1.5">
              <a
                href={`mailto:${supportEmail}`}
                className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-white border border-rose-200 text-zinc-900 text-[11px] font-semibold hover:bg-zinc-50 transition-colors"
              >
                <Mail className="w-3 h-3 text-rose-600" />
                <span>Email Support</span>
              </a>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-[#0088cc] hover:bg-[#0077b3] text-white text-[11px] font-semibold transition-colors"
              >
                <Send className="w-3 h-3" />
                <span>Telegram</span>
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5 rounded-xl bg-white border border-zinc-200 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <div className="min-w-0">
                <span className="font-bold text-xs sm:text-sm text-zinc-950 block truncate">
                  Official 20-Business-Day Processing Notice
                </span>
                <span className="text-[11px] text-zinc-500 block">
                  Multi-tier institutional audit & financial clearance protocol
                </span>
              </div>
            </div>

            <span className="font-mono tabular-nums font-semibold text-xs px-2.5 py-1 rounded-md bg-zinc-50 text-zinc-800 border border-zinc-200">
              {`${daysPassed} Days Elapsed · ${daysRemaining} Days Left`}
            </span>
          </div>

          <p className="text-xs text-zinc-600 leading-relaxed">
            Your refund request is processed under our standard <strong>20-business-day</strong> departmental verification pipeline. Once all administrative requirements and audits are cleared, disbursement is issued directly to your designated account.
          </p>

          <div className="pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-2 flex-wrap text-xs">
            <span className="text-[11px] text-zinc-500 font-medium">
              Official Support Channels
            </span>
            <div className="flex items-center gap-1.5">
              <a
                href={`mailto:${supportEmail}`}
                className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-white border border-zinc-200 text-zinc-800 text-[11px] font-semibold hover:bg-zinc-50 transition-colors"
              >
                <Mail className="w-3 h-3 text-zinc-500" />
                <span>Email Support</span>
              </a>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-[#0088cc] hover:bg-[#0077b3] text-white text-[11px] font-semibold transition-colors"
              >
                <Send className="w-3 h-3" />
                <span>Telegram</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Overview Card */}
      <div className="bg-white rounded-xl border border-zinc-200 p-4 sm:p-5 text-left space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className={`font-semibold ${
            isRejected
              ? 'text-rose-700'
              : isCompleted
              ? 'text-emerald-700'
              : 'text-amber-700'
          }`}>
            {isRejected
              ? 'Status: Declined'
              : isCompleted
              ? 'Status: Disbursed'
              : 'Status: In Progress'}
          </span>

          <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-mono tabular-nums">
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
            <span>{formatTrackingDate(request.lastUpdatedDate || request.submissionDate, 0)}</span>
          </div>
        </div>

        <div>
          <h1 className="text-base sm:text-lg font-bold text-zinc-950 leading-snug">
            Official Refund Tracker
          </h1>
          <p className="text-xs text-zinc-600 mt-0.5 tabular-nums">
            Student: <strong className="text-zinc-900 font-semibold">{studentDisplayName}</strong> ({request.studentId}) · Amount:{' '}
            <strong className="text-emerald-800 font-mono">
              BDT {request.amount.toLocaleString('en-US')}
            </strong>
          </p>
        </div>

        {/* Progress Bar */}
        <div className="pt-1">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <div>
              <span className="text-xs font-bold font-mono tabular-nums text-zinc-900">Step 1</span>
              <span className="text-[11px] text-zinc-500 block">Application Filed</span>
            </div>

            <span className="text-xs font-mono tabular-nums font-bold text-zinc-900">
              {progressPercent}% Complete
            </span>

            <div className="text-right">
              <span className="text-xs font-bold font-mono tabular-nums text-zinc-900">Step 9</span>
              <span className="text-[11px] text-zinc-500 block">Disbursed</span>
            </div>
          </div>

          <div className="relative w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                isRejected ? 'bg-rose-600' : 'bg-emerald-700'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Hairline Stage Readout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 border border-zinc-200 rounded-lg text-xs">
          <div className="p-3">
            <span className="text-[11px] text-zinc-500 font-medium block mb-0.5 tabular-nums">
              {`Current Stage (${currentIndex + 1}/9)`}
            </span>
            <div className="font-bold text-zinc-950 truncate text-xs sm:text-sm">
              {currentStageObj.titleEn || currentStageObj.titleBn}
            </div>
            <span className="text-[11px] text-emerald-700 font-medium block mt-0.5">
              {isRejected
                ? 'Declined upon Review'
                : isCompleted
                ? 'Disbursement Finalized'
                : 'Verification Underway'}
            </span>
          </div>

          <div className="p-3">
            <span className="text-[11px] text-zinc-500 font-medium block mb-0.5">
              Upcoming Milestone
            </span>
            <div className="font-bold text-zinc-950 truncate text-xs sm:text-sm">
              {nextStageObj ? (nextStageObj.titleEn || nextStageObj.titleBn) : 'Disbursement Complete'}
            </div>
            <span className="text-[11px] text-zinc-500 font-medium block mt-0.5 tabular-nums">
              {nextStageObj ? `Step ${nextStageObj.stepNumber} of 9` : 'Final Step Reached'}
            </span>
          </div>
        </div>

        {/* Assigned Team Leader & Trainer Row */}
        {(request.teamLeaderName || request.teamTrainerName) && (
          <div className="pt-3 border-t border-zinc-200 text-xs flex flex-wrap items-center gap-x-5 gap-y-1.5 text-zinc-700">
            <div>
              <span className="text-zinc-500">Team Leader: </span>
              <strong className="text-zinc-950 font-semibold">{request.teamLeaderName || '—'}</strong>
              {request.teamLeaderWhatsapp && (
                <span className="font-mono tabular-nums text-[11px] text-zinc-500 ml-1">({request.teamLeaderWhatsapp})</span>
              )}
            </div>
            <div>
              <span className="text-zinc-500">Trainer: </span>
              <strong className="text-zinc-950 font-semibold">{request.teamTrainerName || '—'}</strong>
              {request.teamTrainerWhatsapp && (
                <span className="font-mono tabular-nums text-[11px] text-zinc-500 ml-1">({request.teamTrainerWhatsapp})</span>
              )}
            </div>
          </div>
        )}

        {isRejected && onOpenRejectionModal && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-rose-900">
              <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
              <span>Application declined. Click to review remarks.</span>
            </div>
            <button
              type="button"
              onClick={onOpenRejectionModal}
              className="h-8 px-3 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
            >
              View Reason
            </button>
          </div>
        )}
      </div>

      {/* 9-Stop Timeline */}
      <div className="bg-white rounded-xl border border-zinc-200 p-4 sm:p-5 text-left">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-zinc-200">
          <h2 className="text-xs sm:text-sm font-bold text-zinc-950">
            Refund Roadmap · 9 Milestones
          </h2>
          <div className="flex items-center gap-3 text-[11px] font-medium text-zinc-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-700" />
              Verified
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-600" />
              In Review
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-zinc-300" />
              Queued
            </span>
          </div>
        </div>

        <div className="space-y-0 relative">
          {REFUND_STAGES.map((stage, idx) => {
            const isCompletedStage = !isRejected && idx < currentIndex;
            const isCurrentActive = !isRejected && idx === currentIndex;
            const isRejectedAtThisStage = isRejected && idx === currentIndex;
            const isPassedBeforeRejection = isRejected && idx < currentIndex;
            const isLast = idx === REFUND_STAGES.length - 1;

            const stageLog = request.stageLogs?.find((l) => l.stageId === stage.id);
            const timeFormatted = stageLog?.timestamp
              ? formatTrackingDate(stageLog.timestamp)
              : isCompletedStage || isPassedBeforeRejection
              ? formatTrackingDate(request.submissionDate, (currentIndex - idx) * 90)
              : isCurrentActive
              ? formatTrackingDate(request.lastUpdatedDate || request.submissionDate, 0)
              : '—';

            return (
              <div key={stage.id} className="relative flex items-start gap-3 pb-4 last:pb-1">
                {/* Timestamp */}
                <div className="w-16 pt-0.5 text-right shrink-0">
                  <div className={`text-[11px] font-mono tabular-nums font-semibold leading-tight ${
                    isCurrentActive
                      ? 'text-amber-800'
                      : isRejectedAtThisStage
                      ? 'text-rose-700'
                      : isCompletedStage || isPassedBeforeRejection
                      ? 'text-zinc-900'
                      : 'text-zinc-300'
                  }`}>
                    {timeFormatted !== '—' ? timeFormatted.split(',')[0] : '—'}
                  </div>
                  {timeFormatted !== '—' && (
                    <div className="text-[10px] font-medium text-zinc-400 leading-tight mt-0.5">
                      {isCurrentActive ? 'Active' : isRejectedAtThisStage ? 'Declined' : 'Passed'}
                    </div>
                  )}
                </div>

                {/* Node & Rail */}
                <div className="flex flex-col items-center shrink-0 pt-0.5">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                    isRejectedAtThisStage
                      ? 'bg-rose-700 text-white'
                      : isCompletedStage || isPassedBeforeRejection
                      ? 'bg-emerald-700 text-white'
                      : isCurrentActive
                      ? 'bg-amber-600 text-white ring-2 ring-amber-200'
                      : 'bg-white border-2 border-zinc-300'
                  }`}>
                    {isCompletedStage || isPassedBeforeRejection ? (
                      <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                    ) : isRejectedAtThisStage ? (
                      <X className="w-2.5 h-2.5 text-white stroke-[3]" />
                    ) : null}
                  </div>

                  {!isLast && (
                    <div className={`w-px h-9 my-1 ${
                      isCompletedStage || isPassedBeforeRejection
                        ? 'bg-emerald-600'
                        : isRejectedAtThisStage
                        ? 'bg-rose-400'
                        : 'bg-zinc-200'
                    }`} />
                  )}
                </div>

                {/* Stage Details */}
                <div className="flex-1 min-w-0 flex items-start justify-between gap-2">
                  <div className="min-w-0 pr-1">
                    <span className={`text-xs sm:text-sm font-semibold block truncate ${
                      isCurrentActive
                        ? 'text-zinc-950 font-bold'
                        : isRejectedAtThisStage
                        ? 'text-rose-900 font-bold'
                        : isCompletedStage || isPassedBeforeRejection
                        ? 'text-zinc-900'
                        : 'text-zinc-400'
                    }`}>
                      {stage.titleEn || stage.titleBn}
                    </span>

                    <div className="text-[11px] text-zinc-500 mt-0.5 leading-tight">
                      {`${stage.responsibleRoleEn || stage.responsibleRoleBn} · ${stage.estimatedTimeEn || stage.estimatedTimeBn}`}
                    </div>

                    <div className="text-[11px] text-zinc-400 mt-0.5 hidden sm:block truncate">
                      {stage.descriptionEn || stage.descriptionBn}
                    </div>
                  </div>

                  <div className="shrink-0 pt-0.5">
                    {isRejectedAtThisStage ? (
                      <span className="text-[11px] font-semibold text-rose-700">
                        Declined
                      </span>
                    ) : isCompletedStage || isPassedBeforeRejection ? (
                      <span className="text-[11px] font-semibold text-emerald-700">
                        Verified
                      </span>
                    ) : isCurrentActive ? (
                      <span className="text-[11px] font-semibold text-amber-700">
                        In Review
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-zinc-400">
                        Queued
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Settlement Summary */}
      <div className="bg-white rounded-xl border border-zinc-200 p-4 sm:p-5 text-left space-y-3">
        <h3 className="text-xs sm:text-sm font-bold text-zinc-950 flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-emerald-700" />
          <span>Disbursement & Settlement Summary</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 border border-zinc-200 rounded-lg text-xs">
          <div className="p-3">
            <span className="text-[11px] text-zinc-500 block font-medium">Category</span>
            <span className="font-semibold text-zinc-900 truncate block mt-0.5">
              {request.reasonCategory || 'Standard Refund'}
            </span>
          </div>

          <div className="p-3">
            <span className="text-[11px] text-zinc-500 block font-medium">Refund Amount</span>
            <span className="font-bold text-emerald-800 font-mono tabular-nums block mt-0.5 text-sm">
              BDT {request.amount.toLocaleString('en-US')}
            </span>
          </div>

          <div className="p-3">
            <span className="text-[11px] text-zinc-500 block font-medium">Payout Method</span>
            <span className="font-semibold text-zinc-900 truncate block mt-0.5">
              {methodLabels[request.payoutMethod || request.paymentMethod || 'bkash'] || 'bKash'}
            </span>
          </div>

          <div className="p-3">
            <span className="text-[11px] text-zinc-500 block font-medium">Account Number</span>
            <span className="font-mono tabular-nums font-bold text-zinc-900 truncate block mt-0.5">
              {request.payoutAccount || request.paymentAccount}
            </span>
          </div>
        </div>

        {(request.paymentTransactionId || request.transactionId || request.paymentProofUrl) && (
          <div className="pt-2 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-zinc-700">
              <span className="inline-flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-zinc-400" />
                <span>Paid Via:</span>
                <strong className="uppercase font-semibold text-zinc-950">
                  {request.paidMethod || 'bKash'}
                </strong>
              </span>
              {(request.paymentTransactionId || request.transactionId) && (
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <span className="font-sans text-zinc-500">TrxID:</span>
                  <strong className="font-bold text-emerald-800 tracking-wide">
                    {request.paymentTransactionId || request.transactionId}
                  </strong>
                </span>
              )}
            </div>

            {isStudentView && (
              <button
                type="button"
                onClick={() => setIsDetailsModalOpen(true)}
                className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg bg-zinc-50 hover:bg-zinc-100 text-zinc-800 border border-zinc-200 font-semibold text-xs transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-emerald-700" />
                <span>View Proof & Details</span>
              </button>
            )}
          </div>
        )}

        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
          <span>Beneficiary: <strong className="text-zinc-800">{studentDisplayName}</strong></span>
          <span className="font-mono tabular-nums">Reference: #{request.id}</span>
        </div>
      </div>

      {/* Submitted Application Full Details Modal */}
      <ApplicationDetailsModal
        isOpen={isDetailsModalOpen}
        request={request}
        onClose={() => setIsDetailsModalOpen(false)}
        supportEmail={supportEmail}
        telegramUrl={telegramUrl}
      />
    </div>
  );
};
