import { RefundRequest, StageDefinition, StageId, StageLog } from '../types';

export const MAX_REVIEW_DAYS = 21;

export const REFUND_STAGES: StageDefinition[] = [
  {
    id: 'submitted',
    stepNumber: 1,
    titleBn: 'Application Logged',
    descriptionBn: 'Application registered in the verification queue.',
    estimatedTimeBn: 'System Intake',
    responsibleRoleBn: 'System Intake',
    titleEn: 'Application Logged',
    descriptionEn: 'Application registered in the verification queue.',
    estimatedTimeEn: 'System Intake',
    responsibleRoleEn: 'System Intake'
  },
  {
    id: 'team_leader_review',
    stepNumber: 2,
    titleBn: 'Team Leader Audit',
    descriptionBn: 'Enrollment batch and initial record verification.',
    estimatedTimeBn: 'Initial Audit',
    responsibleRoleBn: 'Team Leader (TL)',
    titleEn: 'Team Leader Audit',
    descriptionEn: 'Enrollment batch and initial record verification.',
    estimatedTimeEn: 'Initial Audit',
    responsibleRoleEn: 'Team Leader (TL)'
  },
  {
    id: 'stl_review',
    stepNumber: 3,
    titleBn: 'Senior TL Review',
    descriptionBn: 'Assessment of trainer remarks and progress logs.',
    estimatedTimeBn: 'Secondary Review',
    responsibleRoleBn: 'Senior TL (STL)',
    titleEn: 'Senior TL Review',
    descriptionEn: 'Assessment of trainer remarks and progress logs.',
    estimatedTimeEn: 'Secondary Review',
    responsibleRoleEn: 'Senior TL (STL)'
  },
  {
    id: 'hsl_review',
    stepNumber: 4,
    titleBn: 'HSL Verification',
    descriptionBn: 'Departmental activity and engagement cross-check.',
    estimatedTimeBn: 'Department Check',
    responsibleRoleBn: 'Higher Senior Leader (HSL)',
    titleEn: 'HSL Verification',
    descriptionEn: 'Departmental activity and engagement cross-check.',
    estimatedTimeEn: 'Department Check',
    responsibleRoleEn: 'Higher Senior Leader (HSL)'
  },
  {
    id: 'refund_manager_review',
    stepNumber: 5,
    titleBn: 'Refund Manager Review',
    descriptionBn: 'Eligibility validation and payment receipt check.',
    estimatedTimeBn: 'Eligibility Audit',
    responsibleRoleBn: 'Refund Manager (RM)',
    titleEn: 'Refund Manager Review',
    descriptionEn: 'Eligibility validation and payment receipt check.',
    estimatedTimeEn: 'Eligibility Audit',
    responsibleRoleEn: 'Refund Manager (RM)'
  },
  {
    id: 'policy_team_review',
    stepNumber: 6,
    titleBn: 'Policy Committee Audit',
    descriptionBn: 'Compliance evaluation and policy verification.',
    estimatedTimeBn: 'Compliance Audit',
    responsibleRoleBn: 'Policy & Community Committee',
    titleEn: 'Policy Committee Audit',
    descriptionEn: 'Compliance evaluation and policy verification.',
    estimatedTimeEn: 'Compliance Audit',
    responsibleRoleEn: 'Policy & Community Committee'
  },
  {
    id: 'approved',
    stepNumber: 7,
    titleBn: 'Refund Approved',
    descriptionBn: 'Final grant approval signed by Accounts.',
    estimatedTimeBn: 'Accounts Clearance',
    responsibleRoleBn: 'Head of Accounts',
    titleEn: 'Refund Approved',
    descriptionEn: 'Final grant approval signed by Accounts.',
    estimatedTimeEn: 'Accounts Clearance',
    responsibleRoleEn: 'Head of Accounts'
  },
  {
    id: 'issued',
    stepNumber: 8,
    titleBn: 'Payout Processing',
    descriptionBn: 'Queued for electronic funds transfer.',
    estimatedTimeBn: 'Transfer Queue',
    responsibleRoleBn: 'Finance Department',
    titleEn: 'Payout Processing',
    descriptionEn: 'Queued for electronic funds transfer.',
    estimatedTimeEn: 'Transfer Queue',
    responsibleRoleEn: 'Finance Department'
  },
  {
    id: 'completed',
    stepNumber: 9,
    titleBn: 'Disbursement Complete',
    descriptionBn: 'Funds transferred and application closed.',
    estimatedTimeBn: 'Final Settlement',
    responsibleRoleBn: 'Disbursement Desk',
    titleEn: 'Disbursement Complete',
    descriptionEn: 'Funds transferred and application closed.',
    estimatedTimeEn: 'Final Settlement',
    responsibleRoleEn: 'Disbursement Desk'
  }
];

