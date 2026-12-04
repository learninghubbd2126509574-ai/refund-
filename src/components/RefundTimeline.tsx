import React, { useState } from 'react';
import { RefundRequest } from '../types';
import {
  REFUND_STAGES,
  MAX_REVIEW_DAYS,
  getStageIndex,
  calculateReviewTimeline,
  evaluateAutoStageProgression,
} from '../data/stages';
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
  Receipt,
  Copy,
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
  const [copiedToken, setCopiedToken] = useState(false);

  const effectiveRequest = evaluateAutoStageProgression(request) || request;
  const currentIndex = getStageIndex(effectiveRequest.currentStageId);
  const isRejected = effectiveRequest.status === 'rejected';
  const isCompleted = effectiveRequest.status === 'completed';
  const progressPercent = Math.round(((currentIndex + 1) / REFUND_STAGES.length) * 100);

  const currentStageObj = REFUND_STAGES[currentIndex] || REFUND_STAGES[0];
  const nextStageObj = REFUND_STAGES[currentIndex + 1] || null;

  const { daysPassed, daysRemaining } = calculateReviewTimeline(
    effectiveRequest.submissionDate,
    MAX_REVIEW_DAYS
  );

  const methodLabels: Record<string, string> = {
    bkash: 'bKash',
    nagad: 'Nagad',
    rocket: 'Rocket',
    upay: 'Upay',
    mcash: 'mCash',
    binance: 'Binance (USDT)',
    bank: 'Bank Transfer',
  };

  const studentDisplayName = effectiveRequest.fullName || effectiveRequest.studentName || 'Student';

  const handleCopyToken = () => {
    navigator.clipboard.writeText(effectiveRequest.id);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5 sm:py-8 text-left space-y-4 text-slate-900">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {onBack && !isStudentView && (
          <button
            id="timeline-back-btn"
            type="button"
            onClick={onBack}
            className="h-10 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#0F294A] bg-white px-3.5 rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        )}

        {isStudentView && (
          <div className="text-xs sm:text-sm font-semibold text-[#0F294A] flex items-center gap-2 min-w-0">
            <UserCheck className="w-4 h-4 text-[#0F294A] shrink-0" />
            <span className="truncate">{studentDisplayName}</span>
          </div>
        )}

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={() => setIsDetailsModalOpen(true)}
            className="h-9 sm:h-10 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#0F294A]" />
            <span>Application File</span>
          </button>

          {!isStudentView && (
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex h-10 items-center gap-1 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          )}
        </div>
      </div>

      {/* Review Window or Decline Notice */}
      {isRejected ? (
        <div className="p-4 sm:p-5 rounded-xl bg-rose-50/80 border border-rose-200 space-y-3 text-left">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 min-w-0">
              <XCircle className="w-5 h-5 text-rose-700 shrink-0" />
              <div>
                <span className="font-bold text-sm sm:text-base text-rose-950 block">
                  Application Declined
                </span>
                <span className="text-[11px] text-rose-800">
                  {effectiveRequest.rejectedBy || 'Policy & Community Committee'} · {formatTrackingDate(effectiveRequest.rejectedDate || effectiveRequest.lastUpdatedDate).split(',')[0]}
                </span>
              </div>
            </div>
            <span className="font-mono font-semibold text-xs px-2.5 py-1 rounded-md bg-rose-700 text-white">
              Closed
            </span>
          </div>

          <p className="p-3 bg-white rounded-lg border border-rose-200 text-slate-700 text-xs sm:text-sm leading-relaxed">
            {effectiveRequest.rejectionReason ||
              'Following institutional audit by the Policy & Community Committee, your refund request has been declined due to unmet qualifying policy terms.'}
          </p>

          <div className="flex items-center justify-end gap-2 text-xs">
            <a
              href={`mailto:${supportEmail}`}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white border border-rose-200 text-slate-900 font-semibold hover:bg-slate-50 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-rose-600" />
              <span>Email</span>
            </a>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Telegram</span>
            </a>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#0F294A]" />
            </div>
            <div className="min-w-0 text-xs">
              <span className="font-bold text-[#0F294A] block">
                {MAX_REVIEW_DAYS}-Day Verification Cycle · {daysPassed}/{MAX_REVIEW_DAYS} Elapsed
              </span>
              <span className="text-slate-500">
                {daysRemaining} days remaining in official review window
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`mailto:${supportEmail}`}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-100 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              <span>Email</span>
            </a>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white text-xs font-semibold transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Telegram</span>
            </a>
          </div>
        </div>
      )}

      {/* Overview Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 text-left space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="font-mono tabular-nums font-bold text-xs sm:text-sm text-[#0F294A] bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
              #{effectiveRequest.id}
            </span>
            <button
              type="button"
              onClick={handleCopyToken}
              className="h-7 px-2 rounded-md border border-slate-200 hover:bg-slate-50 text-[11px] font-medium text-slate-600 inline-flex items-center gap-1 cursor-pointer"
              title="Copy Tracking ID"
            >
              {copiedToken ? <Check className="w-3 h-3 text-emerald-700" /> : <Copy className="w-3 h-3" />}
              <span>{copiedToken ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span
              className={`px-2.5 py-1 rounded-md font-semibold border ${
                isRejected
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : isCompleted
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {isRejected ? 'Declined' : isCompleted ? 'Disbursed' : 'In Progress'}
            </span>
            <span className="text-slate-500 font-mono tabular-nums hidden sm:inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {formatTrackingDate(effectiveRequest.submissionDate).split(',')[0]}
            </span>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-[#0F294A] tracking-tight">
              Application Status Tracker
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 tabular-nums">
              {studentDisplayName} · Student ID {effectiveRequest.studentId}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-[11px] text-slate-500 block">Requested Refund</span>
            <strong className="text-lg font-bold text-[#0F294A] font-mono tabular-nums">
              BDT {effectiveRequest.amount.toLocaleString('en-US')}
            </strong>
          </div>
        </div>

        {/* Linear Progress */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="font-semibold text-slate-600">
              Stage {currentIndex + 1} of {REFUND_STAGES.length}
            </span>
            <span className="font-bold text-[#0F294A]">{progressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                isRejected ? 'bg-rose-600' : isCompleted ? 'bg-emerald-700' : 'bg-[#0F294A]'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Current & Next Stage Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 rounded-xl overflow-hidden text-xs">
          <div className="p-3.5 bg-slate-50/50">
            <span className="text-[11px] text-slate-500 block mb-0.5">Current Department</span>
            <div className="font-bold text-[#0F294A] text-sm">
              {currentStageObj.titleEn}
            </div>
            <span className="text-xs text-slate-600 block mt-0.5">
              {currentStageObj.responsibleRoleEn}
            </span>
          </div>

          <div className="p-3.5">
            <span className="text-[11px] text-slate-500 block mb-0.5">
              {isRejected ? 'Decision Status' : 'Next Milestone'}
            </span>
            <div className="font-bold text-slate-900 text-sm">
              {isRejected
                ? 'File Closed at Compliance Audit'
                : nextStageObj
                ? nextStageObj.titleEn
                : 'Settlement Completed'}
            </div>
            <span className="text-xs text-slate-500 block mt-0.5 tabular-nums">
              {isRejected
                ? effectiveRequest.rejectedBy || 'Policy & Community Committee'
                : nextStageObj
                ? nextStageObj.responsibleRoleEn
                : 'Final Stage'}
            </span>
          </div>
        </div>

        {isRejected && onOpenRejectionModal && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center justify-between gap-2">
            <span className="text-xs text-rose-900 font-medium">Review official decline remarks</span>
            <button
              type="button"
              onClick={onOpenRejectionModal}
              className="h-9 px-3 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
            >
              View Remarks
            </button>
          </div>
        )}
      </div>

      {/* Institutional Verification Pipeline (Clean Stepper — No "Day 1/2/3" Clutter) */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 text-left">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-5 border-b border-slate-200">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0F294A]">
              Verification Pipeline
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
              Automated multi-tier departmental compliance sequence
            </p>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-700" />
              Passed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#0F294A]" />
              Active
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-300" />
              Pending
            </span>
          </div>
        </div>

        <div className="space-y-0">
          {REFUND_STAGES.map((stage, idx) => {
            const isCompletedStage = !isRejected && idx < currentIndex;
            const isCurrentActive = !isRejected && idx === currentIndex;
            const isRejectedAtThisStage = isRejected && idx === currentIndex;
            const isPassedBeforeRejection = isRejected && idx < currentIndex;
            const isPassed = isCompletedStage || isPassedBeforeRejection;
            const isLast = idx === REFUND_STAGES.length - 1;

            const stageLog = effectiveRequest.stageLogs?.find((l) => l.stageId === stage.id);
            const rawStageDate =
              stageLog?.timestamp ||
              (isPassed || isCurrentActive || isRejectedAtThisStage
                ? effectiveRequest.lastUpdatedDate || effectiveRequest.submissionDate
                : '');
            const displayDate = rawStageDate
              ? formatTrackingDate(rawStageDate).split(',')[0]
              : '';

            return (
              <div key={stage.id} className="relative flex items-stretch gap-3 sm:gap-4">
                {/* Left Vertical Stepper Rail */}
                <div className="flex flex-col items-center shrink-0 w-7">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-mono font-bold transition-colors shrink-0 z-10 ${
                      isRejectedAtThisStage
                        ? 'bg-rose-700 text-white ring-4 ring-rose-100'
                        : isPassed
                        ? 'bg-emerald-700 text-white'
                        : isCurrentActive
                        ? 'bg-[#0F294A] text-white ring-4 ring-[#0F294A]/15'
                        : 'bg-white border-2 border-slate-300 text-slate-400'
                    }`}
                  >
                    {isPassed ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : isRejectedAtThisStage ? (
                      <X className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      stage.stepNumber
                    )}
                  </div>

                  {!isLast && (
                    <div
                      className={`w-[2px] flex-1 my-1 min-h-[18px] ${
                        isPassed
                          ? 'bg-emerald-600'
                          : isRejectedAtThisStage
                          ? 'bg-rose-300'
                          : isCurrentActive
                          ? 'bg-[#0F294A]/30'
                          : 'bg-slate-200'
                      }`}
                    />
                  )}
                </div>

                {/* Right Content Block */}
                <div className={`flex-1 min-w-0 ${isLast ? 'pb-1' : 'pb-4'}`}>
                  <div
                    className={`rounded-xl px-3.5 py-2.5 transition-colors ${
                      isRejectedAtThisStage
                        ? 'bg-rose-50/70 border border-rose-200'
                        : isCurrentActive
                        ? 'bg-slate-50 border border-slate-200'
                        : 'border border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3
                          className={`text-xs sm:text-sm leading-snug ${
                            isRejectedAtThisStage
                              ? 'font-bold text-rose-950'
                              : isCurrentActive
                              ? 'font-bold text-[#0F294A]'
                              : isPassed
                              ? 'font-semibold text-slate-900'
                              : 'font-medium text-slate-400'
                          }`}
                        >
                          {stage.titleEn}
                        </h3>

                        <p
                          className={`text-[11px] sm:text-xs mt-0.5 leading-snug ${
                            isPassed || isCurrentActive || isRejectedAtThisStage
                              ? 'text-slate-600'
                              : 'text-slate-400'
                          }`}
                        >
                          {stage.responsibleRoleEn}
                        </p>
                      </div>

                      <div className="text-right shrink-0 flex flex-col items-end gap-0.5">
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                            isRejectedAtThisStage
                              ? 'bg-rose-100 text-rose-800'
                              : isPassed
                              ? 'bg-emerald-50 text-emerald-700'
                              : isCurrentActive
                              ? 'bg-[#0F294A]/10 text-[#0F294A]'
                              : 'text-slate-400'
                          }`}
                        >
                          {isRejectedAtThisStage
                            ? 'Declined'
                            : isPassed
                            ? 'Passed'
                            : isCurrentActive
                            ? 'In Review'
                            : 'Pending'}
                        </span>

                        {displayDate && (
                          <span className="text-[10px] font-mono tabular-nums text-slate-500">
                            {displayDate}
                          </span>
                        )}
                      </div>
                    </div>

                    {(isCurrentActive || isRejectedAtThisStage) && (
                      <p
                        className={`text-[11px] mt-2 pt-2 border-t leading-relaxed ${
                          isRejectedAtThisStage
                            ? 'border-rose-200/80 text-rose-800'
                            : 'border-slate-200/80 text-slate-600'
                        }`}
                      >
                        {isRejectedAtThisStage
                          ? stageLog?.notes ||
                            'Compliance evaluation closed under institutional refund policy terms.'
                          : stageLog?.notes || stage.descriptionEn}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Settlement Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 text-left space-y-3">
        <h3 className="text-xs sm:text-sm font-bold text-[#0F294A] flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-[#0F294A]" />
          <span>Settlement Summary</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 rounded-lg text-xs">
          <div className="p-3">
            <span className="text-[11px] text-slate-500 block">Category</span>
            <span className="font-semibold text-slate-900 truncate block mt-0.5">
              {effectiveRequest.reasonCategory || 'Standard Refund'}
            </span>
          </div>

          <div className="p-3">
            <span className="text-[11px] text-slate-500 block">Amount</span>
            <span className="font-bold text-[#0F294A] font-mono tabular-nums block mt-0.5">
              BDT {effectiveRequest.amount.toLocaleString('en-US')}
            </span>
          </div>

          <div className="p-3">
            <span className="text-[11px] text-slate-500 block">Payout Method</span>
            <span className="font-semibold text-slate-900 truncate block mt-0.5">
              {methodLabels[effectiveRequest.payoutMethod || effectiveRequest.paymentMethod || 'bkash'] || 'bKash'}
            </span>
          </div>

          <div className="p-3">
            <span className="text-[11px] text-slate-500 block">Account</span>
            <span className="font-mono tabular-nums font-bold text-slate-900 truncate block mt-0.5">
              {effectiveRequest.payoutAccount || effectiveRequest.paymentAccount}
            </span>
          </div>
        </div>

        {(effectiveRequest.paymentTransactionId || effectiveRequest.transactionId || effectiveRequest.paymentProofUrl) && (
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-slate-400" />
                <strong className="uppercase font-semibold text-slate-900">
                  {effectiveRequest.paidMethod || 'bKash'}
                </strong>
              </span>
              {(effectiveRequest.paymentTransactionId || effectiveRequest.transactionId) && (
                <span className="font-mono tabular-nums">
                  TrxID:{' '}
                  <strong className="text-[#0F294A]">
                    {effectiveRequest.paymentTransactionId || effectiveRequest.transactionId}
                  </strong>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsDetailsModalOpen(true)}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 font-semibold text-xs transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#0F294A]" />
              <span>View Payment Confirmation</span>
            </button>
          </div>
        )}
      </div>

      <ApplicationDetailsModal
        isOpen={isDetailsModalOpen}
        request={effectiveRequest}
        onClose={() => setIsDetailsModalOpen(false)}
        supportEmail={supportEmail}
        telegramUrl={telegramUrl}
      />
    </div>
  );
};
