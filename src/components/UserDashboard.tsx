import React, { useState } from 'react';
import { User, RefundRequest } from '../types';
import { RefundPolicyCard } from './RefundPolicyCard';
import { REFUND_STAGES, getStageIndex, getStageDetails, calculateReviewTimeline } from '../data/stages';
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 text-left space-y-6">
      {/* Student Profile Header */}
      <div className="bg-white rounded-xl border border-zinc-200 p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* User Info */}
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-zinc-900 text-white flex items-center justify-center font-bold text-lg sm:text-xl shrink-0">
              {currentUser.firstName ? currentUser.firstName.charAt(0) : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold text-zinc-950 truncate">
                  Welcome, {currentUser.fullName}
                </h1>
                <span className="text-xs font-medium text-emerald-700">
                  · Verified Student
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-zinc-500">
                <span className="font-mono tabular-nums">
                  ID: <strong className="text-zinc-900 font-semibold">{currentUser.studentId}</strong>
                </span>
                <span className="text-zinc-300">·</span>
                <span className="flex items-center gap-1 font-mono tabular-nums">
                  <Phone className="w-3 h-3 text-zinc-400 shrink-0" />
                  <span className="truncate">{currentUser.whatsapp}</span>
                </span>
                <span className="text-zinc-300">·</span>
                <span className="flex items-center gap-1">
                  <Mail className="w-3 h-3 text-zinc-400 shrink-0" />
                  <span className="truncate">{currentUser.email}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="w-full md:w-auto shrink-0">
            {primaryRequest ? (
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <button
                  id="dash-view-details-primary-btn"
                  type="button"
                  onClick={() => {
                    setSelectedRequestForDetails(primaryRequest);
                    setIsDetailsModalOpen(true);
                  }}
                  className="w-full sm:w-auto h-10 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-300 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  <Eye className="w-4 h-4 text-zinc-600" />
                  <span>View Submitted Details</span>
                </button>

                <button
                  id="dash-track-existing-request-btn"
                  type="button"
                  onClick={() => onSelectRequest(primaryRequest)}
                  className="w-full sm:w-auto h-10 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  <span>Timeline ({primaryRequest.id})</span>
                  <ArrowRight className="w-4 h-4 text-emerald-400" />
                </button>
              </div>
            ) : (
              <button
                id="dash-create-new-request-btn"
                type="button"
                onClick={onOpenRequestForm}
                className="w-full sm:w-auto h-10 inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Submit Refund Request</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 20-Working-Day Official Notice / Rejection Cancellation Notice */}
      {primaryRequest && (() => {
        const { daysPassed, daysRemaining, isExpired } = calculateReviewTimeline(primaryRequest.submissionDate, 20);
        const isRejected = primaryRequest.status === 'rejected';

        if (isRejected) {
          return (
            <div className="p-5 rounded-xl bg-rose-50/70 border border-rose-200 space-y-3 text-left">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <XCircle className="w-5 h-5 text-rose-700 shrink-0" />
                  <div>
                    <h2 className="font-bold text-sm sm:text-base text-rose-950">
                      Refund Application Cancelled & Policy Void Notice
                    </h2>
                    <span className="text-xs text-rose-800">
                      Cancelled at 20-business-day milestone due to unmet qualifying grounds
                    </span>
                  </div>
                </div>

                <span className="font-mono font-semibold text-xs px-2.5 py-1 rounded-md bg-rose-700 text-white">
                  Declined
                </span>
              </div>

              <div className="p-3.5 bg-white rounded-lg border border-rose-200 text-xs sm:text-sm text-zinc-800 leading-relaxed space-y-1">
                <span className="font-semibold text-rose-900 block">
                  Official Audit Notice
                </span>
                <p>
                  {primaryRequest.rejectionReason ||
                    'Following institutional policy audit, your refund request has been declined as no verified qualifying grounds were established.'}
                </p>
              </div>

              <div className="pt-2.5 border-t border-rose-200 flex items-center justify-between gap-2 flex-wrap text-xs">
                <span className="text-rose-900 font-medium">
                  For inquiries or assistance, contact support
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${supportEmail}`}
                    className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white border border-rose-200 text-zinc-900 font-semibold hover:bg-zinc-50 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-rose-600" />
                    <span>Email Support</span>
                  </a>
                  <a
                    href={telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#0088cc] hover:bg-[#0077b3] text-white font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Telegram Support</span>
                  </a>
                </div>
              </div>
            </div>
          );
        }

        return (
          <div className="p-5 rounded-xl bg-amber-50/60 border border-amber-200 space-y-3 text-left">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5">
                <Clock className="w-5 h-5 text-amber-700 shrink-0" />
                <div>
                  <h2 className="font-bold text-sm sm:text-base text-zinc-950">
                    Official 20-Business-Day Verification Notice
                  </h2>
                  <span className="text-xs text-zinc-600">
                    Your refund application is processed within a maximum of 20 business days
                  </span>
                </div>
              </div>

              <span className={`font-mono tabular-nums font-semibold text-xs px-2.5 py-1 rounded-md border ${
                isExpired
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-white text-zinc-800 border-zinc-200'
              }`}>
                {isExpired
                  ? '20 Days Complete'
                  : `${daysPassed} Days Elapsed · ${daysRemaining} Days Left`}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
              Your refund application is thoroughly audited within a maximum of <strong>20 business days</strong>. Upon institutional clearance and verification of all submitted documents, approval is granted for electronic disbursement.
            </p>

            <div className="pt-2.5 border-t border-amber-200/80 flex items-center justify-between gap-2 flex-wrap text-xs">
              <span className="text-zinc-600 font-medium">
                For urgent queries, contact official support
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${supportEmail}`}
                  className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white border border-zinc-200 text-zinc-800 font-semibold hover:bg-zinc-50 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Email Support</span>
                </a>
                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#0088cc] hover:bg-[#0077b3] text-white font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Telegram Support</span>
                </a>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Featured Refund Tracker Overview */}
      {primaryRequest && (() => {
        const currentIndex = getStageIndex(primaryRequest.currentStageId);
        const isRejected = primaryRequest.status === 'rejected';
        const isCompleted = primaryRequest.status === 'completed';
        const progressPercent = Math.round(((currentIndex + 1) / REFUND_STAGES.length) * 100);
        const currentStageObj = REFUND_STAGES[currentIndex] || REFUND_STAGES[0];
        const nextStageObj = REFUND_STAGES[currentIndex + 1] || null;

        return (
          <div className="bg-white rounded-xl border border-zinc-200 p-5 sm:p-6 text-left space-y-5">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200">
              <div>
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span className="font-mono tabular-nums font-bold text-zinc-900">
                    Token #{primaryRequest.id}
                  </span>
                  <span className="text-zinc-300">·</span>
                  <span className={`font-semibold ${
                    isRejected
                      ? 'text-rose-700'
                      : isCompleted
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}>
                    {isRejected
                      ? 'Declined'
                      : isCompleted
                      ? 'Disbursement Completed'
                      : 'Processing In Progress'}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-zinc-950 mt-1">
                  Refund Tracker · 9-Step Pipeline
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRequestForDetails(primaryRequest);
                    setIsDetailsModalOpen(true);
                  }}
                  className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white hover:bg-zinc-50 text-zinc-800 border border-zinc-300 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Application Info</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectRequest(primaryRequest)}
                  className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>Full Timeline</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono tabular-nums font-semibold text-zinc-800">Step 1: Filed</span>
                <span className="font-mono tabular-nums font-bold text-zinc-900">
                  {progressPercent}% Progress
                </span>
                <span className="font-mono tabular-nums font-semibold text-zinc-800">Step 9: Payout</span>
              </div>

              <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isRejected ? 'bg-rose-600' : 'bg-emerald-700'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Current & Next Stage Hairline Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 border border-zinc-200 rounded-lg text-xs">
              <div className="p-3.5">
                <span className="text-[11px] text-zinc-500 font-medium block mb-0.5 tabular-nums">
                  Current Stage ({currentIndex + 1}/9)
                </span>
                <div className="font-bold text-zinc-950 text-sm truncate">
                  {currentStageObj.titleEn || currentStageObj.titleBn}
                </div>
                <span className="text-xs text-emerald-700 font-medium">
                  {isRejected ? 'Declined upon review' : isCompleted ? 'Completed' : 'Verification in progress'}
                </span>
              </div>

              <div className="p-3.5">
                <span className="text-[11px] text-zinc-500 font-medium block mb-0.5">
                  Next Stage
                </span>
                <div className="font-bold text-zinc-950 text-sm truncate">
                  {nextStageObj ? (nextStageObj.titleEn || nextStageObj.titleBn) : 'Final Payout Complete'}
                </div>
                <span className="text-xs text-zinc-500 font-medium tabular-nums">
                  {nextStageObj ? `Step ${nextStageObj.stepNumber} / 9` : 'Final Stage'}
                </span>
              </div>
            </div>

            {/* Assigned Team Leader & Trainer Row */}
            {(primaryRequest.teamLeaderName || primaryRequest.teamTrainerName) && (
              <div className="pt-3 border-t border-zinc-200 text-xs flex flex-wrap items-center gap-x-6 gap-y-2 text-zinc-700">
                <div>
                  <span className="text-zinc-500">Team Leader: </span>
                  <strong className="text-zinc-950 font-semibold">{primaryRequest.teamLeaderName || '—'}</strong>
                  {primaryRequest.teamLeaderWhatsapp && (
                    <span className="font-mono tabular-nums text-zinc-500 ml-1">({primaryRequest.teamLeaderWhatsapp})</span>
                  )}
                </div>
                <div>
                  <span className="text-zinc-500">Trainer: </span>
                  <strong className="text-zinc-950 font-semibold">{primaryRequest.teamTrainerName || '—'}</strong>
                  {primaryRequest.teamTrainerWhatsapp && (
                    <span className="font-mono tabular-nums text-zinc-500 ml-1">({primaryRequest.teamTrainerWhatsapp})</span>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Refund Policy Card when no requests yet */}
      {userRequests.length === 0 && (
        <section aria-label="Refund Policy Notice">
          <RefundPolicyCard
            onProceed={() => {
              if (userRequests.length > 0) {
                onSelectRequest(userRequests[0]);
              } else {
                onOpenRequestForm();
              }
            }}
            hasExistingRequest={userRequests.length > 0}
            existingRequestId={userRequests[0]?.id}
          />
        </section>
      )}

      {/* Student's Refund Requests List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-700" />
            <h2 className="text-base sm:text-lg font-bold text-zinc-950">
              Refund Request History & Status
            </h2>
          </div>
          <span className="text-xs font-medium text-zinc-500 tabular-nums">
            Total Applications: {userRequests.length}
          </span>
        </div>

        {userRequests.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-zinc-300 p-10 text-center">
            <div className="w-11 h-11 rounded-lg bg-zinc-100 text-zinc-500 flex items-center justify-center mx-auto mb-3">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-zinc-900 mb-1">
              No Active Refund Request Found
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 max-w-md mx-auto mb-5">
              Please review the policy guidelines above and click "Submit Refund Request" to file your formal refund application.
            </p>
            <button
              type="button"
              onClick={onOpenRequestForm}
              className="h-10 inline-flex items-center gap-2 px-5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Start Refund Application</span>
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
                  className="bg-white rounded-xl border border-zinc-200 p-5 sm:p-6 text-left"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                    {/* Left Details */}
                    <div className="space-y-3 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <span className="font-mono tabular-nums font-bold text-zinc-950">
                          {req.id}
                        </span>
                        <span className="text-zinc-300">·</span>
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
                            : 'Pending / Under Review'}
                        </span>
                        <span className="text-zinc-300">·</span>
                        <span className="text-zinc-500 tabular-nums">
                          Submitted: {req.submissionDate}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-zinc-950">
                          {req.reasonCategory || 'Course Refund'}
                        </h3>
                        <p className="text-xs sm:text-sm text-zinc-600 line-clamp-2 leading-relaxed mt-1">
                          <strong className="text-zinc-800 font-semibold">Reason: </strong> {req.reasonDetail}
                        </p>
                      </div>

                      {/* Payment Proof, TrxID & Handwritten Preview Row */}
                      <div className="pt-3 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-zinc-700">
                          <span className="inline-flex items-center gap-1.5">
                            <Receipt className="w-3.5 h-3.5 text-zinc-400" />
                            <span>Payment Method:</span>
                            <strong className="uppercase font-semibold text-zinc-950">
                              {req.paidMethod || 'bKash'}
                            </strong>
                          </span>

                          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                            <span className="font-sans text-zinc-500">TrxID:</span>
                            <strong className="font-bold text-emerald-800 tracking-wide">
                              {req.paymentTransactionId || req.transactionId || 'Not provided'}
                            </strong>
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {req.paymentProofUrl && (
                            <button
                              type="button"
                              onClick={() => setZoomedImageUrl(req.paymentProofUrl || null)}
                              className="h-8 inline-flex items-center gap-1.5 px-2.5 rounded-lg bg-zinc-50 hover:bg-zinc-100 text-zinc-800 font-medium border border-zinc-200 text-xs transition-colors cursor-pointer"
                              title="View full payment screenshot"
                            >
                              <ImageIcon className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Payment Screenshot</span>
                            </button>
                          )}

                          {req.handwrittenApplicationUrl && (
                            <button
                              type="button"
                              onClick={() => setZoomedImageUrl(req.handwrittenApplicationUrl || null)}
                              className="h-8 inline-flex items-center gap-1.5 px-2.5 rounded-lg bg-zinc-50 hover:bg-zinc-100 text-zinc-800 font-medium border border-zinc-200 text-xs transition-colors cursor-pointer"
                              title="View handwritten application"
                            >
                              <FileText className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Handwritten Letter</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-2 text-xs text-zinc-600">
                        <span>Current Stage:</span>
                        <span className="font-semibold text-zinc-900">
                          {stageInfo?.titleEn || stageInfo?.titleBn || req.currentStageId}
                          {(stageInfo?.responsibleRoleEn || stageInfo?.responsibleRoleBn)
                            ? ` (${stageInfo.responsibleRoleEn || stageInfo.responsibleRoleBn})`
                            : ''}
                        </span>
                      </div>
                    </div>

                    {/* Right Amount & Actions */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-zinc-200 lg:pl-5">
                      <div className="text-left lg:text-right">
                        <span className="text-xs text-zinc-500 font-medium block">Requested Refund Amount</span>
                        <span className="text-xl font-bold text-emerald-800 font-mono tabular-nums">
                          BDT {req.amount.toLocaleString('en-US')}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                        <button
                          id={`view-details-${req.id}`}
                          type="button"
                          onClick={() => {
                            setSelectedRequestForDetails(req);
                            setIsDetailsModalOpen(true);
                          }}
                          className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-semibold border border-zinc-300 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-zinc-500" />
                          <span>Full Details</span>
                        </button>

                        {isRejected && (
                          <button
                            id={`view-rejection-${req.id}`}
                            type="button"
                            onClick={() => onOpenRejectionModal(req)}
                            className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold border border-rose-200 transition-colors cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Rejection Reason</span>
                          </button>
                        )}

                        <button
                          id={`track-btn-${req.id}`}
                          type="button"
                          onClick={() => onSelectRequest(req)}
                          className="h-9 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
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

      {/* Submitted Application Full Details Modal */}
      <ApplicationDetailsModal
        isOpen={isDetailsModalOpen}
        request={selectedRequestForDetails}
        onClose={() => setIsDetailsModalOpen(false)}
        supportEmail={supportEmail}
        telegramUrl={telegramUrl}
      />

      {/* Zoomed Image Lightbox Modal */}
      {zoomedImageUrl && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setZoomedImageUrl(null)}
        >
          <div
            className="bg-white rounded-2xl p-4 max-w-2xl max-h-[90vh] overflow-hidden flex flex-col relative shadow-lg border border-zinc-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-200">
              <span className="text-xs font-bold text-zinc-900">Attached Document Preview</span>
              <button
                type="button"
                onClick={() => setZoomedImageUrl(null)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-auto flex-1 flex items-center justify-center bg-zinc-950 rounded-xl p-2">
              <img
                src={zoomedImageUrl}
                alt="Zoomed document"
                className="max-h-[75vh] w-auto object-contain rounded"
              />
            </div>
            <div className="pt-3 flex items-center justify-end gap-2">
              <a
                href={zoomedImageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 px-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Full Size</span>
              </a>
              <button
                type="button"
                onClick={() => setZoomedImageUrl(null)}
                className="h-9 px-3.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-semibold text-xs cursor-pointer"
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
