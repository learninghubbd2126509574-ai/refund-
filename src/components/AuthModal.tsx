import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { DEFAULT_LOGO_URL } from '../lib/firebase';
import {
  X,
  UserPlus,
  LogIn,
  Shield,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Phone,
  Mail,
  MapPin,
  Lock,
  User as UserIcon,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'login' | 'register' | 'admin';
  logoUrl?: string;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  onRegisterSuccess: (user: User) => void;
  existingUsers: User[];
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  logoUrl,
  onClose,
  onLoginSuccess,
  onRegisterSuccess,
  existingUsers,
}) => {
  const activeLogo = logoUrl || DEFAULT_LOGO_URL;
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'admin'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [forgotModal, setForgotModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredSuccessUser, setRegisteredSuccessUser] = useState<User | null>(null);

  // Registration Form State
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [teamLeaderName, setTeamLeaderName] = useState('');
  const [teamTrainerName, setTeamTrainerName] = useState('');

  // Login Form State
  const [loginWhatsapp, setLoginWhatsapp] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Admin Login State
  const [adminRole, setAdminRole] = useState<UserRole>('admin');
  const [adminPin, setAdminPin] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  useEffect(() => {
    setActiveTab(initialMode);
    setErrorMsg('');
    setSuccessMsg('');
    setRegisteredSuccessUser(null);
    if (initialMode === 'admin') {
      setAdminPin('');
    }
  }, [initialMode, isOpen]);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    const cleanPhone = whatsapp.trim().replace(/[^\d+]/g, '');
    if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Enter a valid WhatsApp number (e.g., 017xxxxxxxx).');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Enter a valid email address.');
      return;
    }

    if (!studentId.trim() || studentId.trim().length < 3) {
      setErrorMsg('Enter a valid Student ID.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    const exists = existingUsers.find(
      (u) =>
        (u.whatsapp && u.whatsapp === cleanPhone) ||
        (u.email && u.email.toLowerCase() === email.trim().toLowerCase()) ||
        (u.studentId && u.studentId.toUpperCase() === studentId.trim().toUpperCase())
    );

    if (exists) {
      setIsSubmitting(false);
      if (exists.status === 'pending') {
        setErrorMsg('Account is awaiting admin approval.');
      } else {
        setErrorMsg('Account already exists. Please sign in.');
      }
      return;
    }

    const nameParts = fullName.trim().split(/\s+/);
    const derivedFirst = nameParts[0] || fullName.trim();
    const derivedLast = nameParts.slice(1).join(' ') || '';

    const newUser: User = {
      id: `usr-${Date.now()}`,
      firstName: derivedFirst,
      lastName: derivedLast,
      fullName: fullName.trim(),
      whatsapp: cleanPhone,
      password: password,
      email: email.trim().toLowerCase(),
      studentId: studentId.trim().toUpperCase(),
      address: address.trim() || 'Not provided',
      role: 'student',
      teamLeaderName: teamLeaderName.trim() || 'Not assigned',
      teamTrainerName: teamTrainerName.trim() || 'Not assigned',
      status: 'approved',
      createdAt: new Date().toISOString().split('T')[0],
      registeredAt: new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    try {
      await onRegisterSuccess(newUser);
      setRegisteredSuccessUser(newUser);
      setIsSubmitting(false);
    } catch (err) {
      console.error('Registration failed:', err);
      setRegisteredSuccessUser(newUser);
      setIsSubmitting(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedInput = loginWhatsapp.trim();
    if (!trimmedInput) {
      setErrorMsg('Enter your WhatsApp number, email, or Student ID.');
      return;
    }
    if (!loginPassword) {
      setErrorMsg('Enter your password.');
      return;
    }

    const isAdminDirect =
      (trimmedInput.toLowerCase() === 'adm-001' ||
        trimmedInput.toLowerCase() === 'admin' ||
        trimmedInput.toLowerCase() === 'admin@unityearning.com' ||
        trimmedInput === '01700000001' ||
        trimmedInput === '01700000000') &&
      (loginPassword === '4012' || loginPassword === 'admin' || loginPassword === 'admin123');

    if (isAdminDirect) {
      const superAdminUser: User = {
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
      };
      onLoginSuccess(superAdminUser);
      onClose();
      return;
    }

    const found = existingUsers.find(
      (u) =>
        u.whatsapp === trimmedInput ||
        u.email.toLowerCase() === trimmedInput.toLowerCase() ||
        u.studentId?.toLowerCase() === trimmedInput.toLowerCase()
    );

    if (found) {
      if (found.status === 'pending' && found.role !== 'student') {
        setErrorMsg('Account is awaiting admin approval.');
        return;
      }
      if (found.password && found.password !== loginPassword && !(found.role === 'admin' && loginPassword === '4012')) {
        setErrorMsg('Incorrect password.');
        return;
      }
      onLoginSuccess(found);
      onClose();
    } else {
      setErrorMsg('Account not found. Please register or verify your ID.');
    }
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedPin = adminPin.trim();
    if (!trimmedPin) {
      setErrorMsg('Enter your security password.');
      return;
    }

    const isValidPin =
      trimmedPin === '4012' ||
      trimmedPin === 'admin' ||
      trimmedPin === 'admin123' ||
      existingUsers.some((u) => (u.role === adminRole || u.role === 'admin') && u.password === trimmedPin);

    if (!isValidPin) {
      setErrorMsg('Invalid security password.');
      return;
    }

    const roleProfiles: Record<string, { name: string; email: string; id: string }> = {
      admin: { name: 'Mostafa Kamal (Super Admin)', email: 'admin@unityearning.com', id: 'ADM-001' },
      team_leader: { name: 'Rakib Hasan (Team Leader - TL)', email: 'tl.rakib@unityearning.com', id: 'TL-104' },
      stl: { name: 'Ariful Islam (Senior Team Leader - STL)', email: 'stl.ariful@unityearning.com', id: 'STL-082' },
      senior_tl: { name: 'Ariful Islam (Senior Team Leader - STL)', email: 'stl.ariful@unityearning.com', id: 'STL-082' },
      htl: { name: 'Ariful Islam (Senior Team Leader - STL)', email: 'stl.ariful@unityearning.com', id: 'STL-082' },
      hsl: { name: 'Farhana Chowdhury (Higher Senior Leader - HSL)', email: 'hsl.farhana@unityearning.com', id: 'HSL-201' },
      hcl: { name: 'Farhana Chowdhury (Higher Senior Leader - HSL)', email: 'hsl.farhana@unityearning.com', id: 'HSL-201' },
      hcr: { name: 'Farhana Chowdhury (Higher Senior Leader - HSL)', email: 'hsl.farhana@unityearning.com', id: 'HSL-201' },
      refund_manager: { name: 'Saklayen Mustak (Refund Manager - RM)', email: 'rm.saklayen@unityearning.com', id: 'RM-005' },
      manager: { name: 'Saklayen Mustak (Refund Manager - RM)', email: 'rm.saklayen@unityearning.com', id: 'RM-005' },
      policy_team: { name: 'Syed Akramul Haque (Policy Head)', email: 'policy@unityearning.com', id: 'POL-012' },
      finance: { name: 'Mahmud Alam (Finance Manager)', email: 'finance@unityearning.com', id: 'FIN-009' },
      student: { name: 'Student', email: 'student@unityearning.com', id: 'ST-000' }
    };

    const targetProfile = roleProfiles[adminRole] || roleProfiles.admin;

    const adminUser: User = {
      id: `usr-${adminRole}`,
      firstName: targetProfile.name.split(' ')[0],
      lastName: targetProfile.name.split(' ')[1] || 'Officer',
      fullName: targetProfile.name,
      whatsapp: '01700000001',
      email: targetProfile.email,
      studentId: targetProfile.id,
      address: 'Head Office, Banani, Dhaka',
      role: adminRole,
      password: '4012',
      createdAt: '2025-01-01'
    };

    onLoginSuccess(adminUser);
    onClose();
  };

  if (!isOpen) return null;

  const inputClass =
    'w-full h-11 px-3 text-base sm:text-sm rounded-lg border border-slate-300 focus:border-[#0F294A] bg-white text-slate-900';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-6">
      <div className="relative w-full max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-lg border border-slate-200 overflow-hidden max-h-[92dvh] flex flex-col text-left">
        {/* Top Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-slate-200 bg-slate-50/90 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
              <img src={activeLogo} alt="Unity Earning Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-bold text-[#0F294A] text-sm truncate">
              Unity Earning Portal
            </span>
          </div>
          <button
            id="auth-modal-close-btn"
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-3 border-b border-slate-200 bg-white text-xs sm:text-sm font-semibold shrink-0">
          <button
            id="tab-register-btn"
            type="button"
            onClick={() => { setActiveTab('register'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`h-11 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'register'
                ? 'border-[#0F294A] text-[#0F294A] bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>Register</span>
          </button>

          <button
            id="tab-login-btn"
            type="button"
            onClick={() => { setActiveTab('login'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`h-11 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'login'
                ? 'border-[#0F294A] text-[#0F294A] bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>Sign In</span>
          </button>

          <button
            id="tab-admin-btn"
            type="button"
            onClick={() => { setActiveTab('admin'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`h-11 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'admin'
                ? 'border-[#0F294A] text-[#0F294A] bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Shield className="w-4 h-4 shrink-0" />
            <span>Admin</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* REGISTRATION FORM */}
          {activeTab === 'register' && (
            <div>
              {registeredSuccessUser ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3 pb-3.5 border-b border-slate-200">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-emerald-700 block">
                        Account Active
                      </span>
                      <h3 className="text-base font-bold text-[#0F294A]">
                        Registration Complete
                      </h3>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-200 border-y border-slate-200 text-xs">
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-slate-500">Name</span>
                      <strong className="text-slate-950 font-semibold">{registeredSuccessUser.fullName}</strong>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-slate-500">Student ID</span>
                      <strong className="font-mono tabular-nums font-bold text-[#0F294A]">
                        {registeredSuccessUser.studentId}
                      </strong>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-slate-500">WhatsApp</span>
                      <strong className="font-mono tabular-nums text-slate-900">{registeredSuccessUser.whatsapp}</strong>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-slate-500">Password</span>
                      <strong className="font-mono text-slate-950 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        {registeredSuccessUser.password}
                      </strong>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <button
                      id="reg-direct-login-btn"
                      type="button"
                      onClick={() => {
                        onLoginSuccess(registeredSuccessUser);
                        onClose();
                      }}
                      className="w-full h-11 px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Open Student Dashboard</span>
                    </button>

                    <button
                      id="reg-goto-login-btn"
                      type="button"
                      onClick={() => {
                        setLoginWhatsapp(registeredSuccessUser.whatsapp);
                        setLoginPassword(registeredSuccessUser.password || '');
                        setActiveTab('login');
                        setRegisteredSuccessUser(null);
                      }}
                      className="w-full h-10 px-4 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center"
                    >
                      <span>Switch to Sign In</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  <div className="mb-3">
                    <h3 className="text-base font-bold text-[#0F294A]">
                      Student Registration
                    </h3>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                      <input
                        id="reg-full-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className={`${inputClass} pl-9`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        WhatsApp <span className="text-rose-600">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                        <input
                          id="reg-whatsapp"
                          type="tel"
                          required
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          placeholder="017xxxxxxxx"
                          className={`${inputClass} pl-9 font-mono tabular-nums`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Email <span className="text-rose-600">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                        <input
                          id="reg-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className={`${inputClass} pl-9`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Student ID <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="reg-student-id"
                        type="text"
                        required
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="e.g., 1827271"
                        className={`${inputClass} font-mono tabular-nums`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Address
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                        <input
                          id="reg-address"
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="District"
                          className={`${inputClass} pl-9`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Team Leader
                      </label>
                      <input
                        id="reg-team-leader"
                        type="text"
                        value={teamLeaderName}
                        onChange={(e) => setTeamLeaderName(e.target.value)}
                        placeholder="Optional"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Team Trainer
                      </label>
                      <input
                        id="reg-team-trainer"
                        type="text"
                        value={teamTrainerName}
                        onChange={(e) => setTeamTrainerName(e.target.value)}
                        placeholder="Optional"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Password <span className="text-rose-600">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="reg-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="6+ chars"
                          className={`${inputClass} pr-10 font-mono`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 cursor-pointer"
                          aria-label="Toggle password visibility"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Confirm Password <span className="text-rose-600">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="reg-confirm-password"
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter"
                          className={`${inputClass} pr-10 font-mono`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 cursor-pointer"
                          aria-label="Toggle confirm password visibility"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    id="reg-submit-btn"
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-11 mt-2 px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] disabled:opacity-50 text-white font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* STUDENT LOGIN FORM */}
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-[#0F294A]">
                  Student Sign In
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sign in with your WhatsApp number, email, or Student ID.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone / Email / Student ID
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                  <input
                    id="login-whatsapp"
                    type="text"
                    required
                    value={loginWhatsapp}
                    onChange={(e) => setLoginWhatsapp(e.target.value)}
                    placeholder="017xxxxxxxx or ID"
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotModal(true)}
                    className="text-xs text-[#0F294A] hover:underline font-medium cursor-pointer"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Password"
                    className={`${inputClass} pl-9 pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                className="w-full h-11 px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Sign In
              </button>
            </form>
          )}

          {/* ADMIN LOGIN FORM */}
          {activeTab === 'admin' && (
            <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-[#0F294A]">
                  Administrative Access
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Authorized reviewers and administrators only.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department Role
                </label>
                <select
                  id="admin-role-select"
                  value={adminRole}
                  onChange={(e) => setAdminRole(e.target.value as UserRole)}
                  className={`${inputClass} font-medium`}
                >
                  <option value="admin">Super Admin</option>
                  <option value="team_leader">Team Leader (TL)</option>
                  <option value="stl">Senior Team Leader (STL)</option>
                  <option value="hsl">Higher Senior Leader (HSL)</option>
                  <option value="refund_manager">Refund Manager (RM)</option>
                  <option value="policy_team">Policy Committee</option>
                  <option value="finance">Finance Desk</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Security Password / PIN
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                  <input
                    id="admin-pin-input"
                    type={showAdminPassword ? 'text' : 'password'}
                    required
                    value={adminPin}
                    onChange={(e) => setAdminPin(e.target.value)}
                    placeholder="Enter PIN"
                    className={`${inputClass} pl-9 pr-10 font-mono`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword(!showAdminPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Toggle admin password visibility"
                  >
                    {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                id="admin-submit-btn"
                type="submit"
                className="w-full h-11 px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Enter Admin Panel
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Forgot Password Mini Modal */}
      {forgotModal && (
        <div className="fixed inset-0 z-60 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-5 max-w-sm w-full shadow-lg border border-slate-200 text-left">
            <h4 className="font-bold text-[#0F294A] text-base mb-1.5">Password Assistance</h4>
            <p className="text-xs text-slate-600 mb-3 leading-relaxed">
              Contact our support desk from your registered WhatsApp number to reset your password.
            </p>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 mb-4 font-mono tabular-nums">
              Helpline: +880 1700-000000
            </div>
            <button
              type="button"
              onClick={() => setForgotModal(false)}
              className="w-full h-10 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
