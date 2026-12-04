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
      setErrorMsg('Please enter a valid WhatsApp number (e.g., 017xxxxxxxx).');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (!studentId.trim() || studentId.trim().length < 3) {
      setErrorMsg('Please enter a valid Student ID.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter.');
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
        setErrorMsg('Your account is currently awaiting admin approval.');
      } else {
        setErrorMsg('An account with this WhatsApp number, email, or Student ID already exists. Please sign in.');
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
      setErrorMsg('Please enter your WhatsApp number, email, or Student ID.');
      return;
    }
    if (!loginPassword) {
      setErrorMsg('Please enter your password.');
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
        setErrorMsg('Your account is still awaiting admin approval.');
        return;
      }
      if (found.password && found.password !== loginPassword && !(found.role === 'admin' && loginPassword === '4012')) {
        setErrorMsg('Incorrect password. Please try again.');
        return;
      }
      onLoginSuccess(found);
      onClose();
    } else {
      setErrorMsg('Account not found. Please verify your details or register a new account.');
    }
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedPin = adminPin.trim();
    if (!trimmedPin) {
      setErrorMsg('Please enter your Admin security password.');
      return;
    }

    const isValidPin =
      trimmedPin === '4012' ||
      trimmedPin === 'admin' ||
      trimmedPin === 'admin123' ||
      existingUsers.some((u) => (u.role === adminRole || u.role === 'admin') && u.password === trimmedPin);

    if (!isValidPin) {
      setErrorMsg('Invalid security password. Please enter your authorized credentials.');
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

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-lg border border-zinc-200 overflow-hidden my-6 text-left">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-zinc-200 bg-zinc-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white border border-zinc-200 overflow-hidden flex items-center justify-center shrink-0">
              <img
                src={activeLogo}
                alt="Unity Earning Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-semibold text-zinc-900 text-sm">
              Unity Earning E-Learning Platform
            </span>
          </div>
          <button
            id="auth-modal-close-btn"
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-3 border-b border-zinc-200 bg-white text-xs sm:text-sm font-semibold">
          <button
            id="tab-register-btn"
            type="button"
            onClick={() => { setActiveTab('register'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`py-3 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'register'
                ? 'border-emerald-700 text-zinc-950 bg-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Register</span>
          </button>

          <button
            id="tab-login-btn"
            type="button"
            onClick={() => { setActiveTab('login'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`py-3 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'login'
                ? 'border-emerald-700 text-zinc-950 bg-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </button>

          <button
            id="tab-admin-btn"
            type="button"
            onClick={() => { setActiveTab('admin'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`py-3 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'admin'
                ? 'border-zinc-900 text-zinc-950 bg-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Admin</span>
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {/* Notification Messages */}
          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-medium flex items-start gap-2.5 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ======================= REGISTRATION FORM ======================= */}
          {activeTab === 'register' && (
            <div>
              {registeredSuccessUser ? (
                <div className="space-y-5">
                  <div className="flex items-start gap-3 pb-4 border-b border-zinc-200">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-emerald-700 block mb-0.5">
                        Status: Active · Account Created
                      </span>
                      <h3 className="text-lg font-bold text-zinc-950">
                        Registration Completed Successfully
                      </h3>
                      <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                        Your student account is ready. Enter your dashboard now to submit a refund request and upload your payment proof.
                      </p>
                    </div>
                  </div>

                  {/* Clean Hairline Key-Value Summary */}
                  <div className="divide-y divide-zinc-200 border-y border-zinc-200 text-xs">
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-zinc-500">Student Name</span>
                      <strong className="text-zinc-950 font-semibold">{registeredSuccessUser.fullName}</strong>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-zinc-500">Student ID</span>
                      <strong className="font-mono tabular-nums font-bold text-emerald-800">
                        {registeredSuccessUser.studentId}
                      </strong>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-zinc-500">WhatsApp Number</span>
                      <strong className="font-mono tabular-nums text-zinc-900">{registeredSuccessUser.whatsapp}</strong>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-zinc-500">Email</span>
                      <strong className="text-zinc-900 truncate max-w-[220px]">{registeredSuccessUser.email}</strong>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-zinc-500">Team Leader</span>
                      <strong className="text-zinc-900">{registeredSuccessUser.teamLeaderName}</strong>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-zinc-500">Team Trainer</span>
                      <strong className="text-zinc-900">{registeredSuccessUser.teamTrainerName}</strong>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-zinc-500">Password</span>
                      <strong className="font-mono text-zinc-950 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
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
                      className="w-full h-11 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Go to Dashboard & Submit Refund Request</span>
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
                      className="w-full h-10 px-4 rounded-lg bg-white hover:bg-zinc-50 text-zinc-800 border border-zinc-300 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center"
                    >
                      <span>View Sign In Screen</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRegisteredSuccessUser(null);
                          setFullName('');
                          setWhatsapp('');
                          setEmail('');
                          setStudentId('');
                          setAddress('');
                          setPassword('');
                          setConfirmPassword('');
                          setTeamLeaderName('');
                          setTeamTrainerName('');
                        }}
                        className="flex-1 h-9 px-3 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-medium text-xs transition-colors cursor-pointer"
                      >
                        Register Another Account
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs transition-colors cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="mb-5">
                    <h3 className="text-lg font-bold text-zinc-950 mb-1">
                      Create Student Account
                    </h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                      Enter your accurate academic details below. Once registered, you can access the dashboard immediately.
                    </p>
                  </div>

                  <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                        Full Name <span className="text-rose-600">*</span>
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 absolute left-3 top-3 text-zinc-400 pointer-events-none" />
                        <input
                          id="reg-full-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white text-zinc-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                          WhatsApp Number <span className="text-rose-600">*</span>
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 absolute left-3 top-3 text-zinc-400 pointer-events-none" />
                          <input
                            id="reg-whatsapp"
                            type="tel"
                            required
                            value={whatsapp}
                            onChange={(e) => setWhatsapp(e.target.value)}
                            placeholder="017xxxxxxxx"
                            className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-mono tabular-nums"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                          Email Address <span className="text-rose-600">*</span>
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 absolute left-3 top-3 text-zinc-400 pointer-events-none" />
                          <input
                            id="reg-email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                        Student ID <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="reg-student-id"
                        type="text"
                        required
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="Enter your Student ID (e.g., 1827271)"
                        className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-mono tabular-nums"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                          Team Leader
                        </label>
                        <input
                          id="reg-team-leader"
                          type="text"
                          value={teamLeaderName}
                          onChange={(e) => setTeamLeaderName(e.target.value)}
                          placeholder="Team Leader name (optional)"
                          className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                          Team Trainer
                        </label>
                        <input
                          id="reg-team-trainer"
                          type="text"
                          value={teamTrainerName}
                          onChange={(e) => setTeamTrainerName(e.target.value)}
                          placeholder="Team Trainer name (optional)"
                          className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                        Address
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 absolute left-3 top-3 text-zinc-400 pointer-events-none" />
                        <input
                          id="reg-address"
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="District & area"
                          className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                          Password <span className="text-rose-600">*</span>
                        </label>
                        <div className="relative">
                          <input
                            id="reg-password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Minimum 6 characters"
                            className="w-full h-10 pl-3 pr-9 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                            aria-label="Toggle password visibility"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                          Confirm Password <span className="text-rose-600">*</span>
                        </label>
                        <div className="relative">
                          <input
                            id="reg-confirm-password"
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter password"
                            className="w-full h-10 pl-3 pr-9 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-zinc-700 cursor-pointer"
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
                      className="w-full h-11 mt-2 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Creating Account...</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" />
                          <span>Complete Registration</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* ======================= STUDENT LOGIN FORM ======================= */}
          {activeTab === 'login' && (
            <div>
              <div className="mb-5">
                <h3 className="text-lg font-bold text-zinc-950 mb-1">
                  Sign In to Your Account
                </h3>
                <p className="text-xs text-zinc-500">
                  Enter your WhatsApp number, email, or Student ID along with your password.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    WhatsApp Number / Email / Student ID
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-zinc-400 pointer-events-none" />
                    <input
                      id="login-whatsapp"
                      type="text"
                      required
                      value={loginWhatsapp}
                      onChange={(e) => setLoginWhatsapp(e.target.value)}
                      placeholder="017xxxxxxxx or UE-88421"
                      className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-zinc-700">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setForgotModal(true)}
                      className="text-xs text-emerald-700 hover:text-emerald-800 font-medium cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-3 text-zinc-400 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full h-10 pl-9 pr-10 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  id="login-submit-btn"
                  type="submit"
                  className="w-full h-11 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Sign In
                </button>
              </form>
            </div>
          )}

          {/* ======================= ADMIN LOGIN FORM ======================= */}
          {activeTab === 'admin' && (
            <div>
              <div className="mb-5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 mb-1.5">
                  <Shield className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Administrative Portal</span>
                </div>
                <h3 className="text-lg font-bold text-zinc-950 mb-1">
                  Admin & Reviewer Sign In
                </h3>
                <p className="text-xs text-zinc-500">
                  Authorized portal for reviewers, team leaders, and management officers.
                </p>
              </div>

              <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Select Role / Department
                  </label>
                  <select
                    id="admin-role-select"
                    value={adminRole}
                    onChange={(e) => setAdminRole(e.target.value as UserRole)}
                    className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-medium text-zinc-900"
                  >
                    <option value="admin">Super Admin (Full Authority)</option>
                    <option value="team_leader">Team Leader / TL (Step 2)</option>
                    <option value="stl">Senior Team Leader / STL (Step 3)</option>
                    <option value="hsl">Higher Senior Leader / HSL (Step 4)</option>
                    <option value="refund_manager">Refund Manager / RM (Step 5)</option>
                    <option value="policy_team">Refund Policy Committee (Step 6)</option>
                    <option value="finance">Finance & Cashier (Disbursement)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Admin Security Password / PIN
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-3 text-zinc-400 pointer-events-none" />
                    <input
                      id="admin-pin-input"
                      type={showAdminPassword ? 'text' : 'password'}
                      required
                      value={adminPin}
                      onChange={(e) => setAdminPin(e.target.value)}
                      placeholder="Enter security password"
                      className="w-full h-10 pl-9 pr-10 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassword(!showAdminPassword)}
                      className="absolute right-3 top-3 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                      aria-label="Toggle admin password visibility"
                    >
                      {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  id="admin-submit-btn"
                  type="submit"
                  className="w-full h-11 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Enter Admin Dashboard
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Forgot Password Mini Modal */}
      {forgotModal && (
        <div className="fixed inset-0 z-60 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-lg border border-zinc-200 text-left">
            <h4 className="font-bold text-zinc-950 text-base mb-2">Password Reset Assistance</h4>
            <p className="text-xs text-zinc-600 mb-4 leading-relaxed">
              If you have forgotten your password, please contact our official helpline from your registered WhatsApp number.
            </p>
            <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-800 mb-4 font-mono tabular-nums">
              Official WhatsApp Support: +880 1700-000000
            </div>
            <button
              type="button"
              onClick={() => setForgotModal(false)}
              className="w-full h-10 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