export const STAGE_ORDER: StageId[] = [
  'submitted',
  'team_leader_review',
  'stl_review',
  'hsl_review',
  'refund_manager_review',
  'policy_team_review',
  'approved',
  'issued',
  'completed'
];

export function getStageIndex(stageId: StageId | string): number {
  if (stageId === 'senior_tl_review' || stageId === 'htl_review') return 2;
  if (stageId === 'hcr_review' || stageId === 'hcl_review') return 3;
  if (stageId === 'manager_review') return 4;
  const idx = STAGE_ORDER.indexOf(stageId as StageId);
  return idx !== -1 ? idx : 0;
}

export function getStageDetails(stageId: StageId | string): StageDefinition | undefined {
  let mappedId = stageId;
  if (stageId === 'senior_tl_review' || stageId === 'htl_review') mappedId = 'stl_review';
  if (stageId === 'hcr_review' || stageId === 'hcl_review') mappedId = 'hsl_review';
  if (stageId === 'manager_review') mappedId = 'refund_manager_review';
  return REFUND_STAGES.find(s => s.id === mappedId) || REFUND_STAGES[0];
}

function parseLocalDateOnly(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (match) {
    const y = Number(match[1]);
    const m = Number(match[2]) - 1;
    const d = Number(match[3]);
    return new Date(y, m, d);
  }
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

export function addDaysToDateStr(dateStr: string, daysToAdd: number): string {
  const base = parseLocalDateOnly(dateStr) || new Date();
  const shifted = new Date(base.getFullYear(), base.getMonth(), base.getDate() + daysToAdd);
  const y = shifted.getFullYear();
  const m = String(shifted.getMonth() + 1).padStart(2, '0');
  const d = String(shifted.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Calculates elapsed calendar days within the 21-day verification cycle.
 */
export function calculateReviewTimeline(submissionDateStr?: string, maxDays = MAX_REVIEW_DAYS) {
  if (!submissionDateStr) {
    return { daysPassed: 0, daysRemaining: maxDays, isExpired: false, percentElapsed: 0 };
  }
  try {
    const subDate = parseLocalDateOnly(submissionDateStr);
    if (!subDate) {
      return { daysPassed: 0, daysRemaining: maxDays, isExpired: false, percentElapsed: 0 };
    }
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffMs = Math.max(0, today.getTime() - subDate.getTime());
    const daysPassed = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const daysRemaining = Math.max(0, maxDays - daysPassed);
    const isExpired = daysPassed >= maxDays;
    const percentElapsed = Math.min(100, Math.round((daysPassed / maxDays) * 100));
    return { daysPassed, daysRemaining, isExpired, percentElapsed };
  } catch {
    return { daysPassed: 0, daysRemaining: maxDays, isExpired: false, percentElapsed: 0 };
  }
}

/**
 * Automatic day-by-day stage progression across the 21-day review cycle:
 * - Day 0: Application Logged (pending)
 * - Days 1–3: Team Leader Audit
 * - Days 4–7: Senior TL Review
 * - Days 8–11: HSL Verification
 * - Days 12–16: Refund Manager Review
 * - Day 17: Policy & Community Committee Audit
 * - Day 18+ (before Day 21 completes): Automatically declined at Policy Committee Audit
 *
 * Manual admin approvals/disbursements/rejections are never overridden.
 */
export function evaluateAutoStageProgression(req: RefundRequest): RefundRequest | null {
  if (!req || ['approved', 'issued', 'completed', 'rejected'].includes(req.status)) {
    return null;
  }
  if (!req.submissionDate) return null;

  const { daysPassed } = calculateReviewTimeline(req.submissionDate, MAX_REVIEW_DAYS);

  const schedule: { minDay: number; stageId: StageId; role: string; note: string }[] = [
    { minDay: 1, stageId: 'team_leader_review', role: 'Team Leader (TL)', note: 'Forwarded to Team Leader for initial batch verification.' },
    { minDay: 4, stageId: 'stl_review', role: 'Senior TL (STL)', note: 'Escalated to Senior Team Leader for progress log review.' },
    { minDay: 8, stageId: 'hsl_review', role: 'Higher Senior Leader (HSL)', note: 'Transferred to HSL Desk for departmental cross-check.' },
    { minDay: 12, stageId: 'refund_manager_review', role: 'Refund Manager (RM)', note: 'Moved to Refund Manager Desk for payment & eligibility audit.' },
    { minDay: 17, stageId: 'policy_team_review', role: 'Policy & Community Committee', note: 'Assigned to Policy & Community Committee for final compliance review.' },
  ];

  let targetStage: StageId = 'submitted';
  let targetStatus = req.status;
  let shouldReject = false;

  if (daysPassed >= 18) {
    targetStage = 'policy_team_review';
    targetStatus = 'rejected';
    shouldReject = true;
  } else {
    for (const step of schedule) {
      if (daysPassed >= step.minDay) {
        targetStage = step.stageId;
        targetStatus = 'in_review';
      }
    }
  }

  const currentIdx = getStageIndex(req.currentStageId);
  const targetIdx = getStageIndex(targetStage);
  const needsStageUpdate = targetIdx > currentIdx;
  const needsStatusUpdate =
    (shouldReject && req.status !== 'rejected') ||
    (!shouldReject && targetStage !== 'submitted' && req.status === 'pending');

  if (!needsStageUpdate && !needsStatusUpdate) {
    return null;
  }

  const existingLogs: StageLog[] = [...(req.stageLogs || [])];
  const existingStageSet = new Set(existingLogs.map((l) => l.stageId));

  for (const step of schedule) {
    if (daysPassed >= step.minDay && !existingStageSet.has(step.stageId)) {
      const logDate = addDaysToDateStr(req.submissionDate, step.minDay);
      const isFinalRejectionStep = shouldReject && step.stageId === 'policy_team_review';
      existingLogs.push({
        id: `log-auto-${step.stageId}-${req.id}`,
        stageId: step.stageId,
        status: isFinalRejectionStep ? 'rejected' : step.stageId === targetStage ? 'in_progress' : 'passed',
        reviewedBy: step.role,
        reviewerRoleBn: step.role,
        timestamp: logDate,
        notes: isFinalRejectionStep
          ? 'Declined following Policy & Community Committee compliance review: no verifiable qualifying grounds established.'
          : step.note,
      });
      existingStageSet.add(step.stageId);
    }
  }

  if (shouldReject) {
    const rejectDate = addDaysToDateStr(req.submissionDate, Math.min(daysPassed, 18));
    // Ensure policy_team_review log reflects rejection if it already existed as in_progress
    const finalLogs = existingLogs.map((l) =>
      l.stageId === 'policy_team_review'
        ? {
            ...l,
            status: 'rejected' as const,
            timestamp: rejectDate,
            notes: 'Declined following Policy & Community Committee compliance review: no verifiable qualifying grounds established.',
          }
        : l
    );

    return {
      ...req,
      currentStageId: 'policy_team_review',
      status: 'rejected',
      lastUpdatedDate: rejectDate,
      rejectionReason:
        'Following a thorough compliance evaluation by the Policy & Community Committee within the 21-day review cycle, your refund application has been declined as no verifiable qualifying grounds were established under institutional policy.',
      rejectedBy: 'Policy & Community Committee',
      rejectedRoleBn: 'Policy & Community Committee',
      rejectedDate: rejectDate,
      rejectedAtStage: 'policy_team_review',
      stageLogs: finalLogs,
    };
  }

  const activeDate = addDaysToDateStr(
    req.submissionDate,
    schedule.filter((s) => daysPassed >= s.minDay).slice(-1)[0]?.minDay || daysPassed
  );

  return {
    ...req,
    currentStageId: targetStage,
    status: targetStatus,
    lastUpdatedDate: activeDate,
    stageLogs: existingLogs,
  };
}
