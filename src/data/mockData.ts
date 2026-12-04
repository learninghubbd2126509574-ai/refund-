import { RefundRequest, User } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-admin-1',
    firstName: 'Mostafa',
    lastName: 'Kamal',
    fullName: 'Mostafa Kamal (Super Admin)',
    whatsapp: '01700000001',
    email: 'admin@unityearning.com',
    studentId: 'ADM-001',
    address: 'Head Office, Banani, Dhaka',
    role: 'admin',
    password: '4012',
    createdAt: '2025-01-01'
  }
];

export const INITIAL_REQUESTS: RefundRequest[] = [
  {
    id: 'UE-REF-89241',
    userId: 'usr-demo-1',
    studentId: '1827271',
    studentName: 'Md. Ariful Islam',
    fullName: 'Md. Ariful Islam',
    whatsapp: '01712345678',
    email: 'ariful@gmail.com',
    courseName: 'Digital Marketing & Affiliate Program',
    joiningDate: '2026-08-01',
    durationWorked: '15 Days',
    teamLeaderName: 'Mostafa Kamal',
    teamLeaderWhatsapp: '01700000001',
    hasWorked: 'yes',
    amount: 5990,
    paidAmount: 5990,
    paidMethod: 'bkash',
    paymentTransactionId: 'TXN8N29XKL90',
    studentIdBalance: 0,
    emergencyContact: '01700000000',
    reasonCategory: 'Personal & Family Circumstances',
    reasonDetail: 'Due to unavoidable family obligations, I am unable to continue regular sessions and request a refund under institutional policy.',
    handwrittenApplicationUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
    payoutMethod: 'bkash',
    payoutAccount: '01712345678',
    status: 'pending',
    currentStageId: 'submitted',
    submissionDate: '2026-08-26',
    lastUpdatedDate: '2026-08-26',
    stageLogs: [
      {
        id: 'log-1',
        stageId: 'submitted',
        status: 'passed',
        reviewedBy: 'System Automation',
        reviewerRoleBn: 'System',
        timestamp: '2026-08-26',
        notes: 'Student refund application logged and verified in system.'
      }
    ],
    internalNotes: []
  },
  {
    id: 'UE-REF-45210',
    userId: 'usr-demo-2',
    studentId: '1928301',
    studentName: 'Rafsan Ahmed',
    fullName: 'Rafsan Ahmed',
    whatsapp: '01898765432',
    email: 'rafsan@gmail.com',
    courseName: 'Graphics & UI Design',
    joiningDate: '2026-08-05',
    durationWorked: '20 Days',
    teamLeaderName: 'Kamal Hossain',
    teamLeaderWhatsapp: '01800000002',
    hasWorked: 'yes',
    amount: 3500,
    paidAmount: 3500,
    paidMethod: 'nagad',
    paymentTransactionId: 'NGD4412PQA11',
    studentIdBalance: 0,
    emergencyContact: '01800000000',
    reasonCategory: 'Schedule & Timing Conflict',
    reasonDetail: 'Work shift changes prevent attendance during scheduled live training hours.',
    handwrittenApplicationUrl: 'https://images.unsplash.com/photo-1583521214690-73421a1829a9?auto=format&fit=crop&w=800&q=80',
    payoutMethod: 'nagad',
    payoutAccount: '01898765432',
    status: 'in_review',
    currentStageId: 'team_leader_review',
    submissionDate: '2026-08-25',
    lastUpdatedDate: '2026-08-25',
    stageLogs: [
      {
        id: 'log-1',
        stageId: 'submitted',
        status: 'passed',
        reviewedBy: 'System Automation',
        reviewerRoleBn: 'System',
        timestamp: '2026-08-25',
        notes: 'Student refund request submitted.'
      },
      {
        id: 'log-2',
        stageId: 'team_leader_review',
        status: 'passed',
        reviewedBy: 'TL Mostafa',
        reviewerRoleBn: 'Team Leader',
        timestamp: '2026-08-25',
        notes: 'Initial attendance and trainer logs verified by Team Leader.'
      }
    ],
    internalNotes: []
  }
];

const CURRENT_USER_KEY = 'ue_refund_portal_current_user_v2';

export function loadCurrentUser(): User | null {
  try {
    const saved = localStorage.getItem(CURRENT_USER_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error(e);
  }
  return null;
}

export function saveCurrentUser(user: User | null) {
  try {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  } catch (e) {
    console.error(e);
  }
}
