import React, { useState, useEffect } from 'react';
import { User, RefundRequest, StageId, RequestStatus, AppSettings } from '../types';
import { REFUND_STAGES, STAGE_ORDER, getStageDetails, calculateReviewTimeline } from '../data/stages';
import { DEFAULT_LOGO_URL } from '../lib/firebase';
import { compressImageFile } from '../utils/imageCompressor';
import { getYouTubeVideoId } from './SupportVideoModal';
import {
  LayoutDashboard,
  Clock,
  CheckCircle2,
  XCircle,
  DollarSign,
  Search,
  UserCheck,
  UserPlus,
  Settings,
  LogOut,
  FileText,
  ArrowRight,
  Check,
  AlertCircle,
  CreditCard,
  Users,
  Eye,
  EyeOff,
  ExternalLink,
  Youtube,
  Play,
  Save,
  KeyRound,
  Trash2,
  Phone,
  X,
  Receipt,
  Image as ImageIcon,
  UploadCloud,
  RotateCcw
} from 'lucide-react';
import { ApplicationDetailsModal } from './ApplicationDetailsModal';

interface AdminDashboardProps {
  currentUser: User;
  requests: RefundRequest[];
  users: User[];
  appSettings?: AppSettings;
  onUpdateRequest: (updated: RefundRequest) => void;
  onUpdateUser: (updated: User) => void;
  onDeleteUser?: (userId: string) => void;
  onUpdateAppSettings?: (settings: AppSettings) => Promise<void>;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  requests,
  users,
  appSettings,
  onUpdateRequest,
  onUpdateUser,
  onDeleteUser,
  onUpdateAppSettings,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<string>('pending');
  const [zoomedImageUrl, setZoomedImageUrl] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState<RefundRequest | null>(null);

  // Application Details View Modal State
  const [isApplicationDetailsModalOpen, setIsApplicationDetailsModalOpen] = useState(false);
  const [detailsModalRequest, setDetailsModalRequest] = useState<RefundRequest | null>(null);

  // Change Password Modal State
  const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  const [targetUserForPassword, setTargetUserForPassword] = useState<User | null>(null);
  const [newPasswordValue, setNewPasswordValue] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Delete User Modal State
  const [deleteUserModalOpen, setDeleteUserModalOpen] = useState(false);
  const [targetUserForDelete, setTargetUserForDelete] = useState<User | null>(null);

  // User Details Modal Password View
  const [showUserPasswordInModal, setShowUserPasswordInModal] = useState(false);

