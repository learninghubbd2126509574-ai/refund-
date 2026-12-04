import React, { useState, useEffect } from 'react';
import { User, RefundRequest, StageId, RequestStatus, AppSettings } from '../types';
import {
  REFUND_STAGES,
  STAGE_ORDER,
  MAX_REVIEW_DAYS,
  getStageDetails,
  calculateReviewTimeline,
} from '../data/stages';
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

  // Modals State
  const [isApplicationDetailsModalOpen, setIsApplicationDetailsModalOpen] = useState(false);
  const [detailsModalRequest, setDetailsModalRequest] = useState<RefundRequest | null>(null);

  const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  const [targetUserForPassword, setTargetUserForPassword] = useState<User | null>(null);
  const [newPasswordValue, setNewPasswordValue] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const [deleteUserModalOpen, setDeleteUserModalOpen] = useState(false);
  const [targetUserForDelete, setTargetUserForDelete] = useState<User | null>(null);

  const [showUserPasswordInModal, setShowUserPasswordInModal] = useState(false);

  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // App Settings, Logo & YouTube Video State
  const [logoUrlInput, setLogoUrlInput] = useState(appSettings?.logoUrl || DEFAULT_LOGO_URL);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [videoUrlInput, setVideoUrlInput] = useState(appSettings?.supportVideoUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const [videoTitleInput, setVideoTitleInput] = useState(appSettings?.supportVideoTitle || 'Application & Tracking Guide');
  const [telegramUrlInput, setTelegramUrlInput] = useState(appSettings?.telegramUrl || 'https://t.me/unityearning12');
  const [supportEmailInput, setSupportEmailInput] = useState(appSettings?.supportEmail || 'unityearning13@gmail.com');
  const [helplineInput, setHelplineInput] = useState(appSettings?.officialHelpline || '+880 1700-000000');
  const [maxDaysInput, setMaxDaysInput] = useState(appSettings?.maxReviewDays || MAX_REVIEW_DAYS);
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
        supportVideoTitle: videoTitleInput.trim() || 'Application & Tracking Guide',
        telegramUrl: telegramUrlInput.trim() || 'https://t.me/unityearning12',
        supportEmail: supportEmailInput.trim() || 'unityearning13@gmail.com',
        officialHelpline: helplineInput.trim() || '+880 1700-000000',
        maxReviewDays: Number(maxDaysInput) || MAX_REVIEW_DAYS,
        lastUpdated: new Date().toISOString().split('T')[0]
      };
      if (onUpdateAppSettings) {
        await onUpdateAppSettings(updated);
      }
      setSaveSuccessMsg(true);
      setTimeout(() => setSaveSuccessMsg(false), 3500);
      showToast('Brand & portal settings saved.', 'success');
    } catch (err) {
      console.error('Error saving settings:', err);
      showToast('Failed to save settings.', 'error');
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
      showToast('Could not process logo image.', 'error');
    } finally {
      setIsUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleResetDefaultLogo = async () => {
    setLogoUrlInput(DEFAULT_LOGO_URL);
    await persistAppSettings(DEFAULT_LOGO_URL);
  };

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

  const pendingUsers = users.filter(u => u.status === 'pending');
  const pendingUsersCount = pendingUsers.length;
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
    showToast(`${user.fullName} approved.`, 'success');
  };

  const handleRejectUser = (user: User) => {
    const updated = { ...user, status: 'rejected' as const };
    onUpdateUser(updated);
    if (selectedUserForDetails?.id === user.id) {
      setSelectedUserForDetails(updated);
    }
    showToast(`${user.fullName} declined.`, 'error');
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
      setPasswordError('Minimum 6 characters required.');
      return;
    }

    const updated = { ...targetUserForPassword, password: newPasswordValue.trim() };
    onUpdateUser(updated);
    if (selectedUserForDetails?.id === targetUserForPassword.id) {
      setSelectedUserForDetails(updated);
    }
    setChangePasswordModalOpen(false);
    showToast(`Password updated for ${targetUserForPassword.fullName}.`, 'success');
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
    showToast(`${userName} deleted.`, 'error');
  };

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
          notes: 'Refund request approved for disbursement.'
        }
      ]
    };
    onUpdateRequest(updatedReq);
    setSelectedRequest(updatedReq);
  };

  const handleRejectSubmit = () => {
    if (!selectedRequest || !rejectionReasonInput.trim()) return;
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
          notes: `Declined: ${rejectionReasonInput.trim()}`
        }
      ]
    };

    onUpdateRequest(updatedReq);
    setSelectedRequest(updatedReq);
    setRejectModalOpen(false);
    setRejectionReasonInput('');
  };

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
          notes: `Disbursement issued: TrxID ${txn}`
        },
        {
          id: `log-comp-${Date.now()}`,
          stageId: 'completed',
          status: 'passed',
          reviewedBy: 'System Admin',
          reviewerRoleBn: 'System',
          timestamp: nowStr,
          notes: 'Refund payout completed.'
        }
      ]
    };

    onUpdateRequest(updatedReq);
    setSelectedRequest(updatedReq);
    setIssueModalOpen(false);
    setTransactionIdInput('');
    setPayoutSlipNoteInput('');
  };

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
    { id: 'all', label: 'All Refunds', icon: FileText, count: totalCount },
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, count: totalCount },
    { id: 'pending_requests', label: 'Pending Signups', icon: UserPlus, count: pendingUsersCount },
    { id: 'approved_students', label: 'Students', icon: UserCheck, count: approvedStudentsCount },
    { id: 'in_review', label: 'In Review', icon: Clock, count: inReviewCount },
    { id: 'approved', label: 'Approved', icon: CheckCircle2, count: approvedCount },
    { id: 'rejected', label: 'Declined', icon: XCircle, count: rejectedCount },
    { id: 'completed', label: 'Completed', icon: Check, count: completedCount },
    { id: 'support_video', label: 'Video & Logo', icon: Youtube },
    { id: 'users', label: 'All Users', icon: Users, count: users.length },
    { id: 'settings', label: 'Settings', icon: Settings },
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

  const filteredAllUsers = users.filter((u) => {
    if (userStatusFilter !== 'all' && u.status !== userStatusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.studentId.toLowerCase().includes(q) ||
        u.whatsapp.includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeLogo = logoUrlInput || appSettings?.logoUrl || DEFAULT_LOGO_URL;

  const statusTextClass = (status: string) => {
    if (status === 'rejected') return 'text-rose-700';
    if (status === 'completed' || status === 'approved' || status === 'issued') return 'text-emerald-700';
    return 'text-amber-700';
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col md:flex-row text-left">
      {/* ADMIN SIDEBAR / MOBILE TOP STRIP */}
      <aside className="w-full md:w-64 bg-[#0F294A] text-slate-200 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col shrink-0">
        <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
              <img src={activeLogo} alt="Unity Earning Logo" className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white leading-tight truncate">
                Admin Panel
              </div>
              <div className="text-[11px] text-slate-300 truncate">
                {currentUser.fullName}
              </div>
            </div>
          </div>

          <button
            id="admin-mobile-logout-btn"
            onClick={onLogout}
            title="Sign Out"
            className="md:hidden h-9 w-9 inline-flex items-center justify-center text-rose-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="p-2 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto no-scrollbar whitespace-nowrap md:whitespace-normal flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`admin-nav-${item.id}`}
                onClick={() => { setActiveTab(item.id); setSelectedRequest(null); }}
                className={`h-10 md:h-auto flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer shrink-0 md:w-full ${
                  isActive
                    ? 'bg-white text-[#0F294A] font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.count !== undefined && (
                  <span className={`text-[11px] font-mono tabular-nums ${
                    isActive ? 'text-[#0F294A] font-bold' : 'text-slate-400'
                  }`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:block p-3 border-t border-white/10">
          <button
            id="admin-sidebar-logout-btn"
            onClick={onLogout}
            className="w-full h-10 flex items-center gap-2 px-3 rounded-lg text-xs font-semibold text-rose-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto min-w-0">
        {/* Top Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200">
          <h1 className="text-lg sm:text-2xl font-bold text-[#0F294A] tracking-tight">
            {navItems.find(i => i.id === activeTab)?.label || 'Admin Panel'}
          </h1>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                id="admin-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, name, phone..."
                className="h-10 pl-9 pr-3 text-base sm:text-sm rounded-lg border border-slate-300 bg-white focus:border-[#0F294A] w-full sm:w-56 transition-colors"
              />
            </div>

            <select
              id="admin-method-filter"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="h-10 px-3 text-xs sm:text-sm rounded-lg border border-slate-300 bg-white text-slate-800 font-medium focus:border-[#0F294A]"
            >
              <option value="all">All Methods</option>
              <option value="bkash">bKash</option>
              <option value="nagad">Nagad</option>
              <option value="rocket">Rocket</option>
              <option value="binance">Binance</option>
              <option value="bank">Bank</option>
            </select>
          </div>
        </div>

        {/* Pending Notice Strip */}
        {pendingCount > 0 && activeTab !== 'pending' && (
          <div className="mb-5 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="font-semibold text-slate-900">
                {pendingCount} pending refund request{pendingCount > 1 ? 's' : ''} awaiting review
              </span>
            </div>
            <button
              onClick={() => { setActiveTab('pending'); setSelectedRequest(null); }}
              className="w-full sm:w-auto h-9 px-3.5 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <span>Review Pending</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4">
                <span className="text-xs text-slate-500 block mb-1">Total Requests</span>
                <span className="text-2xl font-bold text-[#0F294A] font-mono tabular-nums">{totalCount}</span>
              </div>
              <div className="p-4">
                <span className="text-xs text-amber-700 block mb-1">Active / Pending</span>
                <span className="text-2xl font-bold text-amber-700 font-mono tabular-nums">{inReviewCount + pendingCount}</span>
              </div>
              <div className="p-4">
                <span className="text-xs text-emerald-700 block mb-1">Approved</span>
                <span className="text-2xl font-bold text-emerald-700 font-mono tabular-nums">{approvedCount}</span>
              </div>
              <div className="p-4">
                <span className="text-xs text-rose-700 block mb-1">Declined</span>
                <span className="text-2xl font-bold text-rose-700 font-mono tabular-nums">{rejectedCount}</span>
              </div>
              <div className="p-4 col-span-2 lg:col-span-1">
                <span className="text-xs text-slate-500 block mb-1">Disbursed</span>
                <span className="text-xl font-bold text-[#0F294A] font-mono tabular-nums">
                  BDT {totalRefundedAmount.toLocaleString('en-US')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={activeLogo} alt="Website Logo" className="w-10 h-10 rounded-full border border-slate-200 object-cover shrink-0" />
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[#0F294A] block">Website Logo</span>
                    <span className="text-xs text-slate-500 block truncate">Displayed on portal header</span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('settings')}
                  className="h-9 px-3 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Youtube className="w-5 h-5 text-rose-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[#0F294A] block">Embedded Video</span>
                    <span className="text-xs text-slate-500 font-mono truncate block max-w-[180px] sm:max-w-xs">{videoUrlInput}</span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('support_video')}
                  className="h-9 px-3 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Configure</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PENDING REGISTRATIONS */}
        {activeTab === 'pending_requests' ? (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            {pendingUsers.length === 0 ? (
              <div className="p-10 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-900">No Pending Registrations</h4>
              </div>
            ) : (
              <>
                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-slate-200">
                  {pendingUsers.map((u) => (
                    <div key={u.id} className="p-4 space-y-3 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-950 text-sm">{u.fullName}</div>
                          <div className="font-mono text-slate-500 mt-0.5">ID: {u.studentId || 'N/A'} · {u.whatsapp}</div>
                        </div>
                        <span className="font-semibold text-amber-700">Pending</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => { setSelectedUserForDetails(u); setShowUserPasswordInModal(false); }}
                          className="h-9 rounded-lg border border-slate-300 text-slate-800 font-semibold"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleAcceptUser(u)}
                          className="h-9 rounded-lg bg-emerald-700 text-white font-semibold"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleOpenDeleteUserModal(u)}
                          className="h-9 rounded-lg border border-rose-200 text-rose-700 font-semibold"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">Student ID</th>
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Contact</th>
                        <th className="py-3 px-4">Password</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pendingUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-mono tabular-nums font-semibold">{u.studentId || 'N/A'}</td>
                          <td className="py-3 px-4 font-semibold text-slate-900">{u.fullName}</td>
                          <td className="py-3 px-4 font-mono tabular-nums text-slate-600">{u.whatsapp}</td>
                          <td className="py-3 px-4 font-mono text-slate-700">{u.password || '••••••'}</td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => { setSelectedUserForDetails(u); setShowUserPasswordInModal(false); }}
                                className="h-8 px-2.5 rounded-lg bg-white border border-slate-300 font-medium cursor-pointer"
                              >
                                View
                              </button>
                              <button
                                onClick={() => handleAcceptUser(u)}
                                className="h-8 px-2.5 rounded-lg bg-emerald-700 text-white font-medium cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleOpenDeleteUserModal(u)}
                                className="h-8 w-8 rounded-lg border border-rose-200 text-rose-700 inline-flex items-center justify-center cursor-pointer"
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
              </>
            )}
          </div>
        ) : activeTab === 'approved_students' ? (
          /* APPROVED STUDENTS */
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-sm font-bold text-[#0F294A]">
                Approved Students ({approvedStudents.length})
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={approvedStudentSearch}
                  onChange={(e) => setApprovedStudentSearch(e.target.value)}
                  placeholder="Filter name, ID, phone..."
                  className="w-full h-10 pl-8 pr-3 text-xs rounded-lg border border-slate-300 bg-white focus:border-[#0F294A]"
                />
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              {approvedStudentsFiltered.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500">No students matched.</div>
              ) : (
                <>
                  <div className="md:hidden divide-y divide-slate-200">
                    {approvedStudentsFiltered.map((u) => {
                      const studentRefundReq = requests.find(r => r.studentId === u.studentId || r.whatsapp === u.whatsapp);
                      return (
                        <div key={u.id} className="p-4 space-y-2.5 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-slate-950 text-sm">{u.fullName}</div>
                              <div className="font-mono text-slate-500 mt-0.5">ID: {u.studentId} · {u.whatsapp}</div>
                            </div>
                            {studentRefundReq && (
                              <span className="font-mono font-bold text-[#0F294A]">BDT {studentRefundReq.amount}</span>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <button
                              onClick={() => { setSelectedUserForDetails(u); setShowUserPasswordInModal(false); }}
                              className="h-9 rounded-lg border border-slate-300 text-slate-800 font-semibold"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleOpenChangePasswordModal(u)}
                              className="h-9 rounded-lg border border-slate-300 text-slate-800 font-semibold"
                            >
                              Password
                            </button>
                            <button
                              onClick={() => handleOpenDeleteUserModal(u)}
                              className="h-9 rounded-lg border border-rose-200 text-rose-700 font-semibold"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4">Student ID</th>
                          <th className="py-3 px-4">Name</th>
                          <th className="py-3 px-4">Contact</th>
                          <th className="py-3 px-4">Password</th>
                          <th className="py-3 px-4">Refund File</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {approvedStudentsFiltered.map((u) => {
                          const studentRefundReq = requests.find(r => r.studentId === u.studentId || r.whatsapp === u.whatsapp);
                          return (
                            <tr key={u.id} className="hover:bg-slate-50">
                              <td className="py-3 px-4 font-mono tabular-nums font-semibold">{u.studentId || 'N/A'}</td>
                              <td className="py-3 px-4 font-semibold text-slate-900">{u.fullName}</td>
                              <td className="py-3 px-4 font-mono tabular-nums text-slate-600">{u.whatsapp}</td>
                              <td className="py-3 px-4 font-mono text-slate-700">{u.password || '••••••'}</td>
                              <td className="py-3 px-4">
                                {studentRefundReq ? (
                                  <button
                                    onClick={() => {
                                      setSelectedRequest(studentRefundReq);
                                      setActiveTab('all');
                                    }}
                                    className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[#0F294A] font-mono font-semibold cursor-pointer"
                                  >
                                    BDT {studentRefundReq.amount} ({studentRefundReq.status})
                                  </button>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    onClick={() => { setSelectedUserForDetails(u); setShowUserPasswordInModal(false); }}
                                    className="h-8 px-2.5 rounded-lg border border-slate-300 font-medium cursor-pointer"
                                  >
                                    View
                                  </button>
                                  <button
                                    onClick={() => handleOpenChangePasswordModal(u)}
                                    className="h-8 w-8 rounded-lg border border-slate-300 inline-flex items-center justify-center cursor-pointer"
                                  >
                                    <KeyRound className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleOpenDeleteUserModal(u)}
                                    className="h-8 w-8 rounded-lg border border-rose-200 text-rose-700 inline-flex items-center justify-center cursor-pointer"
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
                </>
              )}
            </div>
          </div>
        ) : activeTab === 'users' ? (
          /* ALL USERS */
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50">
              <h2 className="font-bold text-[#0F294A] text-sm sm:text-base">All Accounts ({users.length})</h2>
              <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 text-xs font-medium">
                {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setUserStatusFilter(st)}
                    className={`px-2.5 py-1.5 rounded-md capitalize transition-colors cursor-pointer ${
                      userStatusFilter === st
                        ? 'bg-[#0F294A] text-white'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:hidden divide-y divide-slate-200">
              {filteredAllUsers.map((u) => (
                <div key={u.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-950 text-sm">{u.fullName}</div>
                      <div className="font-mono text-slate-500 mt-0.5">{u.studentId} · {u.whatsapp}</div>
                    </div>
                    <span className={`font-semibold capitalize ${statusTextClass(u.status || 'approved')}`}>
                      {u.status || 'approved'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => { setSelectedUserForDetails(u); setShowUserPasswordInModal(false); }}
                      className="h-9 rounded-lg border border-slate-300 font-semibold"
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleOpenChangePasswordModal(u)}
                      className="h-9 rounded-lg border border-slate-300 font-semibold"
                    >
                      Password
                    </button>
                    <button
                      onClick={() => handleOpenDeleteUserModal(u)}
                      className="h-9 rounded-lg border border-rose-200 text-rose-700 font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Password</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAllUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono tabular-nums font-semibold">{u.studentId}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{u.fullName}</td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-600">{u.whatsapp}</td>
                      <td className="py-3 px-4 font-mono text-slate-700">{u.password || '••••••'}</td>
                      <td className="py-3 px-4">
                        <span className={`font-semibold capitalize ${statusTextClass(u.status || 'approved')}`}>
                          {u.status || 'approved'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => { setSelectedUserForDetails(u); setShowUserPasswordInModal(false); }}
                            className="h-8 px-2.5 rounded-lg border border-slate-300 font-medium cursor-pointer"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleOpenChangePasswordModal(u)}
                            className="h-8 w-8 rounded-lg border border-slate-300 inline-flex items-center justify-center cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenDeleteUserModal(u)}
                            className="h-8 w-8 rounded-lg border border-rose-200 text-rose-700 inline-flex items-center justify-center cursor-pointer"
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
          /* LOGO, YOUTUBE VIDEO & SETTINGS */
          <div className="space-y-5 max-w-5xl">
            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-base font-bold text-[#0F294A]">Brand Logo</h2>
                  <p className="text-xs text-slate-500">Updates immediately across the website header.</p>
                </div>

                <button
                  id="admin-reset-logo-btn"
                  type="button"
                  onClick={handleResetDefaultLogo}
                  disabled={isSavingSettings}
                  className="h-9 px-3 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-5">
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3">
                    <img src={activeLogo} alt="Live Brand Preview" className="w-10 h-10 rounded-full border border-slate-200 bg-white object-cover shrink-0" />
                    <div className="leading-tight">
                      <span className="font-bold text-sm text-[#0F294A] block">Unity Earning</span>
                      <span className="text-[11px] text-slate-500 block">Live Header Preview</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-3 text-xs">
                  <label
                    htmlFor="admin-logo-upload-input"
                    className="h-10 px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs inline-flex items-center gap-2 cursor-pointer"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>{isUploadingLogo ? 'Uploading...' : 'Upload New Logo'}</span>
                    <input
                      id="admin-logo-upload-input"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoFileUpload}
                      className="hidden"
                      disabled={isUploadingLogo}
                    />
                  </label>

                  <div className="flex gap-2">
                    <input
                      id="admin-logo-url-input"
                      type="text"
                      value={logoUrlInput}
                      onChange={(e) => setLogoUrlInput(e.target.value)}
                      placeholder="/assets/... or https://..."
                      className="flex-1 h-10 px-3 rounded-lg border border-slate-300 font-mono text-xs bg-white focus:border-[#0F294A]"
                    />
                    <button
                      type="button"
                      onClick={() => persistAppSettings()}
                      disabled={isSavingSettings}
                      className="h-10 px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-4 sm:p-6">
                <form onSubmit={handleSaveSettings} className="space-y-3.5 text-xs sm:text-sm">
                  <h2 className="text-base font-bold text-[#0F294A] pb-2 border-b border-slate-200">
                    Video &amp; Support Settings
                  </h2>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      YouTube Video URL <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="admin-support-video-url-input"
                      type="url"
                      value={videoUrlInput}
                      onChange={(e) => setVideoUrlInput(e.target.value)}
                      required
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-xs bg-white focus:border-[#0F294A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Video Title</label>
                    <input
                      id="admin-support-video-title-input"
                      type="text"
                      value={videoTitleInput}
                      onChange={(e) => setVideoTitleInput(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:border-[#0F294A]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Telegram URL</label>
                      <input
                        id="admin-telegram-url-input"
                        type="url"
                        value={telegramUrlInput}
                        onChange={(e) => setTelegramUrlInput(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-xs bg-white focus:border-[#0F294A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Support Email</label>
                      <input
                        id="admin-support-email-input"
                        type="email"
                        value={supportEmailInput}
                        onChange={(e) => setSupportEmailInput(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-xs bg-white focus:border-[#0F294A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Helpline Number</label>
                      <input
                        id="admin-helpline-input"
                        type="text"
                        value={helplineInput}
                        onChange={(e) => setHelplineInput(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-xs bg-white focus:border-[#0F294A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Review Days Limit</label>
                      <input
                        id="admin-max-days-input"
                        type="number"
                        value={maxDaysInput}
                        onChange={(e) => setMaxDaysInput(Number(e.target.value))}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono tabular-nums text-xs bg-white focus:border-[#0F294A]"
                      />
                    </div>
                  </div>

                  {saveSuccessMsg && (
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Settings saved.</span>
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      id="admin-submit-video-btn"
                      type="submit"
                      disabled={isSavingSettings}
                      className="h-10 inline-flex items-center gap-2 px-5 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSavingSettings ? 'Saving...' : 'Save Settings'}</span>
                    </button>
                    <a
                      id="admin-test-video-open-btn"
                      href={videoUrlInput || 'https://www.youtube.com'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-10 inline-flex items-center gap-1.5 px-4 rounded-lg bg-white hover:bg-slate-50 text-slate-800 font-medium text-xs border border-slate-300"
                    >
                      <Youtube className="w-4 h-4 text-rose-600" />
                      <span>Test Video</span>
                    </a>
                  </div>
                </form>
              </div>

              <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-[#0F294A] flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5 text-rose-600 fill-current" />
                    Live Player Preview
                  </span>
                </div>
                <div className="bg-slate-950 rounded-lg overflow-hidden aspect-video relative flex items-center justify-center">
                  {getYouTubeVideoId(videoUrlInput) ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${getYouTubeVideoId(videoUrlInput)}`}
                      title="YouTube Video Preview"
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <span className="text-xs text-slate-400">Invalid YouTube URL</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* REFUND REQUESTS: MOBILE CARDS + DESKTOP TABLE */
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            {filteredRequests.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                No refund requests found.
              </div>
            ) : (
              <>
                {/* Phone-Friendly Card List */}
                <div className="md:hidden divide-y divide-slate-200">
                  {filteredRequests.map((req) => {
                    const stageDef = getStageDetails(req.currentStageId);
                    return (
                      <div key={req.id} className="p-4 space-y-3 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-mono font-bold text-[#0F294A]">{req.id}</div>
                            <div className="font-bold text-slate-950 text-sm truncate mt-0.5">{req.fullName}</div>
                            <div className="font-mono text-slate-500 mt-0.5">ID: {req.studentId} · {req.whatsapp}</div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono font-bold text-sm text-[#0F294A]">
                              BDT {req.amount.toLocaleString('en-US')}
                            </div>
                            <span className={`font-semibold capitalize block mt-0.5 ${statusTextClass(req.status)}`}>
                              {req.status === 'rejected' ? 'Declined' : req.status}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                          <div className="flex items-center gap-2 min-w-0">
                            {req.paymentProofUrl && (
                              <img
                                src={req.paymentProofUrl}
                                alt="Payment Confirmation"
                                className="w-7 h-7 rounded object-cover border border-slate-200 shrink-0 cursor-pointer"
                                onClick={() => setZoomedImageUrl(req.paymentProofUrl || null)}
                              />
                            )}
                            <span className="uppercase font-semibold truncate">
                              {req.paidMethod || 'bKash'} · {req.paymentTransactionId || req.transactionId || 'No TrxID'}
                            </span>
                          </div>
                          <span className="truncate max-w-[120px] shrink-0">{stageDef?.titleEn}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            id={`admin-view-details-mobile-${req.id}`}
                            onClick={() => { setDetailsModalRequest(req); setIsApplicationDetailsModalOpen(true); }}
                            className="h-10 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold inline-flex items-center justify-center gap-1.5"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Details</span>
                          </button>
                          <button
                            id={`admin-view-req-mobile-${req.id}`}
                            onClick={() => setSelectedRequest(req)}
                            className="h-10 rounded-lg bg-[#0F294A] text-white font-semibold"
                          >
                            Review
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">ID &amp; Date</th>
                        <th className="py-3 px-4">Student</th>
                        <th className="py-3 px-4">Payment &amp; TrxID</th>
                        <th className="py-3 px-4">Amount &amp; Payout</th>
                        <th className="py-3 px-4">Stage</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRequests.map((req) => {
                        const stageDef = getStageDetails(req.currentStageId);
                        const { daysPassed } = calculateReviewTimeline(req.submissionDate, MAX_REVIEW_DAYS);
                        return (
                          <tr
                            key={req.id}
                            className={`hover:bg-slate-50/80 transition-colors ${
                              selectedRequest?.id === req.id ? 'bg-slate-100/70' : ''
                            }`}
                          >
                            <td className="py-3 px-4 whitespace-nowrap font-mono tabular-nums">
                              <span className="font-semibold text-[#0F294A] block">{req.id}</span>
                              <span className="text-[11px] text-slate-500 font-sans">{req.submissionDate} · {daysPassed}/{MAX_REVIEW_DAYS}d</span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-semibold text-slate-900">{req.fullName}</div>
                              <div className="text-[11px] text-slate-500 font-mono tabular-nums">{req.studentId} · {req.whatsapp}</div>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                {req.paymentProofUrl && (
                                  <img
                                    src={req.paymentProofUrl}
                                    alt="Receipt"
                                    className="w-8 h-8 rounded object-cover border border-slate-200 cursor-pointer"
                                    onClick={() => setZoomedImageUrl(req.paymentProofUrl || null)}
                                  />
                                )}
                                <div>
                                  <span className="uppercase font-semibold text-slate-800 block">{req.paidMethod || 'bKash'}</span>
                                  <span className="font-mono tabular-nums text-[11px] text-slate-600">
                                    {req.paymentTransactionId || req.transactionId || 'No TrxID'}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="font-bold text-[#0F294A] font-mono tabular-nums block">
                                BDT {req.amount.toLocaleString('en-US')}
                              </span>
                              <span className="text-[11px] text-slate-500 uppercase font-mono tabular-nums">
                                {req.payoutMethod}: {req.payoutAccount}
                              </span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap text-slate-700 font-medium">
                              {stageDef?.titleEn || req.currentStageId}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className={`font-semibold capitalize ${statusTextClass(req.status)}`}>
                                {req.status === 'rejected' ? 'Declined' : req.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  id={`admin-view-details-btn-${req.id}`}
                                  onClick={() => { setDetailsModalRequest(req); setIsApplicationDetailsModalOpen(true); }}
                                  className="h-8 px-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-medium text-xs cursor-pointer"
                                >
                                  View
                                </button>
                                <button
                                  id={`admin-view-req-${req.id}`}
                                  onClick={() => setSelectedRequest(req)}
                                  className="h-8 px-3 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-medium text-xs cursor-pointer"
                                >
                                  Review
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* REQUEST REVIEW DRAWER */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-end sm:items-center justify-end p-0 sm:p-4">
          <div className="w-full max-w-2xl bg-white h-[92dvh] sm:h-auto sm:max-h-[92dvh] rounded-t-2xl sm:rounded-2xl shadow-lg border border-slate-200 flex flex-col overflow-hidden text-left">
            <div className="px-4 sm:px-5 py-3.5 bg-[#0F294A] text-white flex items-center justify-between shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono tabular-nums font-bold text-slate-200">{selectedRequest.id}</span>
                  <span className="text-slate-400">·</span>
                  <span className="capitalize font-semibold text-white">{selectedRequest.status}</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                  {selectedRequest.fullName}
                </h3>
              </div>

              <button
                id="drawer-close-btn"
                onClick={() => setSelectedRequest(null)}
                className="w-9 h-9 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-5 flex-1 text-xs sm:text-sm">
              {/* Action Controls */}
              <div className="pb-4 border-b border-slate-200 flex flex-wrap gap-2">
                <button
                  id="btn-open-details-modal-drawer"
                  onClick={() => { setDetailsModalRequest(selectedRequest); setIsApplicationDetailsModalOpen(true); }}
                  className="h-10 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Full File</span>
                </button>

                {selectedRequest.status === 'pending' && (
                  <button
                    id="btn-start-review"
                    onClick={() => handleStartReview(selectedRequest)}
                    className="h-10 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs cursor-pointer"
                  >
                    Start Review
                  </button>
                )}

                {selectedRequest.status !== 'rejected' && selectedRequest.status !== 'completed' && selectedRequest.currentStageId !== 'policy_team_review' && (
                  <button
                    id="btn-advance-stage"
                    onClick={() => handleAdvanceStage(selectedRequest)}
                    className="h-10 px-3 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Next Stage</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {selectedRequest.status !== 'approved' && selectedRequest.status !== 'completed' && selectedRequest.status !== 'rejected' && (
                  <button
                    id="btn-approve-req"
                    onClick={() => handleDirectApprove(selectedRequest)}
                    className="h-10 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                )}

                {(selectedRequest.status === 'approved' || selectedRequest.currentStageId === 'approved') && selectedRequest.status !== 'completed' && (
                  <button
                    id="btn-issue-payout"
                    onClick={() => setIssueModalOpen(true)}
                    className="h-10 px-3 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>Issue Payout</span>
                  </button>
                )}

                {selectedRequest.status !== 'rejected' && selectedRequest.status !== 'completed' && (
                  <button
                    id="btn-reject-req"
                    onClick={() => {
                      setRejectionReasonInput('Following institutional review, no verifiable qualifying grounds were established. Your request has been declined accordingly.');
                      setRejectModalOpen(true);
                    }}
                    className="h-10 px-3 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Decline</span>
                  </button>
                )}
              </div>

              {/* Reason */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#0F294A]">
                  <span>Refund Reason</span>
                  <span className="text-slate-500 font-medium">{selectedRequest.reasonCategory}</span>
                </div>
                <p className="text-slate-700 text-xs sm:text-sm bg-slate-50 p-3 rounded-lg border border-slate-200 whitespace-pre-wrap">
                  {selectedRequest.reasonDetail || 'No explanation provided.'}
                </p>
              </div>

              {/* Payment Confirmation Proof */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#0F294A] block">Admission Payment Confirmation</span>
                <div className="grid grid-cols-3 divide-x divide-slate-200 border border-slate-200 rounded-lg text-xs">
                  <div className="p-2.5">
                    <span className="text-[11px] text-slate-500 block">Paid</span>
                    <strong className="font-mono tabular-nums">BDT {selectedRequest.paidAmount || selectedRequest.amount}</strong>
                  </div>
                  <div className="p-2.5">
                    <span className="text-[11px] text-slate-500 block">Method Used</span>
                    <strong className="uppercase">{selectedRequest.paidMethod || 'bKash'}</strong>
                  </div>
                  <div className="p-2.5">
                    <span className="text-[11px] text-slate-500 block">TrxID</span>
                    <strong className="font-mono break-all text-[#0F294A]">{selectedRequest.paymentTransactionId || selectedRequest.transactionId || 'N/A'}</strong>
                  </div>
                </div>
                {selectedRequest.paymentProofUrl && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-center space-y-1.5">
                    <span className="block text-[11px] font-semibold uppercase text-slate-600">
                      {selectedRequest.paidMethod || 'Payment'} Confirmation Screenshot
                    </span>
                    <img
                      src={selectedRequest.paymentProofUrl}
                      alt="Payment Confirmation Screenshot"
                      className="max-h-52 w-full object-contain rounded border border-slate-200 bg-white cursor-pointer"
                      onClick={() => setZoomedImageUrl(selectedRequest.paymentProofUrl || null)}
                    />
                  </div>
                )}
              </div>

              {/* Handwritten Letter */}
              {selectedRequest.handwrittenApplicationUrl && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#0F294A] block">Handwritten Letter</span>
                  <img
                    src={selectedRequest.handwrittenApplicationUrl}
                    alt="Handwritten Application"
                    className="max-h-56 w-full object-contain rounded-lg border border-slate-200 bg-slate-50 cursor-pointer"
                    onClick={() => setZoomedImageUrl(selectedRequest.handwrittenApplicationUrl || null)}
                  />
                </div>
              )}

              {/* 9-Step Progress */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 text-xs font-bold text-[#0F294A]">
                  9-Stage Progress
                </div>
                <div className="divide-y divide-slate-100">
                  {REFUND_STAGES.map((stg) => {
                    const currentIdx = STAGE_ORDER.indexOf(selectedRequest.currentStageId as StageId);
                    const isRejected = selectedRequest.status === 'rejected';
                    const isCompleted = selectedRequest.status === 'completed';

                    let stepStatus: 'completed' | 'active' | 'pending' | 'rejected' = 'pending';
                    if (isRejected && stg.stepNumber - 1 >= (currentIdx !== -1 ? currentIdx : 0)) {
                      stepStatus = stg.stepNumber - 1 === (currentIdx !== -1 ? currentIdx : 0) ? 'rejected' : 'pending';
                    } else if (isCompleted || stg.stepNumber - 1 < currentIdx) {
                      stepStatus = 'completed';
                    } else if (stg.stepNumber - 1 === currentIdx) {
                      stepStatus = 'active';
                    }

                    return (
                      <div key={stg.id} className="py-2 px-3.5 flex items-center justify-between text-xs">
                        <span className={stepStatus === 'pending' ? 'text-slate-400' : 'text-slate-900 font-medium'}>
                          {stg.stepNumber}. {stg.titleEn}
                        </span>
                        <span className={`font-semibold ${
                          stepStatus === 'completed'
                            ? 'text-emerald-700'
                            : stepStatus === 'active'
                            ? 'text-amber-700'
                            : stepStatus === 'rejected'
                            ? 'text-rose-700'
                            : 'text-slate-400'
                        }`}>
                          {stepStatus === 'completed' ? 'Done' : stepStatus === 'active' ? 'Active' : stepStatus === 'rejected' ? 'Declined' : 'Queued'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Internal Notes */}
              <div className="space-y-2.5">
                <span className="font-bold text-[#0F294A] block text-xs">Internal Notes</span>
                {selectedRequest.internalNotes && selectedRequest.internalNotes.length > 0 && (
                  <div className="space-y-2 max-h-36 overflow-y-auto">
                    {selectedRequest.internalNotes.map((note) => (
                      <div key={note.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                        <div className="flex justify-between text-slate-500 text-[11px]">
                          <strong className="text-slate-900">{note.author}</strong>
                          <span className="font-mono">{note.timestamp}</span>
                        </div>
                        <p className="text-slate-700 mt-0.5">{note.text}</p>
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
                    placeholder="Add internal note..."
                    className="flex-1 h-10 px-3 text-xs rounded-lg border border-slate-300 focus:border-[#0F294A]"
                  />
                  <button
                    id="admin-add-note-btn"
                    onClick={handleAddInternalNote}
                    className="h-10 px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {rejectModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-60 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-5 max-w-md w-full shadow-lg border border-slate-200 text-left space-y-3.5">
            <h3 className="text-base font-bold text-slate-950 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-700" />
              <span>Decline Refund Request</span>
            </h3>
            <textarea
              id="rejection-reason-textarea"
              rows={4}
              required
              value={rejectionReasonInput}
              onChange={(e) => setRejectionReasonInput(e.target.value)}
              placeholder="Enter official reason..."
              className="w-full p-3 text-base sm:text-sm rounded-lg border border-slate-300 focus:border-[#0F294A]"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectModalOpen(false)}
                className="h-10 px-4 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="confirm-reject-submit-btn"
                onClick={handleRejectSubmit}
                className="h-10 px-4 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ISSUE PAYOUT MODAL */}
      {issueModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-60 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-5 max-w-md w-full shadow-lg border border-slate-200 text-left space-y-3.5">
            <h3 className="text-base font-bold text-[#0F294A] flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              <span>Complete Payout (BDT {selectedRequest.amount})</span>
            </h3>
            <input
              id="payout-trx-input"
              type="text"
              value={transactionIdInput}
              onChange={(e) => setTransactionIdInput(e.target.value)}
              placeholder="Payout TrxID (e.g., TXN-998241)"
              className="w-full h-11 px-3 text-base sm:text-sm rounded-lg border border-slate-300 font-mono"
            />
            <input
              id="payout-slip-note-input"
              type="text"
              value={payoutSlipNoteInput}
              onChange={(e) => setPayoutSlipNoteInput(e.target.value)}
              placeholder="Optional note"
              className="w-full h-11 px-3 text-base sm:text-sm rounded-lg border border-slate-300"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIssueModalOpen(false)}
                className="h-10 px-4 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="confirm-issue-payout-btn"
                onClick={handleIssuePayoutSubmit}
                className="h-10 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
              >
                Complete Payout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* USER DETAILS MODAL */}
      {selectedUserForDetails && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/55 backdrop-blur-[2px]">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-lg max-h-[90dvh] overflow-hidden shadow-lg flex flex-col border border-slate-200 text-left">
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50 shrink-0">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#0F294A]">{selectedUserForDetails.fullName}</h2>
                <p className="text-xs text-slate-500 font-mono">ID: {selectedUserForDetails.studentId}</p>
              </div>
              <button
                onClick={() => setSelectedUserForDetails(null)}
                className="w-9 h-9 rounded-lg hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 border border-slate-200 rounded-lg overflow-hidden">
                <div className="p-3 border-r border-b border-slate-200">
                  <span className="text-slate-500 block">WhatsApp</span>
                  <strong className="font-mono text-slate-900">{selectedUserForDetails.whatsapp}</strong>
                </div>
                <div className="p-3 border-b border-slate-200">
                  <span className="text-slate-500 block">Email</span>
                  <strong className="text-slate-900 truncate block">{selectedUserForDetails.email}</strong>
                </div>
                <div className="p-3 border-r border-slate-200">
                  <span className="text-slate-500 block">Team Leader</span>
                  <strong className="text-slate-900">{selectedUserForDetails.teamLeaderName || '—'}</strong>
                </div>
                <div className="p-3">
                  <span className="text-slate-500 block">Trainer</span>
                  <strong className="text-slate-900">{selectedUserForDetails.teamTrainerName || '—'}</strong>
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                <span>Password: <strong className="font-mono">{showUserPasswordInModal ? selectedUserForDetails.password : '••••••••'}</strong></span>
                <button
                  onClick={() => setShowUserPasswordInModal(!showUserPasswordInModal)}
                  className="p-1.5 text-slate-600 cursor-pointer"
                >
                  {showUserPasswordInModal ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="px-4 sm:px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2 shrink-0">
              <button
                onClick={() => handleOpenDeleteUserModal(selectedUserForDetails)}
                className="h-9 px-3 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold cursor-pointer"
              >
                Delete
              </button>
              <button
                onClick={() => setSelectedUserForDetails(null)}
                className="h-9 px-4 rounded-lg bg-[#0F294A] text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHANGE PASSWORD MODAL */}
      {changePasswordModalOpen && targetUserForPassword && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl p-5 max-w-sm w-full shadow-lg border border-slate-200 text-left space-y-3.5">
            <h3 className="text-base font-bold text-[#0F294A]">Change Password</h3>
            <p className="text-xs text-slate-500">{targetUserForPassword.fullName} ({targetUserForPassword.studentId})</p>
            <form onSubmit={handleSaveNewPasswordSubmit} className="space-y-3">
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  value={newPasswordValue}
                  onChange={(e) => { setNewPasswordValue(e.target.value); setPasswordError(''); }}
                  placeholder="New password (6+ chars)"
                  className="w-full h-11 px-3 pr-10 text-base sm:text-sm rounded-lg border border-slate-300 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-3 text-slate-400 cursor-pointer"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordError && <p className="text-xs text-rose-600 font-medium">{passwordError}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setChangePasswordModalOpen(false)}
                  className="h-10 px-4 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-4 rounded-lg bg-[#0F294A] text-white text-xs font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE USER MODAL */}
      {deleteUserModalOpen && targetUserForDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl p-5 max-w-sm w-full shadow-lg border border-slate-200 text-left space-y-3.5">
            <h3 className="text-base font-bold text-slate-950">Delete Account?</h3>
            <p className="text-xs text-slate-600">
              Permanently delete <strong>{targetUserForDelete.fullName}</strong> ({targetUserForDelete.studentId})?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteUserModalOpen(false)}
                className="h-10 px-4 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteUserSubmit}
                className="h-10 px-4 rounded-lg bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-70 max-w-xs">
          <div className="p-3.5 rounded-xl shadow-lg flex items-center gap-2.5 bg-[#0F294A] text-white text-xs font-medium border border-slate-700">
            <span className="flex-1">{toastMessage.text}</span>
            <button onClick={() => setToastMessage(null)} className="text-slate-300 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <ApplicationDetailsModal
        isOpen={isApplicationDetailsModalOpen}
        request={detailsModalRequest}
        onClose={() => { setIsApplicationDetailsModalOpen(false); setDetailsModalRequest(null); }}
        supportEmail={appSettings?.supportEmail}
        telegramUrl={appSettings?.telegramUrl}
      />

      {zoomedImageUrl && (
        <div
          className="fixed inset-0 z-70 bg-slate-950/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setZoomedImageUrl(null)}
        >
          <div
            className="bg-white rounded-2xl p-4 max-w-2xl w-full max-h-[90dvh] overflow-hidden flex flex-col relative shadow-lg border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-900">Document Preview</span>
              <button
                onClick={() => setZoomedImageUrl(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-auto flex-1 flex items-center justify-center bg-slate-950 rounded-xl p-2">
              <img src={zoomedImageUrl} alt="Zoomed document" className="max-h-[70dvh] w-auto object-contain rounded" />
            </div>
            <div className="pt-3 flex justify-end gap-2">
              <a
                href={zoomedImageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 px-3.5 rounded-lg bg-[#0F294A] text-white font-semibold text-xs inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Full</span>
              </a>
              <button
                onClick={() => setZoomedImageUrl(null)}
                className="h-9 px-3.5 rounded-lg bg-slate-100 text-slate-800 font-semibold text-xs cursor-pointer"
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
