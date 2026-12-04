import React, { useState } from 'react';
import { User, RefundRequest } from '../types';
import { RefundPolicyCard } from './RefundPolicyCard';
import {
  REFUND_STAGES,
  MAX_REVIEW_DAYS,
  getStageIndex,
  getStageDetails,
  calculateReviewTimeline,
} from '../data/stages';
import { ApplicationDetailsModal } from './ApplicationDetailsModal';
import {
  FileText,
  Clock,
  XCircle,
  ArrowRight,
  PlusCircle,
  Phone,
  Mail,
  Eye,
  MessageCircle,
  X,
  ExternalLink,
  Receipt,
  Image as ImageIcon,
} from 'lucide-react';

interface UserDashboardProps {
  currentUser: User;
  userRequests: RefundRequest[];
  onOpenRequestForm: () => void;
  onSelectRequest: (request: RefundRequest) => void;
  onOpenRejectionModal: (request: RefundRequest) => void;
  supportEmail?: string;
  telegramUrl?: string;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  currentUser,
  userRequests,
  onOpenRequestForm,
  onSelectRequest,
  onOpenRejectionModal,
  supportEmail = 'unityearning12@gmail.com',
  telegramUrl = 'https://t.me/unityearning12',
}) => {
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedRequestForDetails, setSelectedRequestForDetails] = useState<RefundRequest | null>(null);
  const [zoomedImageUrl, setZoomedImageUrl] = useState<string | null>(null);

  const primaryRequest = userRequests[0] || null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 text-left space-y-5">
      {/* Student Profile Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#0F294A] text-white flex items-center justify-center font-bold text-lg shrink-0">
              {currentUser.firstName ? currentUser.firstName.charAt(0) : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h1 className="text-base sm:text-xl font-bold text-[#0F294A] truncate">
                  {currentUser.fullName}
                </h1>
                <span className="text-xs font-medium text-emerald-700">
                  · Verified Student
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slate-500">
                <span className="font-mono tabular-nums">
                  ID: <strong className="text-slate-900 font-semibold">{currentUser.studentId}</strong>
                </span>
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>{currentUser.whatsapp}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="w-full md:w-auto shrink-0">
            {primaryRequest ? (
              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  id="dash-view-details-primary-btn"
                  type="button"
                  onClick={() => {
                    setSelectedRequestForDetails(primaryRequest);
                    setIsDetailsModalOpen(true);
                  }}
                  className="h-11 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Eye className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>Details</span>
                </button>

                <button
                  id="dash-track-existing-request-btn"
                  type="button"
                  onClick={() => onSelectRequest(primaryRequest)}
                  className="h-11 inline-flex items-center justify-center gap-1.5 px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Track Timeline</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            ) : (
              <button
                id="dash-create-new-request-btn"
                type="button"
                onClick={onOpenRequestForm}
                className="w-full sm:w-auto h-11 inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Submit Refund Request</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Compact 21-Day Window / Rejection Banner */}
      {primaryRequest && (() => {
        const { daysPassed, daysRemaining, isExpired } = calculateReviewTimeline(primaryRequest.submissionDate, MAX_REVIEW_DAYS);
        const isRejected = primaryRequest.status === 'rejected';

        if (isRejected) {
          return (
            <div className="p-4 sm:p-5 rounded-xl bg-rose-50/70 border border-rose-200 space-y-3 text-left">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <XCircle className="w-5 h-5 text-rose-700 shrink-0" />
                  <div>
                    <h2 className="font-bold text-sm sm:text-base text-rose-950">
                      Application Declined
                    </h2>
                    <span className="text-xs text-rose-800">
                      Closed per {MAX_REVIEW_DAYS}-day institutional audit policy
                    </span>
                  </div>
                </div>
                <span className="font-mono font-semibold text-xs px-2.5 py-1 rounded-md bg-rose-700 text-white">
                  Declined
                </span>
              </div>

              <div className="p-3 bg-white rounded-lg border border-rose-200 text-xs sm:text-sm text-slate-700 leading-relaxed">
                {primaryRequest.rejectionReason ||
                  'Your refund application was declined following institutional audit as no verified qualifying grounds were established.'}
              </div>

              <div className="flex items-center justify-end gap-2 text-xs">
                <a
                  href={`mailto:${supportEmail}`}
                  className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white border border-rose-200 text-slate-800 font-semibold hover:bg-slate-50 transition-colors"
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
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Telegram</span>
                </a>
              </div>
            </div>
          );
        }

        return (
          <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-[#0F294A] shrink-0" />
              <div className="text-xs">
                <span className="font-bold text-[#0F294A] block">
                  Review Window · {isExpired ? `${MAX_REVIEW_DAYS} Days Complete` : `${daysPassed}/${MAX_REVIEW_DAYS} Days Elapsed`}
                </span>
                <span className="text-slate-500">
                  {isExpired ? 'Audit window elapsed' : `${daysRemaining} days remaining in review cycle`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`mailto:${supportEmail}`}
                className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors"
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
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Telegram</span>
              </a>
            </div>
          </div>
        );
      })()}

      {/* Progress Tracker Card */}
      {primaryRequest && (() => {
        const currentIndex = getStageIndex(primaryRequest.currentStageId);
        const isRejected = primaryRequest.status === 'rejected';
        const isCompleted = primaryRequest.status === 'completed';
        const progressPercent = Math.round(((currentIndex + 1) / REFUND_STAGES.length) * 100);
        const currentStageObj = REFUND_STAGES[currentIndex] || REFUND_STAGES[0];
        const nextStageObj = REFUND_STAGES[currentIndex + 1] || null;

        return (
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 text-left space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono tabular-nums font-bold text-[#0F294A]">
                    #{primaryRequest.id}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className={`font-semibold ${
                    isRejected
                      ? 'text-rose-700'
                      : isCompleted
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}>
                    {isRejected ? 'Declined' : isCompleted ? 'Disbursed' : 'In Progress'}
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  Verification Progress
                </h2>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[11px] text-slate-500 block">Requested Amount</span>
                <span className="text-base font-bold font-mono tabular-nums text-[#0F294A]">
                  BDT {primaryRequest.amount.toLocaleString('en-US')}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-500">Step {currentIndex + 1} of 9</span>
                <span className="font-bold text-[#0F294A]">{progressPercent}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isRejected ? 'bg-rose-600' : 'bg-[#0F294A]'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 rounded-lg text-xs">
              <div className="p-3.5">
                <span className="text-[11px] text-slate-500 block mb-0.5">Current Stage</span>
                <div className="font-bold text-slate-950 text-sm truncate">
                  {currentStageObj.titleEn || currentStageObj.titleBn}
                </div>
                <span className="text-xs text-emerald-700 font-medium">
                  {isRejected ? 'Declined' : isCompleted ? 'Completed' : 'Under review'}
                </span>
              </div>

              <div className="p-3.5">
                <span className="text-[11px] text-slate-500 block mb-0.5">Next Milestone</span>
                <div className="font-bold text-slate-950 text-sm truncate">
                  {nextStageObj ? (nextStageObj.titleEn || nextStageObj.titleBn) : 'Final Payout Complete'}
                </div>
                <span className="text-xs text-slate-500 font-medium tabular-nums">
                  {nextStageObj ? `Step ${nextStageObj.stepNumber} of 9` : 'Final Step'}
                </span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Refund Policy Card when no requests yet */}
      {userRequests.length === 0 && (
        <section aria-label="Refund Policy Notice">
          <RefundPolicyCard
            onProceed={onOpenRequestForm}
            hasExistingRequest={false}
          />
        </section>
      )}

      {/* Application List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-[#0F294A] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#0F294A]" />
            <span>Applications ({userRequests.length})</span>
          </h2>
        </div>

        {userRequests.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 sm:p-10 text-center">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-1">
              No Refund Applications Submitted
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-5">
              Review the policy above and click below to submit your application.
            </p>
            <button
              type="button"
              onClick={onOpenRequestForm}
              className="w-full sm:w-auto h-11 inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Start Application</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {userRequests.map((req) => {
              const stageInfo = getStageDetails(req.currentStageId);
              const isRejected = req.status === 'rejected';
              const isCompleted = req.status === 'completed';

              return (
                <div
                  key={req.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 text-left"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-3 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <span className="font-mono tabular-nums font-bold text-[#0F294A]">
                          {req.id}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className={`font-semibold ${
                          isRejected
                            ? 'text-rose-700'
                            : isCompleted || req.status === 'approved' || req.status === 'issued'
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                        }`}>
                          {isRejected
                            ? 'Declined'
                            : isCompleted
                            ? 'Completed'
                            : req.status === 'issued'
                            ? 'Disbursement Issued'
                            : req.status === 'approved'
                            ? 'Approved'
                            : 'Under Review'}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-500 tabular-nums">
                          {req.submissionDate}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-950">
                          {req.reasonCategory || 'Course Refund'}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed mt-1">
                          {req.reasonDetail}
                        </p>
                      </div>

                      {/* Payment Proof & Letter */}
                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-700">
                          <span className="inline-flex items-center gap-1.5">
                            <Receipt className="w-3.5 h-3.5 text-slate-400" />
                            <strong className="uppercase font-semibold text-slate-900">
                              {req.paidMethod || 'bKash'}
                            </strong>
                          </span>
                          <span className="font-mono tabular-nums">
                            TrxID: <strong className="text-[#0F294A]">{req.paymentTransactionId || req.transactionId || 'N/A'}</strong>
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {req.paymentProofUrl && (
                            <button
                              type="button"
                              onClick={() => setZoomedImageUrl(req.paymentProofUrl || null)}
                              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium border border-slate-200 text-xs transition-colors cursor-pointer"
                            >
                              <ImageIcon className="w-3.5 h-3.5 text-[#0F294A]" />
                              <span>Payment Screenshot</span>
                            </button>
                          )}

                          {req.handwrittenApplicationUrl && (
                            <button
                              type="button"
                              onClick={() => setZoomedImageUrl(req.handwrittenApplicationUrl || null)}
                              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium border border-slate-200 text-xs transition-colors cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-[#0F294A]" />
                              <span>Letter</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600">
                        <span>Stage:</span>
                        <span className="font-semibold text-slate-900">
                          {stageInfo?.titleEn || stageInfo?.titleBn || req.currentStageId}
                        </span>
                      </div>
                    </div>

                    {/* Right Amount & Actions */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-3 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200 lg:pl-5">
                      <div className="text-left lg:text-right">
                        <span className="text-xs text-slate-500 block">Refund Amount</span>
                        <span className="text-lg sm:text-xl font-bold text-[#0F294A] font-mono tabular-nums">
                          BDT {req.amount.toLocaleString('en-US')}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          id={`view-details-${req.id}`}
                          type="button"
                          onClick={() => {
                            setSelectedRequestForDetails(req);
                            setIsDetailsModalOpen(true);
                          }}
                          className="flex-1 sm:flex-initial h-10 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold border border-slate-300 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500" />
                          <span>Details</span>
                        </button>

                        {isRejected && (
                          <button
                            id={`view-rejection-${req.id}`}
                            type="button"
                            onClick={() => onOpenRejectionModal(req)}
                            className="flex-1 sm:flex-initial h-10 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold border border-rose-200 transition-colors cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reason</span>
                          </button>
                        )}

                        <button
                          id={`track-btn-${req.id}`}
                          type="button"
                          onClick={() => onSelectRequest(req)}
                          className="flex-1 sm:flex-initial h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <span>Timeline</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ApplicationDetailsModal
        isOpen={isDetailsModalOpen}
        request={selectedRequestForDetails}
        onClose={() => setIsDetailsModalOpen(false)}
        supportEmail={supportEmail}
        telegramUrl={telegramUrl}
      />

      {zoomedImageUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setZoomedImageUrl(null)}
        >
          <div
            className="bg-white rounded-2xl p-4 max-w-2xl w-full max-h-[90dvh] overflow-hidden flex flex-col relative shadow-lg border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-900">Document Preview</span>
              <button
                type="button"
                onClick={() => setZoomedImageUrl(null)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-auto flex-1 flex items-center justify-center bg-slate-950 rounded-xl p-2">
              <img
                src={zoomedImageUrl}
                alt="Zoomed document"
                className="max-h-[70dvh] w-auto object-contain rounded"
              />
            </div>
            <div className="pt-3 flex items-center justify-end gap-2">
              <a
                href={zoomedImageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Full</span>
              </a>
              <button
                type="button"
                onClick={() => setZoomedImageUrl(null)}
                className="h-10 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