  // Notification Toast
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4500);
  };

  // App Settings, Logo & YouTube Video Configuration State
  const [logoUrlInput, setLogoUrlInput] = useState(appSettings?.logoUrl || DEFAULT_LOGO_URL);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [videoUrlInput, setVideoUrlInput] = useState(appSettings?.supportVideoUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const [videoTitleInput, setVideoTitleInput] = useState(appSettings?.supportVideoTitle || 'Official Refund Application & Tracking Guide');
  const [telegramUrlInput, setTelegramUrlInput] = useState(appSettings?.telegramUrl || 'https://t.me/unityearning12');
  const [supportEmailInput, setSupportEmailInput] = useState(appSettings?.supportEmail || 'unityearning13@gmail.com');
  const [helplineInput, setHelplineInput] = useState(appSettings?.officialHelpline || '+880 1700-000000');
  const [maxDaysInput, setMaxDaysInput] = useState(appSettings?.maxReviewDays || 20);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  useEffect(() => {
    if (appSettings) {
      if (appSettings.logoUrl) setLogoUrlInput(appSettings.logoUrl);
      if (appSettings.supportVideoUrl) setVideoUrlInput(appSettings.supportVideoUrl);
      if (appSettings.supportVideoTitle) setVideoTitleInput(appSettings.supportVideoTitle);
      if (appSettings.telegramUrl) setTelegramUrlInput(appSettings.telegramUrl);
      if (appSettings.supportEmail) setSupportEmailInput(appSettings.supportEmail);
      if (appSettings.officialHelpline) setHelplineInput(appSettings.officialHelpline);
      if (appSettings.maxReviewDays) setMaxDaysInput(appSettings.maxReviewDays);
    }
  }, [appSettings]);

  const persistAppSettings = async (overrideLogoUrl?: string) => {
    setIsSavingSettings(true);
    try {
      const updated: AppSettings = {
        id: 'general_config',
        logoUrl: (overrideLogoUrl !== undefined ? overrideLogoUrl : logoUrlInput).trim() || DEFAULT_LOGO_URL,
        supportVideoUrl: videoUrlInput.trim() || 'https://www.youtube.com',
        supportVideoTitle: videoTitleInput.trim() || 'Official Refund Application & Tracking Guide',
        telegramUrl: telegramUrlInput.trim() || 'https://t.me/unityearning12',
        supportEmail: supportEmailInput.trim() || 'unityearning13@gmail.com',
        officialHelpline: helplineInput.trim() || '+880 1700-000000',
        maxReviewDays: Number(maxDaysInput) || 20,
        lastUpdated: new Date().toISOString().split('T')[0]
      };
      if (onUpdateAppSettings) {
        await onUpdateAppSettings(updated);
      }
      setSaveSuccessMsg(true);
      setTimeout(() => setSaveSuccessMsg(false), 4000);
      showToast('Settings, logo, and video configuration saved successfully.', 'success');
    } catch (err) {
      console.error('Error saving settings:', err);
      showToast('Failed to save settings. Please try again.', 'error');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleSaveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await persistAppSettings();
  };

  const handleLogoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingLogo(true);
    try {
      const compressedDataUrl = await compressImageFile(file, 400, 0.85);
      setLogoUrlInput(compressedDataUrl);
      await persistAppSettings(compressedDataUrl);
    } catch (err) {
      console.error('Logo upload failed:', err);
      showToast('Could not process logo image. Please try another image.', 'error');
    } finally {
      setIsUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleResetDefaultLogo = async () => {
    setLogoUrlInput(DEFAULT_LOGO_URL);
    await persistAppSettings(DEFAULT_LOGO_URL);
  };

  // Auto-Progression Cron logic (20-day policy threshold)
  useEffect(() => {
    if (currentUser.role !== 'admin') return;

    requests.forEach(req => {
      if (['approved', 'issued', 'completed', 'rejected'].includes(req.status)) return;
      if (!req.submissionDate) return;

      const submitTime = new Date(req.submissionDate).getTime();
      const now = Date.now();
      const daysElapsed = (now - submitTime) / (1000 * 3600 * 24);

      let targetStage: StageId = req.currentStageId;
      let targetStatus: RequestStatus = req.status;
      let isRejected = false;

      if (daysElapsed >= 20) {
        targetStage = 'policy_team_review';
        targetStatus = 'rejected';
        isRejected = true;
      } else if (daysElapsed >= 14) {
        targetStage = 'policy_team_review';
      } else if (daysElapsed >= 7) {
        targetStage = 'refund_manager_review';
      } else if (daysElapsed >= 3) {
        targetStage = 'hsl_review';
      } else if (daysElapsed >= 1) {
        targetStage = 'stl_review';
      }

      if (targetStage !== req.currentStageId || targetStatus !== req.status) {
        const nowStr = new Date().toISOString().split('T')[0];
        const updatedReq: RefundRequest = {
          ...req,
          currentStageId: targetStage,
          status: targetStatus,
          lastUpdatedDate: nowStr,
          stageLogs: [
            ...(req.stageLogs || []),
            {
              id: `log-auto-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
              stageId: targetStage,
              status: isRejected ? 'rejected' : 'in_progress',
              reviewedBy: 'System Auto-Policy Audit',
              reviewerRoleBn: '20-Day Policy Audit Committee',
              timestamp: `${nowStr} (Auto Updated)`,
              notes: isRejected
                ? 'Application Declined: Following a thorough evaluation by our internal Audit and Policy Committee, your refund application has been declined as no verifiable qualifying grounds were established within the 20-business-day review window.'
                : 'Application automatically advanced to the next verification stage.'
            }
          ]
        };
        if (isRejected) {
          updatedReq.rejectionReason = 'Following a thorough evaluation by our internal Audit and Policy Committee, your refund application has been declined. Under institutional policy terms, no verifiable qualifying grounds were established for your request within the 20-business-day review window.';
          updatedReq.rejectedBy = 'System Auto-Policy Audit';
          updatedReq.rejectedRoleBn = '20-Day Policy Audit Committee';
          updatedReq.rejectedDate = `${nowStr} (Auto-Cancelled)`;
        }

        setTimeout(() => {
          onUpdateRequest(updatedReq);
        }, 100);
      }
    });
  }, [requests, currentUser.role, onUpdateRequest]);

  // Action Modals State
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');
  const [internalNoteInput, setInternalNoteInput] = useState('');

  // Payout Issue State
  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [transactionIdInput, setTransactionIdInput] = useState('');
  const [payoutSlipNoteInput, setPayoutSlipNoteInput] = useState('');

  // User Details Modal
  const [selectedUserForDetails, setSelectedUserForDetails] = useState<User | null>(null);

  // Metrics
  const totalCount = requests.length;
  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const inReviewCount = requests.filter(r => r.status === 'in_review').length;
  const approvedCount = requests.filter(r => r.status === 'approved').length;
  const rejectedCount = requests.filter(r => r.status === 'rejected').length;
  const completedCount = requests.filter(r => r.status === 'completed' || r.status === 'issued').length;
  const totalRefundedAmount = requests
    .filter(r => r.status === 'completed' || r.status === 'issued')
    .reduce((sum, r) => sum + r.amount, 0);

  // Pending Registrations Metrics
  const pendingUsers = users.filter(u => u.status === 'pending');
  const pendingUsersCount = pendingUsers.length;

  // Approved Students Metrics
  const approvedStudents = users.filter(u => u.status === 'approved' && (u.role === 'student' || !u.role));
  const approvedStudentsCount = approvedStudents.length;
  const [approvedStudentSearch, setApprovedStudentSearch] = useState('');

  // User Management Actions
  const handleAcceptUser = (user: User) => {
    const updated = { ...user, status: 'approved' as const };
    onUpdateUser(updated);
    if (selectedUserForDetails?.id === user.id) {
      setSelectedUserForDetails(updated);
    }
    showToast(`${user.fullName}'s registration has been approved and added to Approved Students.`, 'success');
  };

  const handleRejectUser = (user: User) => {
    const updated = { ...user, status: 'rejected' as const };
    onUpdateUser(updated);
    if (selectedUserForDetails?.id === user.id) {
      setSelectedUserForDetails(updated);
    }
    showToast(`${user.fullName}'s registration has been declined.`, 'error');
  };

  const handleOpenChangePasswordModal = (user: User) => {
    setTargetUserForPassword(user);
    setNewPasswordValue(user.password || '');
    setShowNewPassword(false);
    setPasswordError('');
    setChangePasswordModalOpen(true);
  };

  const handleSaveNewPasswordSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!targetUserForPassword) return;
    if (!newPasswordValue.trim() || newPasswordValue.trim().length < 6) {
      setPasswordError('Password must be at least 6 characters long.');
      return;
    }

    const updated = { ...targetUserForPassword, password: newPasswordValue.trim() };
    onUpdateUser(updated);
    if (selectedUserForDetails?.id === targetUserForPassword.id) {
      setSelectedUserForDetails(updated);
    }
    setChangePasswordModalOpen(false);
    showToast(`Password for ${targetUserForPassword.fullName} updated successfully.`, 'success');
  };

  const handleOpenDeleteUserModal = (user: User) => {
    setTargetUserForDelete(user);
    setDeleteUserModalOpen(true);
  };

  const handleConfirmDeleteUserSubmit = () => {
    if (!targetUserForDelete) return;
    const userName = targetUserForDelete.fullName;
    if (onDeleteUser) {
      onDeleteUser(targetUserForDelete.id);
    }
    if (selectedUserForDetails?.id === targetUserForDelete.id) {
      setSelectedUserForDetails(null);
    }
    setDeleteUserModalOpen(false);
    setTargetUserForDelete(null);
    showToast(`${userName}'s account record has been permanently deleted.`, 'error');
  };

  // Filter requests based on tab & search
  const filteredRequests = requests.filter((req) => {
    if (activeTab === 'pending' && req.status !== 'pending') return false;
    if (activeTab === 'in_review' && req.status !== 'in_review') return false;
    if (activeTab === 'approved' && req.status !== 'approved') return false;
    if (activeTab === 'rejected' && req.status !== 'rejected') return false;
    if (activeTab === 'completed' && req.status !== 'completed' && req.status !== 'issued') return false;

    if (methodFilter !== 'all' && req.payoutMethod !== methodFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        req.id.toLowerCase().includes(q) ||
        req.fullName.toLowerCase().includes(q) ||
        req.studentId.toLowerCase().includes(q) ||
        req.whatsapp.includes(q)
      );
    }
    return true;
  });

  // Handle Advance to Next Stage
  const handleAdvanceStage = (req: RefundRequest) => {
    const currentIdx = STAGE_ORDER.indexOf(req.currentStageId);
    if (currentIdx < STAGE_ORDER.length - 1) {
      const nextStageId = STAGE_ORDER[currentIdx + 1];
      const nextStageDef = getStageDetails(nextStageId);
      const nowStr = new Date().toISOString().split('T')[0];

      let newStatus: RequestStatus = 'in_review';
      if (nextStageId === 'approved') newStatus = 'approved';
      if (nextStageId === 'issued') newStatus = 'issued';
      if (nextStageId === 'completed') newStatus = 'completed';

      const updatedLog = {
        id: `log-${Date.now()}`,
        stageId: nextStageId,
        status: 'passed' as const,
        reviewedBy: currentUser.fullName,
        reviewerRoleBn: currentUser.role === 'admin' ? 'Super Admin' : 'Reviewer',
        timestamp: `${nowStr} (Approved)`,
        notes: `${nextStageDef?.titleEn || nextStageDef?.titleBn} completed.`
      };

      const updatedReq: RefundRequest = {
        ...req,
        currentStageId: nextStageId,
        status: newStatus,
        lastUpdatedDate: nowStr,
        stageLogs: [...req.stageLogs, updatedLog]
      };

      onUpdateRequest(updatedReq);
      setSelectedRequest(updatedReq);
    }
  };

  // Handle Start Review
  const handleStartReview = (req: RefundRequest) => {
    const nowStr = new Date().toISOString().split('T')[0];
    const updatedReq: RefundRequest = {
      ...req,
      status: 'in_review',
      currentStageId: req.currentStageId === 'submitted' ? 'team_leader_review' : req.currentStageId,
      lastUpdatedDate: nowStr,
      stageLogs: [
        ...req.stageLogs,
        {
          id: `log-${Date.now()}`,
          stageId: 'team_leader_review',
          status: 'in_progress',
          reviewedBy: currentUser.fullName,
          reviewerRoleBn: 'Reviewer',
          timestamp: `${nowStr} (Started)`,
          notes: 'Initial departmental review initiated.'
        }
      ]
    };
    onUpdateRequest(updatedReq);
    setSelectedRequest(updatedReq);
  };

  // Handle Direct Approve
  const handleDirectApprove = (req: RefundRequest) => {
    const nowStr = new Date().toISOString().split('T')[0];
    const updatedReq: RefundRequest = {
      ...req,
      status: 'approved',
      currentStageId: 'approved',
      lastUpdatedDate: nowStr,
      stageLogs: [
        ...req.stageLogs,
        {
          id: `log-${Date.now()}`,
          stageId: 'approved',
          status: 'passed',
          reviewedBy: currentUser.fullName,
          reviewerRoleBn: 'Head of Accounts & Management',
          timestamp: nowStr,
          notes: 'Refund request officially approved for disbursement.'
        }
      ]
    };
    onUpdateRequest(updatedReq);
    setSelectedRequest(updatedReq);
  };

  // Handle Reject Submit
  const handleRejectSubmit = () => {
    if (!selectedRequest) return;
    if (!rejectionReasonInput.trim()) return;

    const nowStr = new Date().toISOString().split('T')[0];
    const updatedReq: RefundRequest = {
      ...selectedRequest,
      status: 'rejected',
      lastUpdatedDate: nowStr,
      rejectionReason: rejectionReasonInput.trim(),
      rejectedBy: currentUser.fullName,
      rejectedRoleBn: currentUser.role === 'admin' ? 'Super Admin' : 'Review Committee',
      rejectedDate: `${nowStr} (Declined)`,
      stageLogs: [
        ...selectedRequest.stageLogs,
        {
          id: `log-${Date.now()}`,
          stageId: selectedRequest.currentStageId,
          status: 'rejected',
          reviewedBy: currentUser.fullName,
          reviewerRoleBn: 'Review Panel',
          timestamp: nowStr,
          notes: `Application declined: ${rejectionReasonInput.trim()}`
        }
      ]
    };

    onUpdateRequest(updatedReq);
    setSelectedRequest(updatedReq);
    setRejectModalOpen(false);
    setRejectionReasonInput('');
  };

  // Handle Issue Payout Submit
  const handleIssuePayoutSubmit = () => {
    if (!selectedRequest) return;
    const nowStr = new Date().toISOString().split('T')[0];
    const txn = transactionIdInput.trim() || `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`;

    const updatedReq: RefundRequest = {
      ...selectedRequest,
      status: 'completed',
      currentStageId: 'completed',
      lastUpdatedDate: nowStr,
      transactionId: txn,
      paidDate: `${nowStr}`,
      payoutSlipNote: payoutSlipNoteInput.trim() || 'Disbursement sent to designated payout account.',
      stageLogs: [
        ...selectedRequest.stageLogs,
        {
          id: `log-issue-${Date.now()}`,
          stageId: 'issued',
          status: 'passed',
          reviewedBy: currentUser.fullName,
          reviewerRoleBn: 'Finance Team',
          timestamp: nowStr,
          notes: `Disbursement issued: TrxID: ${txn}`
        },
        {
          id: `log-comp-${Date.now()}`,
          stageId: 'completed',
          status: 'passed',
          reviewedBy: 'System Admin',
          reviewerRoleBn: 'System',
          timestamp: nowStr,
          notes: 'Refund payout workflow completed.'
        }
      ]
    };

    onUpdateRequest(updatedReq);
    setSelectedRequest(updatedReq);
    setIssueModalOpen(false);
    setTransactionIdInput('');
    setPayoutSlipNoteInput('');
  };

  // Add Internal Note
  const handleAddInternalNote = () => {
    if (!selectedRequest || !internalNoteInput.trim()) return;
    const newNote = {
      id: `note-${Date.now()}`,
      author: currentUser.fullName,
      text: internalNoteInput.trim(),
      timestamp: new Date().toLocaleString('en-US')
    };

    const updatedReq: RefundRequest = {
      ...selectedRequest,
      internalNotes: [...(selectedRequest.internalNotes || []), newNote]
    };

    onUpdateRequest(updatedReq);
    setSelectedRequest(updatedReq);
    setInternalNoteInput('');
  };

  const navItems = [
    { id: 'pending', label: 'Pending Refunds', icon: Clock, count: pendingCount },
    { id: 'all', label: 'All Refund Requests', icon: FileText, count: totalCount },
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, count: totalCount },
    { id: 'pending_requests', label: 'Pending Registrations', icon: UserPlus, count: pendingUsersCount },
    { id: 'approved_students', label: 'Approved Students', icon: UserCheck, count: approvedStudentsCount },
    { id: 'in_review', label: 'In Review', icon: Clock, count: inReviewCount },
    { id: 'approved', label: 'Approved Refunds', icon: CheckCircle2, count: approvedCount },
    { id: 'rejected', label: 'Declined Refunds', icon: XCircle, count: rejectedCount },
    { id: 'completed', label: 'Completed Refunds', icon: Check, count: completedCount },
    { id: 'support_video', label: 'YouTube Video & Logo', icon: Youtube },
    { id: 'users', label: 'All Users & Staff', icon: Users, count: users.length },
    { id: 'settings', label: 'Brand & Settings', icon: Settings },
  ];

  const approvedStudentsFiltered = approvedStudents.filter(u => {
    if (!approvedStudentSearch.trim()) return true;
    const q = approvedStudentSearch.toLowerCase().trim();
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.studentId?.toLowerCase().includes(q) ||
      u.whatsapp?.includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  });

  const activeLogo = logoUrlInput || appSettings?.logoUrl || DEFAULT_LOGO_URL;

  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-900 flex flex-col md:flex-row text-left">

      {/* ================= ADMIN NAVIGATION (DESKTOP SIDEBAR & MOBILE HORIZONTAL TABS) ================= */}
      <aside className="w-full md:w-64 bg-zinc-950 text-zinc-300 border-b md:border-b-0 md:border-r border-zinc-800 flex flex-col shrink-0">

        {/* Admin Brand */}
        <div className="px-4 py-4 border-b border-zinc-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white border border-zinc-700 overflow-hidden flex items-center justify-center shrink-0">
              <img
                src={activeLogo}
                alt="Unity Earning Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white leading-tight truncate">
                Unity Earning Admin
              </div>
              <div className="text-[11px] text-zinc-400 truncate">
                {currentUser.fullName}
              </div>
            </div>
          </div>

          <button
            id="admin-mobile-logout-btn"
            onClick={onLogout}
            title="Sign Out"
            className="md:hidden p-2 text-rose-400 hover:text-rose-300 hover:bg-zinc-900 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="p-2.5 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto no-scrollbar whitespace-nowrap md:whitespace-normal flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`admin-nav-${item.id}`}
                onClick={() => { setActiveTab(item.id); setSelectedRequest(null); }}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer shrink-0 md:w-full ${
                  isActive
                    ? 'bg-emerald-700 text-white font-semibold'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-zinc-400'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.count !== undefined && (
                  <span className={`text-[11px] px-1.5 py-0.5 rounded font-mono tabular-nums ${
                    isActive ? 'bg-emerald-800 text-emerald-50' : 'bg-zinc-900 text-zinc-400'
                  }`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Desktop Sidebar Logout */}
        <div className="hidden md:block p-3 border-t border-zinc-800">
          <button
            id="admin-sidebar-logout-btn"
            onClick={onLogout}
            className="w-full h-9 flex items-center gap-2.5 px-3 rounded-lg text-xs font-medium text-rose-400 hover:bg-zinc-900 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ================= MAIN CONTENT AREA ================= */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto min-w-0">

        {/* Top Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-zinc-200">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-zinc-950 tracking-tight">
              {navItems.find(i => i.id === activeTab)?.label || 'Admin Dashboard'}
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              Unity Earning refund requests, student verification, and branding management
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
              <input
                id="admin-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Token ID, name, or phone..."
                className="h-10 pl-9 pr-3 text-xs sm:text-sm rounded-lg border border-zinc-300 bg-white focus:border-zinc-900 focus:outline-none w-56 sm:w-64 transition-colors"
              />
            </div>

            <select
              id="admin-method-filter"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="h-10 px-3 text-xs sm:text-sm rounded-lg border border-zinc-300 bg-white text-zinc-800 font-medium focus:border-zinc-900 focus:outline-none transition-colors"
            >
              <option value="all">All Payment Methods</option>
              <option value="bkash">bKash</option>
              <option value="nagad">Nagad</option>
              <option value="rocket">Rocket</option>
              <option value="binance">Binance</option>
              <option value="bank">Bank</option>
            </select>
          </div>
        </div>

        {/* ================= PENDING REFUND NOTICE BAR ================= */}
        {pendingCount > 0 && activeTab !== 'pending' && (
          <div className="mb-6 bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
              <div>
                <div className="text-sm font-semibold text-zinc-950 flex flex-wrap items-center gap-2">
                  <span>New Refund Applications Received</span>
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200 text-xs font-mono tabular-nums font-medium">
                    {pendingCount} Pending
                  </span>
                </div>
                <p className="text-xs text-zinc-600 mt-0.5">
                  Review submitted payment screenshots, Transaction IDs (TrxID), and handwritten letters to verify requests.
                </p>
              </div>
            </div>
            <button
              onClick={() => { setActiveTab('pending'); setSelectedRequest(null); }}
              className="w-full sm:w-auto h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs transition-colors shrink-0 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>View Pending Refunds ({pendingCount})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Overview KPIs (Shown in dashboard tab) */}
        {activeTab === 'dashboard' && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-zinc-200 bg-white border border-zinc-200 rounded-xl overflow-hidden mb-6">
              <div className="p-4">
                <span className="text-xs text-zinc-500 block mb-1">Total Requests</span>
                <span className="text-2xl font-bold text-zinc-950 font-mono tabular-nums">{totalCount}</span>
              </div>
              <div className="p-4">
                <span className="text-xs text-amber-700 block mb-1">Active / Pending</span>
                <span className="text-2xl font-bold text-amber-700 font-mono tabular-nums">{inReviewCount + pendingCount}</span>
              </div>
              <div className="p-4">
                <span className="text-xs text-zinc-600 block mb-1">Approved</span>
                <span className="text-2xl font-bold text-emerald-700 font-mono tabular-nums">{approvedCount}</span>
              </div>
              <div className="p-4">
                <span className="text-xs text-rose-700 block mb-1">Declined</span>
                <span className="text-2xl font-bold text-rose-700 font-mono tabular-nums">{rejectedCount}</span>
              </div>
              <div className="p-4 col-span-2 lg:col-span-1">
                <span className="text-xs text-emerald-700 block mb-1">Total Disbursed</span>
                <span className="text-xl font-bold text-emerald-700 font-mono tabular-nums">
                  BDT {totalRefundedAmount.toLocaleString('en-US')}
                </span>
              </div>
            </div>

            {/* Quick Brand Logo & YouTube Support Video Card */}
            <div className="mb-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 sm:p-5 rounded-xl bg-white border border-zinc-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full border border-zinc-200 bg-white overflow-hidden shrink-0">
                    <img
                      src={activeLogo}
                      alt="Website Logo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-zinc-900 block">Active Website Brand Logo</span>
                    <span className="text-xs text-zinc-500 block truncate">
                      Displayed beside "Unity Earning" on the header and homepage
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('settings')}
                  className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-colors cursor-pointer shrink-0"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Change Logo</span>
                </button>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-white border border-zinc-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center shrink-0">
                    <Youtube className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-zinc-900">Active Embedded Video</span>
                      <span className="text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded font-medium">
                        Live
                      </span>
                    </div>
                    <div className="text-xs text-zinc-500 font-mono truncate max-w-[220px] mt-0.5">
                      {videoUrlInput || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                  <a
                    href={videoUrlInput || 'https://www.youtube.com'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-initial h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Watch</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <button
                    onClick={() => setActiveTab('support_video')}
                    className="flex-1 sm:flex-initial h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-medium border border-zinc-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>Edit URL</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ================= PENDING REGISTRATIONS REQUESTS TAB ================= */}
        {activeTab === 'pending_requests' ? (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-zinc-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-zinc-950">
                      Pending Registrations
                    </h2>
                    <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 text-xs font-mono tabular-nums font-medium border border-amber-200">
                      {pendingUsers.length} Users
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Verify applicant records, approve accounts, or manage student passwords
                  </p>
                </div>
              </div>
              <div className="text-xs text-zinc-500">
                Approved students can sign in immediately
              </div>
            </div>

            <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between gap-3 bg-zinc-50">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-700" />
                  <h3 className="font-semibold text-zinc-900 text-xs sm:text-sm">
                    Awaiting Approval ({pendingUsers.length})
                  </h3>
                </div>
              </div>

              {pendingUsers.length === 0 ? (
                <div className="p-10 text-center">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3 border border-emerald-200">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-semibold text-zinc-900 mb-1">No Pending Registrations</h4>
                  <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                    All registrations have been processed. New pending student accounts will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-zinc-50 text-zinc-600 font-semibold border-b border-zinc-200">
                      <tr>
                        <th className="py-3 px-4 whitespace-nowrap">Student ID</th>
                        <th className="py-3 px-4 whitespace-nowrap">Name & Address</th>
                        <th className="py-3 px-4 whitespace-nowrap">Contact</th>
                        <th className="py-3 px-4 whitespace-nowrap">Team Leader & Trainer</th>
                        <th className="py-3 px-4 whitespace-nowrap">Password</th>
                        <th className="py-3 px-4 whitespace-nowrap">Status</th>
                        <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {pendingUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-zinc-50/80 transition-colors">
                          <td className="py-3 px-4 whitespace-nowrap font-mono tabular-nums font-semibold text-zinc-900">
                            {u.studentId || 'N/A'}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="font-semibold text-zinc-900 mr-2">{u.fullName}</span>
                            {u.address && (
                              <span className="text-zinc-500">· {u.address}</span>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-mono tabular-nums">
                            <a
                              href={`https://wa.me/${u.whatsapp?.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline text-emerald-700 font-medium inline-flex items-center gap-1 mr-2"
                            >
                              <Phone className="w-3 h-3 text-emerald-700" />
                              <span>{u.whatsapp}</span>
                            </a>
                            <span className="text-zinc-400 font-sans">({u.email})</span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-zinc-600">
                            <span>TL: <strong className="text-zinc-900 font-medium">{u.teamLeaderName || '—'}</strong></span>
                            <span className="mx-1.5 text-zinc-300">|</span>
                            <span>Tr: {u.teamTrainerName || '—'}</span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-zinc-800 px-2 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-[11px]">
                                {u.password ? u.password : '••••••••'}
                              </span>
                              <button
                                onClick={() => handleOpenChangePasswordModal(u)}
                                title="Change Password"
                                className="p-1 rounded hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-medium text-xs">
                              <Clock className="w-3 h-3" />
                              <span>Pending</span>
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  setSelectedUserForDetails(u);
                                  setShowUserPasswordInModal(false);
                                }}
                                className="h-8 px-2.5 rounded-lg bg-white hover:bg-zinc-50 text-zinc-800 font-medium text-xs inline-flex items-center gap-1 border border-zinc-300 transition-colors cursor-pointer"
                                title="View Full Details"
                              >
                                <Eye className="w-3.5 h-3.5 text-zinc-600" />
                                <span>View</span>
                              </button>

                              <button
                                onClick={() => handleAcceptUser(u)}
                                className="h-8 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs inline-flex items-center gap-1 transition-colors cursor-pointer"
                                title="Approve Account"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>

                              <button
                                onClick={() => handleOpenChangePasswordModal(u)}
                                className="h-8 w-8 rounded-lg bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900 border border-zinc-300 inline-flex items-center justify-center transition-colors cursor-pointer"
                                title="Change Password"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => handleOpenDeleteUserModal(u)}
                                className="h-8 w-8 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 inline-flex items-center justify-center transition-colors cursor-pointer"
                                title="Delete Account"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'approved_students' ? (
          /* ================= APPROVED STUDENTS TAB VIEW ================= */
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-zinc-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-zinc-950">
                      Approved Students Directory
                    </h2>
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-xs font-mono tabular-nums font-medium border border-emerald-200">
                      {approvedStudents.length} Students
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Verified student profiles, credentials, and associated refund applications
                  </p>
                </div>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                <input
                  type="text"
                  value={approvedStudentSearch}
                  onChange={(e) => setApprovedStudentSearch(e.target.value)}
                  placeholder="Name, Student ID, or phone..."
                  className="w-full h-9 pl-8 pr-3 text-xs rounded-lg border border-zinc-300 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between gap-3 bg-zinc-50">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <h3 className="font-semibold text-zinc-900 text-xs sm:text-sm">
                    Active Students ({approvedStudents.length})
                  </h3>
                </div>
              </div>

              {approvedStudentsFiltered.length === 0 ? (
                <div className="p-10 text-center">
                  <div className="w-12 h-12 rounded-xl bg-zinc-100 text-zinc-500 flex items-center justify-center mx-auto mb-3 border border-zinc-200">
                    <Users className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-semibold text-zinc-900 mb-1">No Approved Students Found</h4>
                  <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                    {approvedStudentSearch
                      ? 'No student record matched your search query.'
                      : 'Approved student registrations will appear in this list.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-zinc-50 text-zinc-600 font-semibold border-b border-zinc-200">
                      <tr>
                        <th className="py-3 px-4 whitespace-nowrap">Student ID</th>
                        <th className="py-3 px-4 whitespace-nowrap">Name & Address</th>
                        <th className="py-3 px-4 whitespace-nowrap">Contact</th>
                        <th className="py-3 px-4 whitespace-nowrap">Team Leader & Trainer</th>
                        <th className="py-3 px-4 whitespace-nowrap">Password</th>
                        <th className="py-3 px-4 whitespace-nowrap">Refund File</th>
                        <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {approvedStudentsFiltered.map((u) => {
                        const studentRefundReq = requests.find(
                          r => r.studentId === u.studentId || r.whatsapp === u.whatsapp
                        );

                        return (
                          <tr key={u.id} className="hover:bg-zinc-50/80 transition-colors">
                            <td className="py-3 px-4 whitespace-nowrap font-mono tabular-nums font-semibold text-zinc-900">
                              {u.studentId || 'N/A'}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="font-semibold text-zinc-900 mr-2">{u.fullName}</span>
                              {u.address && (
                                <span className="text-zinc-500">· {u.address}</span>
                              )}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap font-mono tabular-nums">
                              <a
                                href={`https://wa.me/${u.whatsapp?.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:underline text-emerald-700 font-medium inline-flex items-center gap-1 mr-2"
                              >
                                <Phone className="w-3 h-3 text-emerald-700" />
                                <span>{u.whatsapp}</span>
                              </a>
                              <span className="text-zinc-400 font-sans">({u.email})</span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap text-zinc-600">
                              <span>TL: <strong className="text-zinc-900 font-medium">{u.teamLeaderName || '—'}</strong></span>
                              <span className="mx-1.5 text-zinc-300">|</span>
                              <span>Tr: {u.teamTrainerName || '—'}</span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-zinc-800 px-2 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-[11px]">
                                  {u.password || '••••••••'}
                                </span>
                                <button
                                  onClick={() => handleOpenChangePasswordModal(u)}
                                  title="Change Password"
                                  className="p-1 rounded hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
                                >
                                  <KeyRound className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              {studentRefundReq ? (
                                <button
                                  onClick={() => {
                                    setSelectedRequest(studentRefundReq);
                                    setActiveTab('all');
                                    setSearchQuery(studentRefundReq.studentId || studentRefundReq.whatsapp || '');
                                  }}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-300 font-medium text-xs font-mono tabular-nums transition-colors cursor-pointer"
                                >
                                  <FileText className="w-3 h-3 text-zinc-600" />
                                  <span>BDT {studentRefundReq.amount} ({studentRefundReq.status})</span>
                                </button>
                              ) : (
                                <span className="text-xs text-zinc-400">No file</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => {
                                    setSelectedUserForDetails(u);
                                    setShowUserPasswordInModal(false);
                                  }}
                                  className="h-8 px-2.5 rounded-lg bg-white hover:bg-zinc-50 text-zinc-800 font-medium text-xs inline-flex items-center gap-1 border border-zinc-300 transition-colors cursor-pointer"
                                  title="View Full Details"
                                >
                                  <Eye className="w-3.5 h-3.5 text-zinc-600" />
                                  <span>View</span>
                                </button>

                                <button
                                  onClick={() => handleOpenChangePasswordModal(u)}
                                  className="h-8 w-8 rounded-lg bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900 border border-zinc-300 inline-flex items-center justify-center transition-colors cursor-pointer"
                                  title="Change Password"
                                >
                                  <KeyRound className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  onClick={() => handleOpenDeleteUserModal(u)}
                                  className="h-8 w-8 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 inline-flex items-center justify-center transition-colors cursor-pointer"
                                  title="Delete Record"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'users' ? (
          /* ================= ALL USERS TAB VIEW ================= */
          <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-50">
              <div>
                <h2 className="font-semibold text-zinc-950 text-base flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-700" />
                  All Registered Students & Officers
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">Complete database directory of user accounts</p>
              </div>

              <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-lg border border-zinc-200 text-xs font-medium">
                <button
                  onClick={() => setUserStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                    userStatusFilter === 'all'
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  All ({users.length})
                </button>
                <button
                  onClick={() => setUserStatusFilter('pending')}
                  className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                    userStatusFilter === 'pending'
                      ? 'bg-amber-600 text-white'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  Pending ({pendingUsers.length})
                </button>
                <button
                  onClick={() => setUserStatusFilter('approved')}
                  className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                    userStatusFilter === 'approved'
                      ? 'bg-emerald-700 text-white'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  Approved ({users.filter(u => u.status === 'approved').length})
                </button>
                <button
                  onClick={() => setUserStatusFilter('rejected')}
                  className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                    userStatusFilter === 'rejected'
                      ? 'bg-rose-700 text-white'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  Declined ({users.filter(u => u.status === 'rejected').length})
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-zinc-50 text-zinc-600 font-semibold border-b border-zinc-200">
                  <tr>
                    <th className="py-3 px-4 whitespace-nowrap">Student ID</th>
                    <th className="py-3 px-4 whitespace-nowrap">Full Name</th>
                    <th className="py-3 px-4 whitespace-nowrap">WhatsApp & Email</th>
                    <th className="py-3 px-4 whitespace-nowrap">Team Leader & Trainer</th>
                    <th className="py-3 px-4 whitespace-nowrap">Password</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {users
                    .filter((u) => {
                      if (userStatusFilter !== 'all' && u.status !== userStatusFilter) return false;
                      if (searchQuery.trim()) {
                        const q = searchQuery.toLowerCase();
                        return (
                          u.fullName.toLowerCase().includes(q) ||
                          u.studentId.toLowerCase().includes(q) ||
                          u.whatsapp.includes(q) ||
                          u.email.toLowerCase().includes(q) ||
                          (u.teamLeaderName && u.teamLeaderName.toLowerCase().includes(q)) ||
                          (u.teamTrainerName && u.teamTrainerName.toLowerCase().includes(q))
                        );
                      }
                      return true;
                    })
                    .map((u) => (
                    <tr key={u.id} className="hover:bg-zinc-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums font-semibold text-zinc-900 whitespace-nowrap">
                        {u.studentId}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-semibold text-zinc-900">{u.fullName}</div>
                        <div className="text-[11px] text-zinc-500">{u.role === 'student' ? 'Student' : 'Official Staff'}</div>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-zinc-700 whitespace-nowrap">
                        <div>{u.whatsapp}</div>
                        <div className="text-[11px] text-zinc-500 font-sans">{u.email}</div>
                      </td>
                      <td className="py-3 px-4 text-zinc-600 whitespace-nowrap">
                        <div>TL: <strong className="text-zinc-900 font-medium">{u.teamLeaderName || '-'}</strong></div>
                        <div className="text-zinc-500">Tr: {u.teamTrainerName || '-'}</div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-zinc-700 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded text-[11px]">
                            {u.password || '••••••'}
                          </span>
                          <button
                            onClick={() => handleOpenChangePasswordModal(u)}
                            title="Change Password"
                            className="p-1 text-zinc-400 hover:text-zinc-900 cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {u.status === 'pending' ? (
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-medium text-xs border border-amber-200">
                            Pending
                          </span>
                        ) : u.status === 'rejected' ? (
                          <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 font-medium text-xs border border-rose-200">
                            Declined
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-medium text-xs border border-emerald-200">
                            Approved
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedUserForDetails(u);
                              setShowUserPasswordInModal(false);
                            }}
                            className="h-8 px-2.5 rounded-lg bg-white hover:bg-zinc-50 text-zinc-800 font-medium text-xs inline-flex items-center gap-1 border border-zinc-300 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-zinc-600" />
                            <span>View</span>
                          </button>
                          {u.status === 'pending' && currentUser.role === 'admin' && (
                            <button
                              onClick={() => handleAcceptUser(u)}
                              className="h-8 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleOpenChangePasswordModal(u)}
                            className="h-8 w-8 rounded-lg bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900 border border-zinc-300 inline-flex items-center justify-center cursor-pointer"
                            title="Change Password"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenDeleteUserModal(u)}
                            className="h-8 w-8 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 inline-flex items-center justify-center cursor-pointer"
                            title="Delete Account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (activeTab === 'settings' || activeTab === 'support_video') ? (
          /* Brand Logo, Embedded YouTube Video & Settings Tab */
          <div className="space-y-6 max-w-5xl">
            {/* Website Logo Management Card */}
            <div className="bg-white rounded-xl border border-zinc-200 p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-zinc-200">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-zinc-950">
                      Website Logo & Brand Emblem
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-600 mt-0.5">
                      Upload a custom logo or paste an image URL. Updates appear live beside "Unity Earning" across the site.
                    </p>
                  </div>
                </div>

                <button
                  id="admin-reset-logo-btn"
                  type="button"
                  onClick={handleResetDefaultLogo}
                  disabled={isSavingSettings}
                  className="h-9 px-3.5 rounded-lg bg-white hover:bg-zinc-50 text-zinc-700 border border-zinc-300 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default Logo</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Live Header Preview */}
                <div className="lg:col-span-5">
                  <span className="block text-xs font-semibold text-zinc-700 mb-2">
                    Live Header Preview
                  </span>
                  <div className="p-4 rounded-xl border border-zinc-200 bg-[#fafafa] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-full border border-zinc-200 bg-white overflow-hidden shrink-0">
                        <img
                          src={activeLogo}
                          alt="Live Brand Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="leading-tight">
                        <span className="font-bold text-sm text-zinc-950 tracking-tight block">
                          Unity Earning
                        </span>
                        <span className="text-[11px] font-medium text-zinc-500 block">
                          Official Refund Portal
                        </span>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Active
                    </span>
                  </div>
                </div>

                {/* Upload & URL Controls */}
                <div className="lg:col-span-7 space-y-3 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="admin-logo-upload-input"
                      className="h-10 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <UploadCloud className="w-4 h-4" />
                      <span>{isUploadingLogo ? 'Uploading Logo...' : 'Upload Logo Image'}</span>
                      <input
                        id="admin-logo-upload-input"
                        type="file"
                        accept="image/*"
                        onChange={handleLogoFileUpload}
                        className="hidden"
                        disabled={isUploadingLogo}
                      />
                    </label>

                    <span className="text-xs text-zinc-500">
                      PNG, JPG, or WEBP (auto-optimized for fast loading)
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Or Paste Direct Logo Image URL
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="admin-logo-url-input"
                        type="text"
                        value={logoUrlInput}
                        onChange={(e) => setLogoUrlInput(e.target.value)}
                        placeholder="/assets/aistudio/... or https://..."
                        className="flex-1 h-10 px-3 rounded-lg border border-zinc-300 font-mono text-xs bg-white focus:border-zinc-900 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => persistAppSettings()}
                        disabled={isSavingSettings}
                        className="h-10 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                      >
                        Apply Logo
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Embedded Video & Support Banner */}
            <div className="bg-white rounded-xl border border-zinc-200 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center shrink-0">
                  <Youtube className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-zinc-950">
                    Embedded Homepage YouTube Video & Support Configuration
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 mt-1 leading-relaxed max-w-2xl">
                    The YouTube link configured here plays directly inside the embedded player on the homepage and in the header tutorial modal.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Form Config Box */}
              <div className="lg:col-span-7 bg-white rounded-xl border border-zinc-200 p-5 sm:p-6">
                <form onSubmit={handleSaveSettings} className="space-y-4 text-xs sm:text-sm">

                  <div>
                    <label className="block font-medium text-zinc-900 mb-1.5">
                      YouTube Video URL <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative">
                      <Youtube className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-rose-600 pointer-events-none" />
                      <input
                        id="admin-support-video-url-input"
                        type="url"
                        value={videoUrlInput}
                        onChange={(e) => setVideoUrlInput(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        required
                        className="w-full h-10 pl-9 pr-3 rounded-lg border border-zinc-300 font-mono text-xs sm:text-sm bg-white focus:border-zinc-900 focus:outline-none transition-colors"
                      />
                    </div>
                    <p className="text-xs text-zinc-500 mt-1">
                      Supports standard <code className="text-zinc-800 bg-zinc-100 px-1 rounded">youtu.be/...</code> or <code className="text-zinc-800 bg-zinc-100 px-1 rounded">youtube.com/watch?v=...</code> links.
                    </p>
                  </div>

                  <div>
                    <label className="block font-medium text-zinc-900 mb-1.5">
                      Video Title / Label
                    </label>
                    <input
                      id="admin-support-video-title-input"
                      type="text"
                      value={videoTitleInput}
                      onChange={(e) => setVideoTitleInput(e.target.value)}
                      placeholder="Official Refund Application & Tracking Guide"
                      className="w-full h-10 px-3 rounded-lg border border-zinc-300 text-xs sm:text-sm bg-white focus:border-zinc-900 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-zinc-900 mb-1.5">
                      Official Telegram Support URL
                    </label>
                    <input
                      id="admin-telegram-url-input"
                      type="url"
                      value={telegramUrlInput}
                      onChange={(e) => setTelegramUrlInput(e.target.value)}
                      placeholder="https://t.me/unityearning12"
                      className="w-full h-10 px-3 rounded-lg border border-zinc-300 font-mono text-xs sm:text-sm bg-white focus:border-zinc-900 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-zinc-900 mb-1.5">
                      Official Support Email
                    </label>
                    <input
                      id="admin-support-email-input"
                      type="email"
                      value={supportEmailInput}
                      onChange={(e) => setSupportEmailInput(e.target.value)}
                      placeholder="unityearning13@gmail.com"
                      className="w-full h-10 px-3 rounded-lg border border-zinc-300 font-mono text-xs sm:text-sm bg-white focus:border-zinc-900 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-zinc-900 mb-1.5">
                      Official Helpline Number
                    </label>
                    <input
                      id="admin-helpline-input"
                      type="text"
                      value={helplineInput}
                      onChange={(e) => setHelplineInput(e.target.value)}
                      placeholder="+880 1700-000000"
                      className="w-full h-10 px-3 rounded-lg border border-zinc-300 font-mono text-xs sm:text-sm bg-white focus:border-zinc-900 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-zinc-900 mb-1.5">
                      Maximum Review Window (Business Days)
                    </label>
                    <input
                      id="admin-max-days-input"
                      type="number"
                      value={maxDaysInput}
                      onChange={(e) => setMaxDaysInput(Number(e.target.value))}
                      className="w-full h-10 px-3 rounded-lg border border-zinc-300 font-mono tabular-nums text-xs sm:text-sm bg-white focus:border-zinc-900 focus:outline-none transition-colors"
                    />
                  </div>

                  {saveSuccessMsg && (
                    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>Logo, embedded YouTube video, and portal settings saved successfully.</span>
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      id="admin-submit-video-btn"
                      type="submit"
                      disabled={isSavingSettings}
                      className="h-10 inline-flex items-center gap-2 px-5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSavingSettings ? 'Saving...' : 'Save Logo & Settings'}</span>
                    </button>

                    <a
                      id="admin-test-video-open-btn"
                      href={videoUrlInput || 'https://www.youtube.com'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-10 inline-flex items-center gap-2 px-4 rounded-lg bg-white hover:bg-zinc-50 text-zinc-800 font-medium text-xs sm:text-sm border border-zinc-300 transition-colors cursor-pointer"
                      title="Open video in new tab"
                    >
                      <Youtube className="w-4 h-4 text-rose-600" />
                      <span>Watch on YouTube</span>
                      <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
                    </a>
                  </div>
                </form>
              </div>

              {/* Live Preview Box */}
              <div className="lg:col-span-5 bg-white rounded-xl border border-zinc-200 p-5 sm:p-6 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-zinc-900 flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5 text-rose-600 fill-current" />
                    Live Embedded Video Preview
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-600 border border-zinc-200">
                    YouTube Embed
                  </span>
                </div>

                <div className="bg-zinc-950 rounded-lg overflow-hidden aspect-video relative flex items-center justify-center border border-zinc-800">
                  {getYouTubeVideoId(videoUrlInput) ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${getYouTubeVideoId(videoUrlInput)}`}
                      title="YouTube Video Preview"
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="p-6 text-center text-zinc-400 space-y-2">
                      <Youtube className="w-10 h-10 text-zinc-600 mx-auto" />
                      <p className="text-xs">Enter a valid YouTube link to preview the live player here.</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-zinc-200 text-xs text-zinc-600 space-y-1">
                  <div className="font-semibold text-zinc-900">Sync Status</div>
                  <div className="font-mono text-[11px] text-zinc-500 truncate">{videoUrlInput}</div>
                  <div className="text-emerald-700 font-medium pt-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Synced live across all devices</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Table of Refund Requests */
          <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-zinc-50 text-zinc-600 font-semibold border-b border-zinc-200">
                  <tr>
                    <th className="py-3 px-4 whitespace-nowrap">ID & Date</th>
                    <th className="py-3 px-4 whitespace-nowrap">Student Info</th>
                    <th className="py-3 px-4 whitespace-nowrap">Payment Proof & TrxID</th>
                    <th className="py-3 px-4 whitespace-nowrap">Handwritten Letter</th>
                    <th className="py-3 px-4 whitespace-nowrap">Reason</th>
                    <th className="py-3 px-4 whitespace-nowrap">Amount & Payout</th>
                    <th className="py-3 px-4 whitespace-nowrap">Current Stage</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredRequests.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="p-10 text-center text-zinc-500">
                        No refund requests found.
                      </td>
                    </tr>
                  ) : (
                    filteredRequests.map((req) => {
                      const stageDef = getStageDetails(req.currentStageId);
                      const isRejected = req.status === 'rejected';
                      const isCompleted = req.status === 'completed';
                      const { daysPassed, isExpired } = calculateReviewTimeline(req.submissionDate, 20);

                      return (
                        <tr
                          key={req.id}
                          className={`hover:bg-zinc-50/80 transition-colors ${
                            selectedRequest?.id === req.id ? 'bg-emerald-50/40' : ''
                          }`}
                        >
                          {/* Request ID & Timeline */}
                          <td className="py-3 px-4 whitespace-nowrap font-mono tabular-nums">
                            <span className="font-semibold text-zinc-900 block">
                              {req.id}
                            </span>
                            <span className="text-[11px] text-zinc-500 block mt-0.5 font-sans">
                              {req.submissionDate}
                            </span>
                            <span className={`inline-block text-[11px] font-sans font-medium px-1.5 py-0.5 rounded mt-1 border ${
                              isExpired && !isCompleted && !isRejected
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-zinc-50 text-zinc-600 border-zinc-200'
                            }`}>
                              {isExpired ? '20 Days Elapsed' : `${daysPassed}/20 Days`}
                            </span>
                          </td>

                          {/* Student Info */}
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-zinc-900">{req.fullName}</span>
                              <button
                                id={`admin-view-sub-${req.id}`}
                                onClick={() => {
                                  setDetailsModalRequest(req);
                                  setIsApplicationDetailsModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-300 font-medium text-[11px] transition-colors cursor-pointer"
                                title="View full submitted application"
                              >
                                <Eye className="w-3 h-3 text-zinc-600" />
                                <span>View</span>
                              </button>
                            </div>
                            <div className="text-[11px] text-zinc-500 font-mono tabular-nums mt-0.5">
                              ID: {req.studentId} · {req.whatsapp}
                            </div>
                            <div className="text-[11px] text-zinc-600 mt-0.5">
                              TL: <strong className="text-zinc-900 font-medium">{req.teamLeaderName || '—'}</strong>
                              {req.teamTrainerName && <span> · Tr: {req.teamTrainerName}</span>}
                            </div>
                          </td>

                          {/* Payment Proof Screenshot & TrxID */}
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200 uppercase">
                                  {req.paidMethod || 'Payment'}
                                </span>
                                <span className="font-mono tabular-nums font-medium text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                  {req.paymentTransactionId || req.transactionId || 'No TrxID'}
                                </span>
                              </div>
                              {req.paymentProofUrl ? (
                                <div className="flex items-center gap-2">
                                  <img
                                    src={req.paymentProofUrl}
                                    alt="Payment Screenshot"
                                    className="w-8 h-8 rounded object-cover border border-zinc-200 cursor-pointer hover:opacity-85"
                                    onClick={() => setZoomedImageUrl(req.paymentProofUrl || null)}
                                    title="Click to zoom screenshot"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setZoomedImageUrl(req.paymentProofUrl || null)}
                                    className="text-[11px] text-emerald-700 hover:text-emerald-800 font-medium hover:underline cursor-pointer"
                                  >
                                    View Screenshot
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[11px] text-zinc-400 block">No screenshot</span>
                              )}
                            </div>
                          </td>

                          {/* Handwritten Application */}
                          <td className="py-3 px-4 whitespace-nowrap">
                            {req.handwrittenApplicationUrl ? (
                              <button
                                onClick={() => {
                                  setDetailsModalRequest(req);
                                  setIsApplicationDetailsModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-medium text-xs transition-colors cursor-pointer"
                                title="View handwritten application letter"
                              >
                                <FileText className="w-3.5 h-3.5 text-emerald-700" />
                                <span>Attached</span>
                              </button>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded bg-zinc-100 text-zinc-500 text-xs">
                                None
                              </span>
                            )}
                          </td>

                          {/* Reason Detail */}
                          <td className="py-3 px-4 max-w-xs">
                            <div className="text-xs text-zinc-700 truncate" title={req.reasonDetail}>
                              {req.reasonDetail || 'No reason provided'}
                            </div>
                          </td>

                          {/* Amount & Method */}
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="font-bold text-zinc-900 font-mono tabular-nums block">
                              BDT {req.amount.toLocaleString('en-US')}
                            </span>
                            <span className="text-[11px] text-zinc-500 block uppercase font-mono tabular-nums mt-0.5">
                              {req.payoutMethod}: {req.payoutAccount}
                            </span>
                          </td>

                          {/* Current Stage */}
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="font-medium text-zinc-900 block">
                              {stageDef?.titleEn || stageDef?.titleBn || req.currentStageId}
                            </span>
                            <span className="text-[11px] text-zinc-500">
                              {stageDef?.responsibleRoleEn || stageDef?.responsibleRoleBn}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-md text-xs font-medium inline-block border ${
                              isRejected
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : isCompleted
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : req.status === 'approved'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}>
                              {isRejected
                                ? 'Declined'
                                : isCompleted
                                ? 'Completed'
                                : req.status === 'issued'
                                ? 'Issued'
                                : req.status === 'approved'
                                ? 'Approved'
                                : 'Active'}
                            </span>
                          </td>

                          {/* Action */}
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                id={`admin-view-details-btn-${req.id}`}
                                onClick={() => {
                                  setDetailsModalRequest(req);
                                  setIsApplicationDetailsModalOpen(true);
                                }}
                                className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-white hover:bg-zinc-50 text-zinc-800 border border-zinc-300 font-medium text-xs transition-colors cursor-pointer"
                                title="View full application"
                              >
                                <Eye className="w-3.5 h-3.5 text-zinc-600" />
                                <span>View</span>
                              </button>

                              <button
                                id={`admin-view-req-${req.id}`}
                                onClick={() => setSelectedRequest(req)}
                                className="h-8 inline-flex items-center gap-1 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs transition-colors cursor-pointer"
                              >
                                <span>Review</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* ================= REQUEST DETAILS & ACTION DRAWER ================= */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-end p-0 sm:p-4">
          <div className="w-full max-w-2xl bg-white h-full sm:h-auto sm:max-h-[92vh] sm:rounded-2xl shadow-lg border border-zinc-200 flex flex-col overflow-hidden text-left">
            {/* Drawer Header */}
            <div className="px-5 py-4 bg-zinc-950 text-white flex items-center justify-between shrink-0 border-b border-zinc-800">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono tabular-nums text-xs font-semibold text-emerald-400">
                    {selectedRequest.id}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                    selectedRequest.status === 'rejected'
                      ? 'bg-rose-600 text-white'
                      : selectedRequest.status === 'completed'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-amber-500 text-zinc-950'
                  }`}>
                    {selectedRequest.status}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-white mt-0.5 truncate">
                  {selectedRequest.fullName} — Refund File
                </h3>
              </div>

              <button
                id="drawer-close-btn"
                onClick={() => setSelectedRequest(null)}
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1 text-xs sm:text-sm">

              {/* Action Controls */}
              <div className="pb-4 border-b border-zinc-200">
                <span className="text-xs font-semibold text-zinc-700 block mb-2.5">
                  Admin Action Controls
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    id="btn-open-details-modal-drawer"
                    onClick={() => {
                      setDetailsModalRequest(selectedRequest);
                      setIsApplicationDetailsModalOpen(true);
                    }}
                    className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Full Application</span>
                  </button>

                  {selectedRequest.status === 'pending' && (
                    <button
                      id="btn-start-review"
                      onClick={() => handleStartReview(selectedRequest)}
                      className="h-9 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs transition-colors cursor-pointer"
                    >
                      Start Review
                    </button>
                  )}

                  {selectedRequest.status !== 'rejected' && selectedRequest.status !== 'completed' && selectedRequest.currentStageId !== 'policy_team_review' && (
                    <button
                      id="btn-advance-stage"
                      onClick={() => handleAdvanceStage(selectedRequest)}
                      className="h-9 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Advance Stage</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {selectedRequest.status !== 'approved' && selectedRequest.status !== 'completed' && selectedRequest.status !== 'rejected' && (
                    <button
                      id="btn-approve-req"
                      onClick={() => handleDirectApprove(selectedRequest)}
                      className="h-9 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve Request</span>
                    </button>
                  )}

                  {(selectedRequest.status === 'approved' || selectedRequest.currentStageId === 'approved') && selectedRequest.status !== 'completed' && (
                    <button
                      id="btn-issue-payout"
                      onClick={() => setIssueModalOpen(true)}
                      className="h-9 px-3 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-medium text-xs inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>Issue Payout</span>
                    </button>
                  )}

                  {selectedRequest.status !== 'rejected' && selectedRequest.status !== 'completed' && (
                    <button
                      id="btn-reject-req"
                      onClick={() => {
                        setRejectionReasonInput('Following institutional review, no verifiable qualifying grounds under our refund policy were established for your application. Your request has been declined accordingly. For further clarification, please contact official support via email or Telegram.');
                        setRejectModalOpen(true);
                      }}
                      className="h-9 px-3 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 font-medium text-xs inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Decline</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Reason Highlight */}
              <div className="pb-4 border-b border-zinc-200 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-zinc-900 font-semibold text-xs flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-emerald-700" />
                    <span>Refund Grounds & Detailed Explanation</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-800 font-medium text-xs border border-zinc-200">
                    {selectedRequest.reasonCategory || 'Standard Refund'}
                  </span>
                </div>
                <p className="text-zinc-800 text-xs sm:text-sm leading-relaxed bg-zinc-50 p-3.5 rounded-lg border border-zinc-200 whitespace-pre-wrap">
                  {selectedRequest.reasonDetail || 'No explanation provided.'}
                </p>
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setDetailsModalRequest(selectedRequest);
                      setIsApplicationDetailsModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View All Submitted Info</span>
                  </button>
                </div>
              </div>

              {/* Admission Payment Proof & TrxID */}
              <div className="pb-4 border-b border-zinc-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-900 font-semibold text-xs flex items-center gap-1.5">
                    <Receipt className="w-4 h-4 text-emerald-700" />
                    <span>Admission Payment Proof & TrxID</span>
                  </span>
                  {selectedRequest.paymentProofUrl && (
                    <button
                      type="button"
                      onClick={() => setZoomedImageUrl(selectedRequest.paymentProofUrl || null)}
                      className="text-emerald-700 hover:text-emerald-800 font-medium text-xs flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Zoom Screenshot</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 border border-zinc-200 rounded-lg overflow-hidden text-xs">
                  <div className="p-3 bg-zinc-50/70">
                    <span className="text-[11px] text-zinc-500 block">Admission Fee Paid</span>
                    <strong className="font-mono tabular-nums font-bold text-zinc-950">
                      BDT {(selectedRequest.paidAmount || selectedRequest.amount || 0).toLocaleString('en-US')}
                    </strong>
                  </div>
                  <div className="p-3 bg-zinc-50/70">
                    <span className="text-[11px] text-zinc-500 block">Payment Method</span>
                    <strong className="uppercase font-semibold text-zinc-900">
                      {selectedRequest.paidMethod || 'Not specified'}
                    </strong>
                  </div>
                  <div className="p-3 bg-emerald-50/60">
                    <span className="text-[11px] text-emerald-800 block">Transaction ID (TrxID)</span>
                    <strong className="font-mono tabular-nums font-bold text-zinc-950 break-all">
                      {selectedRequest.paymentTransactionId || selectedRequest.transactionId || 'Not provided'}
                    </strong>
                  </div>
                </div>

                {selectedRequest.paymentProofUrl ? (
                  <div className="bg-zinc-50 p-2 rounded-lg border border-zinc-200 text-center">
                    <img
                      src={selectedRequest.paymentProofUrl}
                      alt="Payment Screenshot"
                      className="max-h-64 w-full object-contain rounded bg-white cursor-pointer mx-auto"
                      onClick={() => setZoomedImageUrl(selectedRequest.paymentProofUrl || null)}
                      title="Click to inspect full image"
                    />
                    <span className="text-[11px] text-zinc-500 block mt-1.5">
                      Click image to inspect in full screen
                    </span>
                  </div>
                ) : (
                  <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200 text-zinc-500 text-xs">
                    No payment screenshot attached.
                  </div>
                )}
              </div>

              {/* Handwritten Application */}
              <div className="pb-4 border-b border-zinc-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-900 font-semibold text-xs flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-emerald-700" />
                    <span>Handwritten Application Letter</span>
                  </span>
                  {selectedRequest.handwrittenApplicationUrl && (
                    <button
                      type="button"
                      onClick={() => setZoomedImageUrl(selectedRequest.handwrittenApplicationUrl || null)}
                      className="text-emerald-700 hover:text-emerald-800 font-medium text-xs flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Zoom Image</span>
                    </button>
                  )}
                </div>

                {selectedRequest.handwrittenApplicationUrl ? (
                  <div className="bg-zinc-50 p-2 rounded-lg border border-zinc-200 text-center">
                    <img
                      src={selectedRequest.handwrittenApplicationUrl}
                      alt="Handwritten Application"
                      className="max-h-72 w-full object-contain rounded bg-white cursor-pointer mx-auto"
                      onClick={() => setZoomedImageUrl(selectedRequest.handwrittenApplicationUrl || null)}
                      title="Click to inspect full image"
                    />
                  </div>
                ) : (
                  <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-amber-800 text-xs">
                    No handwritten application letter attached.
                  </div>
                )}
              </div>

              {/* 20-Day Review Timeline */}
              {(() => {
                const { daysPassed, daysRemaining, isExpired } = calculateReviewTimeline(selectedRequest.submissionDate, 20);
                return (
                  <div className={`p-4 rounded-xl border text-xs ${
                    isExpired
                      ? 'bg-rose-50/70 border-rose-200 text-zinc-900'
                      : 'bg-amber-50/60 border-amber-200 text-zinc-900'
                  }`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="font-semibold flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-amber-700" />
                        <span>20-Day Review Window & Auto-Policy Tracker</span>
                      </span>
                      <span className={`font-mono tabular-nums font-semibold text-xs px-2 py-0.5 rounded border ${
                        isExpired ? 'bg-rose-100 text-rose-800 border-rose-200' : 'bg-white text-zinc-800 border-zinc-200'
                      }`}>
                        {isExpired ? '20 Days Elapsed (Auto-Decline)' : `${daysPassed} Days Elapsed · ${daysRemaining} Days Left`}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      {isExpired
                        ? 'The 20-business-day review threshold has expired; the application has been auto-declined per institutional policy.'
                        : 'Day 1: Team Leader, Day 2: Senior TL, Days 3–5: HSL review. Applications pending beyond 20 days are automatically closed per institutional policy.'}
                    </p>
                  </div>
                );
              })()}

              {/* Assigned Team Leader & Trainer */}
              <div className="border border-zinc-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between">
                  <span className="text-zinc-900 font-semibold text-xs flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-emerald-700" />
                    <span>Assigned Team Leader & Trainer</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 text-xs">
                  <div className="p-3.5">
                    <span className="text-[11px] text-zinc-500 block mb-0.5">Team Leader (TL)</span>
                    <div className="font-semibold text-zinc-950 text-sm">
                      {selectedRequest.teamLeaderName || 'Not specified'}
                    </div>
                    <div className="mt-1.5 text-zinc-600 flex items-center justify-between gap-2">
                      <span className="font-mono tabular-nums text-xs">{selectedRequest.teamLeaderWhatsapp || 'No number'}</span>
                      {selectedRequest.teamLeaderWhatsapp && (
                        <a
                          href={`https://wa.me/88${selectedRequest.teamLeaderWhatsapp.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-[11px]"
                        >
                          <Phone className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5">
                    <span className="text-[11px] text-zinc-500 block mb-0.5">Team Trainer</span>
                    <div className="font-semibold text-zinc-950 text-sm">
                      {selectedRequest.teamTrainerName || 'Not specified'}
                    </div>
                    <div className="mt-1.5 text-zinc-600 flex items-center justify-between gap-2">
                      <span className="font-mono tabular-nums text-xs">{selectedRequest.teamTrainerWhatsapp || 'No number'}</span>
                      {selectedRequest.teamTrainerWhatsapp && (
                        <a
                          href={`https://wa.me/88${selectedRequest.teamTrainerWhatsapp.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-[11px]"
                        >
                          <Phone className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-4 py-2.5 bg-zinc-50 border-t border-zinc-200 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-zinc-500 block text-[11px]">Joining Date</span>
                    <span className="font-medium text-zinc-900 font-mono tabular-nums">{selectedRequest.joiningDate || '—'}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[11px]">Duration Worked</span>
                    <span className="font-medium text-zinc-900">{selectedRequest.durationWorked || '—'}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[11px]">Completed Tasks</span>
                    <span className="font-medium text-zinc-900">{selectedRequest.hasWorked === 'yes' ? 'Yes' : 'No'}</span>
                  </div>
                </div>
              </div>

              {/* Student Profile Info */}
              <div className="border border-zinc-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-zinc-50 border-b border-zinc-200">
                  <span className="text-zinc-900 font-semibold text-xs">Student Profile</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 text-xs">
                  <div className="p-3">
                    <span className="text-zinc-500 block text-[11px]">Name</span>
                    <span className="font-semibold text-zinc-900 truncate block">{selectedRequest.fullName}</span>
                  </div>
                  <div className="p-3">
                    <span className="text-zinc-500 block text-[11px]">Student ID</span>
                    <span className="font-mono tabular-nums font-semibold text-zinc-900 block">{selectedRequest.studentId}</span>
                  </div>
                  <div className="p-3">
                    <span className="text-zinc-500 block text-[11px]">WhatsApp</span>
                    <span className="font-mono tabular-nums font-semibold text-zinc-900 truncate block">{selectedRequest.whatsapp}</span>
                  </div>
                  <div className="p-3">
                    <span className="text-zinc-500 block text-[11px]">Email</span>
                    <span className="text-zinc-800 truncate block">{selectedRequest.email}</span>
                  </div>
                </div>
              </div>

              {/* Payout Details */}
              <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200">
                <span className="text-zinc-900 font-semibold block text-xs mb-2">Payout Account Details</span>
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="text-xs text-zinc-700 block">Method: <strong className="uppercase font-mono text-zinc-950">{selectedRequest.payoutMethod}</strong></span>
                    <span className="text-xs text-zinc-700 block">Account: <strong className="font-mono tabular-nums text-zinc-950">{selectedRequest.payoutAccount}</strong></span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-zinc-500 block">Refund Amount</span>
                    <span className="text-lg font-bold text-emerald-800 font-mono tabular-nums">
                      BDT {selectedRequest.amount.toLocaleString('en-US')}
                    </span>
                  </div>
                </div>

                {selectedRequest.bankDetails && (
                  <div className="mt-2.5 pt-2.5 border-t border-emerald-200 text-xs space-y-0.5 text-zinc-700">
                    <div>Holder: <strong className="text-zinc-900">{selectedRequest.bankDetails.accountHolderName}</strong></div>
                    <div>Bank: <strong className="text-zinc-900">{selectedRequest.bankDetails.bankName}</strong> (Branch: {selectedRequest.bankDetails.branchName})</div>
                    <div>Routing: <strong className="font-mono tabular-nums text-zinc-900">{selectedRequest.bankDetails.routingNumber}</strong></div>
                  </div>
                )}
              </div>

              {/* 9-Step Progress Visualizer */}
              <div className="border border-zinc-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-zinc-50 border-b border-zinc-200">
                  <span className="font-semibold text-zinc-900 text-xs">9-Step Progress Pipeline</span>
                </div>
                <div className="divide-y divide-zinc-100">
                  {REFUND_STAGES.map((stg) => {
                    const currentIdx = STAGE_ORDER.indexOf(selectedRequest.currentStageId as StageId);
                    const isRejected = selectedRequest.status === 'rejected';
                    const isCompleted = selectedRequest.status === 'completed';

                    let stepStatus: 'completed' | 'active' | 'pending' | 'rejected' = 'pending';

                    if (isRejected && stg.stepNumber - 1 >= (currentIdx !== -1 ? currentIdx : 0)) {
                      stepStatus = stg.stepNumber - 1 === (currentIdx !== -1 ? currentIdx : 0) ? 'rejected' : 'pending';
                    } else if (isCompleted) {
                      stepStatus = 'completed';
                    } else if (stg.stepNumber - 1 < currentIdx) {
                      stepStatus = 'completed';
                    } else if (stg.stepNumber - 1 === currentIdx) {
                      stepStatus = 'active';
                    }

                    return (
                      <div
                        key={stg.id}
                        className={`py-2 px-4 flex items-center justify-between text-xs ${
                          stepStatus === 'active'
                            ? 'bg-amber-50/70 font-semibold text-zinc-950'
                            : stepStatus === 'rejected'
                            ? 'bg-rose-50/70 font-semibold text-rose-900'
                            : stepStatus === 'completed'
                            ? 'text-zinc-900'
                            : 'text-zinc-400'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`w-5 h-5 rounded flex items-center justify-center font-mono tabular-nums text-[11px] font-semibold ${
                            stepStatus === 'completed'
                              ? 'bg-emerald-700 text-white'
                              : stepStatus === 'active'
                              ? 'bg-amber-600 text-white'
                              : stepStatus === 'rejected'
                              ? 'bg-rose-700 text-white'
                              : 'bg-zinc-100 text-zinc-500'
                          }`}>
                            {stg.stepNumber}
                          </span>
                          <span>{stg.titleEn || stg.titleBn}</span>
                        </div>
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                          stepStatus === 'completed'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : stepStatus === 'active'
                            ? 'bg-amber-100 text-amber-900 border-amber-200'
                            : stepStatus === 'rejected'
                            ? 'bg-rose-100 text-rose-800 border-rose-200'
                            : 'bg-zinc-50 text-zinc-500 border-zinc-200'
                        }`}>
                          {stepStatus === 'completed'
                            ? 'Completed'
                            : stepStatus === 'active'
                            ? 'Active Step'
                            : stepStatus === 'rejected'
                            ? 'Declined'
                            : 'Queued'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Internal Notes */}
              <div className="space-y-3">
                <span className="font-semibold text-zinc-900 block text-xs">Internal Audit & Review Notes</span>

                {selectedRequest.internalNotes && selectedRequest.internalNotes.length > 0 && (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedRequest.internalNotes.map((note) => (
                      <div key={note.id} className="p-3 bg-zinc-50 rounded-lg border border-zinc-200 text-xs">
                        <div className="flex items-center justify-between text-zinc-500 text-[11px] mb-1">
                          <strong className="text-zinc-900 font-semibold">{note.author}</strong>
                          <span className="font-mono tabular-nums">{note.timestamp}</span>
                        </div>
                        <p className="text-zinc-700">{note.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    id="admin-internal-note-input"
                    type="text"
                    value={internalNoteInput}
                    onChange={(e) => setInternalNoteInput(e.target.value)}
                    placeholder="Write an internal review note..."
                    className="flex-1 h-10 px-3 text-xs rounded-lg border border-zinc-300 focus:border-zinc-900 focus:outline-none"
                  />
                  <button
                    id="admin-add-note-btn"
                    onClick={handleAddInternalNote}
                    className="h-10 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs transition-colors cursor-pointer shrink-0"
                  >
                    Add Note
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ================= REJECT CONFIRMATION MODAL ================= */}
      {rejectModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-60 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-lg border border-zinc-200 text-left">
            <h3 className="text-base font-bold text-zinc-950 mb-1.5 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-700" />
              <span>Decline Refund Request</span>
            </h3>
            <p className="text-xs text-zinc-600 mb-4">
              Specify the exact reason for declining. The student will see this notice on their dashboard.
            </p>

            <div className="space-y-1.5 mb-3">
              <span className="text-xs font-medium text-zinc-600 block">Quick Reason Templates:</span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setRejectionReasonInput('Following a thorough evaluation by our internal Audit and Policy Committee, your refund application has been declined as no verifiable qualifying grounds were established within the 20-business-day review window.')}
                  className="px-2.5 py-1 text-[11px] font-medium bg-rose-50 text-rose-800 border border-rose-200 rounded-md hover:bg-rose-100 transition-colors text-left cursor-pointer"
                >
                  Insufficient Proof (20-Day Policy Audit)
                </button>
                <button
                  type="button"
                  onClick={() => setRejectionReasonInput('The submitted request falls outside institutional refund eligibility guidelines and exceeded the valid claim period.')}
                  className="px-2.5 py-1 text-[11px] font-medium bg-zinc-100 text-zinc-800 border border-zinc-200 rounded-md hover:bg-zinc-200 transition-colors text-left cursor-pointer"
                >
                  Outside Policy Eligibility
                </button>
              </div>
            </div>

            <textarea
              id="rejection-reason-textarea"
              rows={4}
              required
              value={rejectionReasonInput}
              onChange={(e) => setRejectionReasonInput(e.target.value)}
              placeholder="Provide official reason for declining this request..."
              className="w-full p-3 text-xs sm:text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 focus:outline-none mb-4"
            />

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setRejectModalOpen(false)}
                className="h-9 px-4 rounded-lg border border-zinc-300 text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="confirm-reject-submit-btn"
                onClick={handleRejectSubmit}
                className="h-9 px-4 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-medium cursor-pointer"
              >
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ISSUE PAYOUT MODAL ================= */}
      {issueModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-60 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-lg border border-zinc-200 text-left">
            <h3 className="text-base font-bold text-zinc-950 mb-1.5 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-700" />
              <span>Issue & Complete Payout</span>
            </h3>
            <p className="text-xs text-zinc-600 mb-4">
              Enter transaction details for disbursing <span className="font-mono tabular-nums font-semibold">BDT {selectedRequest.amount}</span> to <strong className="text-zinc-900">{selectedRequest.fullName}</strong>:
            </p>

            <div className="space-y-3 mb-5">
              <div>
                <label className="block text-xs font-medium text-zinc-800 mb-1.5">
                  Payout Transaction ID (TrxID) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="payout-trx-input"
                  type="text"
                  value={transactionIdInput}
                  onChange={(e) => setTransactionIdInput(e.target.value)}
                  placeholder="e.g., TXN-BK-99824190"
                  className="w-full h-10 px-3 text-xs sm:text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-800 mb-1.5">
                  Payout Slip Note
                </label>
                <input
                  id="payout-slip-note-input"
                  type="text"
                  value={payoutSlipNoteInput}
                  onChange={(e) => setPayoutSlipNoteInput(e.target.value)}
                  placeholder="e.g., Sent to personal bKash account"
                  className="w-full h-10 px-3 text-xs sm:text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setIssueModalOpen(false)}
                className="h-9 px-4 rounded-lg border border-zinc-300 text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="confirm-issue-payout-btn"
                onClick={handleIssuePayoutSubmit}
                className="h-9 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium cursor-pointer"
              >
                Complete Payout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= USER DETAILS MODAL ================= */}
      {selectedUserForDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-lg flex flex-col border border-zinc-200 text-left">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 bg-zinc-50 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-zinc-950 leading-tight">
                    Student Registration Details
                  </h2>
                  <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
                    ID: {selectedUserForDetails.studentId} · {selectedUserForDetails.status === 'pending' ? 'Pending Registration' : 'Approved Student'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedUserForDetails(null)}
                className="p-2 rounded-lg hover:bg-zinc-200 text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">

              {/* Status & ID Summary Row */}
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] text-zinc-500 block">Student ID Number</span>
                  <span className="text-lg font-bold font-mono tabular-nums text-zinc-950">{selectedUserForDetails.studentId}</span>
                </div>
                <div>
                  <span className="text-[11px] text-zinc-500 block mb-1">Account Status</span>
                  {selectedUserForDetails.status === 'pending' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 font-medium text-xs border border-amber-200">
                      <Clock className="w-3.5 h-3.5" />
                      Pending Approval
                    </span>
                  ) : selectedUserForDetails.status === 'rejected' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-700 font-medium text-xs border border-rose-200">
                      <XCircle className="w-3.5 h-3.5" />
                      Declined
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-medium text-xs border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approved Student
                    </span>
                  )}
                </div>
              </div>

              {/* Personal & Academic Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 border border-zinc-200 rounded-xl overflow-hidden text-xs">
                <div className="p-3.5 border-b sm:border-r border-zinc-200">
                  <p className="text-zinc-500 mb-0.5">Full Name</p>
                  <p className="text-sm font-semibold text-zinc-950">{selectedUserForDetails.fullName}</p>
                </div>
                <div className="p-3.5 border-b border-zinc-200">
                  <p className="text-zinc-500 mb-0.5">First & Last Name</p>
                  <p className="text-sm font-medium text-zinc-800">
                    {selectedUserForDetails.firstName || '-'} {selectedUserForDetails.lastName || ''}
                  </p>
                </div>
                <div className="p-3.5 border-b sm:border-r border-zinc-200">
                  <p className="text-zinc-500 mb-0.5">WhatsApp Number</p>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold font-mono tabular-nums text-emerald-700">{selectedUserForDetails.whatsapp}</p>
                    <a
                      href={`https://wa.me/${selectedUserForDetails.whatsapp?.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                    >
                      Message
                    </a>
                  </div>
                </div>
                <div className="p-3.5 border-b border-zinc-200">
                  <p className="text-zinc-500 mb-0.5">Email Address</p>
                  <p className="text-sm text-zinc-800 break-all">{selectedUserForDetails.email}</p>
                </div>
                <div className="p-3.5 border-b sm:border-r border-zinc-200">
                  <p className="text-zinc-500 mb-0.5">Team Leader</p>
                  <p className="text-sm font-semibold text-zinc-900">{selectedUserForDetails.teamLeaderName || 'Not provided'}</p>
                </div>
                <div className="p-3.5 border-b border-zinc-200">
                  <p className="text-zinc-500 mb-0.5">Team Trainer</p>
                  <p className="text-sm font-semibold text-zinc-900">{selectedUserForDetails.teamTrainerName || 'Not provided'}</p>
                </div>
                <div className="sm:col-span-2 p-3.5">
                  <p className="text-zinc-500 mb-0.5">Address</p>
                  <p className="text-sm text-zinc-800">{selectedUserForDetails.address || 'Not provided'}</p>
                </div>
              </div>

              {/* Password & Security Section */}
              <div className="border border-amber-200 bg-amber-50/50 rounded-xl p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-amber-700" />
                    <h3 className="text-xs sm:text-sm font-semibold text-zinc-950">Account Security & Password</h3>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedUserForDetails(null);
                      handleOpenChangePasswordModal(selectedUserForDetails);
                    }}
                    className="h-8 inline-flex items-center gap-1 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-colors self-start sm:self-auto cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Change Password</span>
                  </button>
                </div>
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-amber-200">
                  <span className="text-xs text-zinc-500">Registered Password:</span>
                  <span className="font-mono font-semibold text-zinc-950 text-sm">
                    {showUserPasswordInModal ? selectedUserForDetails.password : '••••••••••••'}
                  </span>
                  <button
                    onClick={() => setShowUserPasswordInModal(!showUserPasswordInModal)}
                    className="p-1 text-zinc-500 hover:text-zinc-900 ml-auto cursor-pointer"
                    title={showUserPasswordInModal ? 'Hide' : 'Show password'}
                  >
                    {showUserPasswordInModal ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Uploaded Documents */}
              <div className="border-t border-zinc-200 pt-4">
                <h3 className="text-sm font-semibold text-zinc-900 mb-3">Uploaded Documents & Photos</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-zinc-200 rounded-xl p-3 bg-zinc-50">
                    <p className="text-xs text-zinc-600 font-medium mb-2">NID / Birth Certificate</p>
                    {selectedUserForDetails.nidUrl ? (
                      <img
                        src={selectedUserForDetails.nidUrl}
                        alt="NID"
                        className="w-full h-auto rounded-lg border border-zinc-200 cursor-pointer"
                        referrerPolicy="no-referrer"
                        onClick={() => setZoomedImageUrl(selectedUserForDetails.nidUrl || null)}
                      />
                    ) : (
                      <div className="p-6 text-center text-zinc-400 bg-white rounded-lg border border-dashed border-zinc-300">
                        <p className="text-xs">No image available</p>
                      </div>
                    )}
                  </div>
                  <div className="border border-zinc-200 rounded-xl p-3 bg-zinc-50">
                    <p className="text-xs text-zinc-600 font-medium mb-2">Passport Photo</p>
                    {selectedUserForDetails.photoUrl ? (
                      <img
                        src={selectedUserForDetails.photoUrl}
                        alt="Photo"
                        className="w-full h-auto rounded-lg border border-zinc-200 object-cover aspect-square cursor-pointer"
                        referrerPolicy="no-referrer"
                        onClick={() => setZoomedImageUrl(selectedUserForDetails.photoUrl || null)}
                      />
                    ) : (
                      <div className="p-6 text-center text-zinc-400 bg-white rounded-lg border border-dashed border-zinc-300">
                        <p className="text-xs">No photo available</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Modal Actions Toolbar */}
            <div className="px-5 py-3.5 border-t border-zinc-200 bg-zinc-50 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenDeleteUserModal(selectedUserForDetails)}
                  className="h-9 px-3 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 font-medium text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Data</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedUserForDetails(null);
                    handleOpenChangePasswordModal(selectedUserForDetails);
                  }}
                  className="h-9 px-3 rounded-lg bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 font-medium text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Change Password</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {selectedUserForDetails.status === 'pending' && currentUser.role === 'admin' ? (
                  <>
                    <button
                      onClick={() => {
                        handleRejectUser(selectedUserForDetails);
                        setSelectedUserForDetails(null);
                      }}
                      className="h-9 px-4 rounded-lg bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 font-medium text-xs transition-colors cursor-pointer"
                    >
                      Decline
                    </button>
                    <button
                      onClick={() => {
                        handleAcceptUser(selectedUserForDetails);
                        setSelectedUserForDetails(null);
                      }}
                      className="h-9 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approve Account</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setSelectedUserForDetails(null)}
                    className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= CHANGE PASSWORD MODAL ================= */}
      {changePasswordModalOpen && targetUserForPassword && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-lg border border-zinc-200 text-left">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-950">
                  Change Student Password
                </h3>
                <p className="text-xs text-zinc-500 font-mono tabular-nums">
                  {targetUserForPassword.fullName} (ID: {targetUserForPassword.studentId})
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveNewPasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  WhatsApp: <span className="font-mono tabular-nums font-semibold text-zinc-900">{targetUserForPassword.whatsapp}</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-800 mb-1.5">
                  New Password <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    value={newPasswordValue}
                    onChange={(e) => {
                      setNewPasswordValue(e.target.value);
                      setPasswordError('');
                    }}
                    placeholder="Minimum 6 characters"
                    className="w-full h-10 px-3 pr-10 text-xs sm:text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 focus:outline-none font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordError && (
                  <p className="text-xs text-rose-600 mt-1 font-medium">{passwordError}</p>
                )}
                <p className="text-[11px] text-zinc-500 mt-1.5">
                  The student can immediately sign in using this new password and their registered number.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200">
                <button
                  type="button"
                  onClick={() => setChangePasswordModalOpen(false)}
                  className="h-9 px-4 rounded-lg border border-zinc-300 text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Password</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DELETE USER CONFIRMATION MODAL ================= */}
      {deleteUserModalOpen && targetUserForDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-lg border border-zinc-200 text-left">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center shrink-0">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-950">
                  Delete User Record?
                </h3>
                <p className="text-xs text-rose-700 font-medium">
                  This action cannot be undone
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200 mb-4 text-xs space-y-1 text-zinc-700">
              <p>Student Name: <strong className="text-zinc-950">{targetUserForDelete.fullName}</strong></p>
              <p>Student ID: <strong className="font-mono tabular-nums text-zinc-950">{targetUserForDelete.studentId}</strong></p>
              <p>WhatsApp: <strong className="font-mono tabular-nums text-zinc-950">{targetUserForDelete.whatsapp}</strong></p>
            </div>

            <p className="text-xs text-zinc-600 mb-5">
              Are you sure you want to permanently remove this registration record from the database?
            </p>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteUserModalOpen(false)}
                className="h-9 px-4 rounded-lg border border-zinc-300 text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteUserSubmit}
                className="h-9 px-4 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-medium cursor-pointer inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= FLOATING TOAST NOTIFICATION ================= */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-70 max-w-sm">
          <div className={`p-4 rounded-xl shadow-lg flex items-start gap-3 border text-left ${
            toastMessage.type === 'success'
              ? 'bg-zinc-950 text-white border-emerald-700'
              : toastMessage.type === 'error'
              ? 'bg-rose-950 text-white border-rose-700'
              : 'bg-zinc-950 text-white border-zinc-700'
          }`}>
            <div className="mt-0.5 shrink-0">
              {toastMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : toastMessage.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-400" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-400" />
              )}
            </div>
            <div className="flex-1 text-xs sm:text-sm font-medium leading-snug">
              {toastMessage.text}
            </div>
            <button
              onClick={() => setToastMessage(null)}
              className="text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close toast"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Submitted Application Full Details Modal */}
      <ApplicationDetailsModal
        isOpen={isApplicationDetailsModalOpen}
        request={detailsModalRequest}
        onClose={() => {
          setIsApplicationDetailsModalOpen(false);
          setDetailsModalRequest(null);
        }}
        supportEmail={appSettings?.supportEmail}
        telegramUrl={appSettings?.telegramUrl}
      />

      {/* Zoomed Image Lightbox Modal */}
      {zoomedImageUrl && (
        <div
          className="fixed inset-0 z-70 bg-zinc-950/70 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setZoomedImageUrl(null)}
        >
          <div
            className="bg-white rounded-2xl p-4 max-w-2xl max-h-[90vh] overflow-hidden flex flex-col relative shadow-lg border border-zinc-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-200">
              <span className="text-xs font-semibold text-zinc-900">Attached Document Preview</span>
              <button
                onClick={() => setZoomedImageUrl(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                aria-label="Close"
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
                className="h-9 px-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Full Size</span>
              </a>
              <button
                onClick={() => setZoomedImageUrl(null)}
                className="h-9 px-3.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-medium text-xs cursor-pointer"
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
