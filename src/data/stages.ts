import { StageDefinition, StageId } from '../types';

export const REFUND_STAGES: StageDefinition[] = [
  {
    id: 'submitted',
    stepNumber: 1,
    titleBn: '1. Application Logged',
    descriptionBn: 'Refund application successfully registered in the verification system.',
    estimatedTimeBn: 'Instant',
    responsibleRoleBn: 'System',
    titleEn: '1. Application Logged',
    descriptionEn: 'Refund application successfully registered in the verification system.',
    estimatedTimeEn: 'Instant',
    responsibleRoleEn: 'Automated Ingestion'
  },
  {
    id: 'team_leader_review',
    stepNumber: 2,
    titleBn: '2. Team Leader (TL) Audit',
    descriptionBn: 'Verification of course batch enrollment, attendance and initial logs.',
    estimatedTimeBn: 'Within 24 Hours (Day 1)',
    responsibleRoleBn: 'Team Leader (TL)',
    titleEn: '2. Team Leader (TL) Audit',
    descriptionEn: 'Verification of course batch enrollment, attendance and initial logs.',
    estimatedTimeEn: 'Within 24 Hours (Day 1)',
    responsibleRoleEn: 'Team Leader (TL)'
  },
  {
    id: 'stl_review',
    stepNumber: 3,
    titleBn: '3. Senior TL (STL) Evaluation',
    descriptionBn: 'Assessment of trainer remarks and student progress documentation.',
    estimatedTimeBn: 'Day 2',
    responsibleRoleBn: 'Senior Team Leader (STL)',
    titleEn: '3. Senior TL (STL) Evaluation',
    descriptionEn: 'Assessment of trainer remarks and student progress documentation.',
    estimatedTimeEn: 'Day 2',
    responsibleRoleEn: 'Senior Team Leader (STL)'
  },
  {
    id: 'hsl_review',
    stepNumber: 4,
    titleBn: '4. Higher Senior Leader (HSL) Review',
    descriptionBn: 'Cross-verification of academic engagement and departmental metrics.',
    estimatedTimeBn: 'Days 3 - 5',
    responsibleRoleBn: 'Higher Senior Leader (HSL)',
    titleEn: '4. Higher Senior Leader (HSL) Review',
    descriptionEn: 'Cross-verification of academic engagement and departmental metrics.',
    estimatedTimeEn: 'Days 3 - 5',
    responsibleRoleEn: 'Higher Senior Leader (HSL)'
  },
  {
    id: 'refund_manager_review',
    stepNumber: 5,
    titleBn: '5. Refund Manager (RM) Assessment',
    descriptionBn: 'Comprehensive policy validation and refund eligibility clearance.',
    estimatedTimeBn: 'Days 7 - 10',
    responsibleRoleBn: 'Refund Manager (RM)',
    titleEn: '5. Refund Manager (RM) Assessment',
    descriptionEn: 'Comprehensive policy validation and refund eligibility clearance.',
    estimatedTimeEn: 'Days 7 - 10',
    responsibleRoleEn: 'Refund Manager (RM)'
  },
  {
    id: 'policy_team_review',
    stepNumber: 6,
    titleBn: '6. Compliance & Policy Clearance',
    descriptionBn: 'Institutional policy review and authorization recommendation.',
    estimatedTimeBn: 'Days 14 - 18',
    responsibleRoleBn: 'Policy Committee',
    titleEn: '6. Compliance & Policy Clearance',
    descriptionEn: 'Institutional policy review and authorization recommendation.',
    estimatedTimeEn: 'Days 14 - 18',
    responsibleRoleEn: 'Policy Committee'
  },
  {
    id: 'approved',
    stepNumber: 7,
    titleBn: '7. Refund Approved & Authorized',
    descriptionBn: 'Official grant approval finalized by Accounts Administration.',
    estimatedTimeBn: 'Day 19',
    responsibleRoleBn: 'Head of Accounts',
    titleEn: '7. Refund Approved & Authorized',
    descriptionEn: 'Official grant approval finalized by Accounts Administration.',
    estimatedTimeEn: 'Day 19',
    responsibleRoleEn: 'Head of Accounts'
  },
  {
    id: 'issued',
    stepNumber: 8,
    titleBn: '8. Financial Clearance & Payout Queue',
    descriptionBn: 'Disbursement queued for automated electronic fund transfer.',
    estimatedTimeBn: 'Days 19 - 20',
    responsibleRoleBn: 'Finance Department',
    titleEn: '8. Financial Clearance & Payout Queue',
    descriptionEn: 'Disbursement queued for automated electronic fund transfer.',
    estimatedTimeEn: 'Days 19 - 20',
    responsibleRoleEn: 'Finance Department'
  },
  {
    id: 'completed',
    stepNumber: 9,
    titleBn: '9. Disbursement Complete',
    descriptionBn: 'Funds successfully credited to recipient account and case closed.',
    estimatedTimeBn: 'Within 20 Business Days',
    responsibleRoleBn: 'Disbursement System',
    titleEn: '9. Disbursement Complete',
    descriptionEn: 'Funds successfully credited to recipient account and case closed.',
    estimatedTimeEn: 'Within 20 Business Days',
    responsibleRoleEn: 'Disbursement System'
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

/**
 * Calculates review duration, elapsed days, and whether 20 days have expired for auto-cancellation
 */
export function calculateReviewTimeline(submissionDateStr?: string, maxDays = 20) {
  if (!submissionDateStr) {
    return { daysPassed: 0, daysRemaining: maxDays, isExpired: false, percentElapsed: 0 };
  }
  try {
    const subDate = new Date(submissionDateStr);
    const now = new Date();
    const diffTime = Math.max(0, now.getTime() - subDate.getTime());
    const daysPassed = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const daysRemaining = Math.max(0, maxDays - daysPassed);
    const isExpired = daysPassed >= maxDays;
    const percentElapsed = Math.min(100, Math.round((daysPassed / maxDays) * 100));
    return { daysPassed, daysRemaining, isExpired, percentElapsed };
  } catch {
    return { daysPassed: 0, daysRemaining: maxDays, isExpired: false, percentElapsed: 0 };
  }
}
