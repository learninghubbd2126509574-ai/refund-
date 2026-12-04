import React, { useState } from 'react';
import { User, RefundRequest, RefundMethod, BankDetails } from '../types';
import {
  Send,
  UserCheck,
  Briefcase,
  CreditCard,
  AlertCircle,
  Building2,
  Phone,
  Mail,
  Calendar,
  Clock,
  ArrowLeft,
  FileText,
  Trash2,
  Eye,
  CheckCircle2,
  Receipt,
  Image as ImageIcon,
  UploadCloud,
  X,
} from 'lucide-react';
import { compressImageFile } from '../utils/imageCompressor';

interface RefundRequestFormProps {
  currentUser: User;
  onBack: () => void;
  onSubmitSuccess: (newRequest: RefundRequest) => void;
  existingRequest?: RefundRequest | null;
  onSelectRequest?: (request: RefundRequest) => void;
}

export const RefundRequestForm: React.FC<RefundRequestFormProps> = ({
  currentUser,
  onBack,
  onSubmitSuccess,
  existingRequest,
  onSelectRequest,
}) => {
  // Student Info (Pre-filled from profile)
  const [fullName, setFullName] = useState(currentUser.fullName || '');
  const [whatsapp, setWhatsapp] = useState(currentUser.whatsapp || '');
  const [email, setEmail] = useState(currentUser.email || '');
  const [studentId, setStudentId] = useState(currentUser.studentId || '');

  // Work Info
  const [joiningDate, setJoiningDate] = useState('');
  const [durationWorked, setDurationWorked] = useState('');
  const [teamLeaderName, setTeamLeaderName] = useState(currentUser.teamLeaderName || '');
  const [teamLeaderWhatsapp, setTeamLeaderWhatsapp] = useState('');
  const [teamTrainerName, setTeamTrainerName] = useState(currentUser.teamTrainerName || '');
  const [teamTrainerWhatsapp, setTeamTrainerWhatsapp] = useState('');
  const [hasWorked, setHasWorked] = useState('yes');

  // Financial Info & Payment Proof
  const [amount, setAmount] = useState<number | ''>('');
  const [paidAmount, setPaidAmount] = useState<number | ''>('');
  const [paidMethod, setPaidMethod] = useState<RefundMethod>('bkash');
  const [paymentTransactionId, setPaymentTransactionId] = useState('');
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);
  const [paymentProofPreviewUrl, setPaymentProofPreviewUrl] = useState<string | null>(null);

  const [studentIdBalance, setStudentIdBalance] = useState<number | ''>('');
  const [emergencyContact, setEmergencyContact] = useState('');

  const handlePaymentProofFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      setPaymentProofFile(file);
      const url = URL.createObjectURL(file);
      setPaymentProofPreviewUrl(url);
    }
  };

  const handleRemovePaymentProofFile = () => {
    setPaymentProofFile(null);
    if (paymentProofPreviewUrl) {
      URL.revokeObjectURL(paymentProofPreviewUrl);
      setPaymentProofPreviewUrl(null);
    }
  };

  // Refund Reason & Files
  const [reasonCategory, setReasonCategory] = useState('Personal & Practical Circumstances');
  const [reasonDetail, setReasonDetail] = useState('');
  const [handwrittenApplicationFile, setHandwrittenApplicationFile] = useState<File | null>(null);
  const [handwrittenPreviewUrl, setHandwrittenPreviewUrl] = useState<string | null>(null);

  const handleHandwrittenFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      setHandwrittenApplicationFile(file);
      const url = URL.createObjectURL(file);
      setHandwrittenPreviewUrl(url);
    }
  };

  const handleRemoveHandwrittenFile = () => {
    setHandwrittenApplicationFile(null);
    if (handwrittenPreviewUrl) {
      URL.revokeObjectURL(handwrittenPreviewUrl);
      setHandwrittenPreviewUrl(null);
    }
  };

  // Payout Method & Account
  const [payoutMethod, setPayoutMethod] = useState<RefundMethod>('bkash');
  const [payoutAccount, setPayoutAccount] = useState(currentUser.whatsapp || '');

  // Bank specific fields
  const [bankDetails, setBankDetails] = useState<BankDetails>({
    accountHolderName: currentUser.fullName || '',
    bankName: '',
    accountNumber: '',
    branchName: '',
    routingNumber: '',
  });

  // Confirmation checkbox
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewModalUrl, setPreviewModalUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const showError = (msg: string) => {
      setFormError(msg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (existingRequest) {
      showError('You have already submitted a refund request (Token: ' + existingRequest.id + '). Duplicate applications from the same account are not permitted.');
      return;
    }

    if (!fullName.trim() || !whatsapp.trim() || !email.trim() || !studentId.trim()) {
      showError('Please complete all required personal details (Name, WhatsApp, Email, Student ID).');
      return;
    }

    if (!joiningDate || !durationWorked.trim() || !teamLeaderName.trim() || !teamLeaderWhatsapp.trim()) {
      showError('Please fill in all platform work details (Joining date, Duration, Team Leader name and WhatsApp).');
      return;
    }

    if (amount === '' || paidAmount === '' || Number(amount) <= 0 || Number(paidAmount) <= 0) {
      showError('Please enter valid amounts for admission fee paid and refund amount requested.');
      return;
    }

    if (!paymentTransactionId.trim()) {
      showError('Please enter the Transaction ID (TrxID) for your admission payment.');
      return;
    }

    if (!paymentProofFile) {
      showError('Please upload a clear screenshot or receipt of your admission payment.');
      return;
    }

    if (!reasonCategory) {
      showError('Please select a primary category for your refund request.');
      return;
    }

    if (!handwrittenApplicationFile) {
      showError('Please upload a clear photo of your handwritten refund application letter.');
      return;
    }

    if (!reasonDetail.trim() || reasonDetail.trim().length < 15) {
      showError('Please provide a detailed explanation for your refund request (at least 15 characters).');
      return;
    }

    if (payoutMethod === 'bank') {
      if (!bankDetails.accountHolderName || !bankDetails.bankName || !bankDetails.accountNumber) {
        showError('Please enter complete bank account details (Account Holder, Bank Name, and Account Number).');
        return;
      }
    } else {
      if (!payoutAccount.trim()) {
        showError('Please provide your payout account number or wallet ID.');
        return;
      }
    }

    if (!isConfirmed) {
      showError('Please check the confirmation declaration box before submitting.');
      return;
    }

    setIsSubmitting(true);

    let handwrittenUrl: string | undefined = undefined;
    if (handwrittenApplicationFile) {
      try {
        handwrittenUrl = await compressImageFile(handwrittenApplicationFile, 1000, 0.72);
      } catch (err) {
        console.error('File compression failed:', err);
      }
    }

    let paymentProofUrl: string | undefined = undefined;
    if (paymentProofFile) {
      try {
        paymentProofUrl = await compressImageFile(paymentProofFile, 1000, 0.72);
      } catch (err) {
        console.error('Payment proof compression failed:', err);
      }
    }

    const newRequestId = `UE-REF-${Math.floor(10000 + Math.random() * 90000)}`;
    const nowStr = new Date().toISOString().split('T')[0];

    const newRequest: RefundRequest = {
      id: newRequestId,
      userId: currentUser.id,
      fullName: fullName.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim(),
      studentId: studentId.trim(),
      joiningDate,
      durationWorked: durationWorked.trim(),
      hasWorked,
      teamLeaderName: teamLeaderName.trim(),
      teamLeaderWhatsapp: teamLeaderWhatsapp.trim(),
      teamTrainerName: teamTrainerName.trim(),
      teamTrainerWhatsapp: teamTrainerWhatsapp.trim(),
      amount: Number(amount) || 0,
      paidAmount: Number(paidAmount) || 0,
      paidMethod: paidMethod,
      paymentTransactionId: paymentTransactionId.trim(),
      transactionId: paymentTransactionId.trim(),
      paymentProofUrl: paymentProofUrl || '',
      studentIdBalance: Number(studentIdBalance) || 0,
      emergencyContact: emergencyContact.trim(),
      reasonCategory,
      reasonDetail: reasonDetail.trim(),
      handwrittenApplicationUrl: handwrittenUrl || '',
      payoutMethod,
      payoutAccount: payoutMethod === 'bank' ? bankDetails.accountNumber : payoutAccount.trim(),
      bankDetails: payoutMethod === 'bank' ? bankDetails : undefined,
      status: 'pending',
      currentStageId: 'submitted',
      submissionDate: nowStr,
      lastUpdatedDate: nowStr,
      stageLogs: [
        {
          id: `log-${Date.now()}`,
          stageId: 'submitted',
          status: 'passed',
          reviewedBy: 'System Automation',
          reviewerRoleBn: 'System Automation',
          timestamp: `${nowStr} (Instant)`,
          notes: 'Refund request registered in the system and tracking Token ID issued.'
        }
      ],
      internalNotes: []
    };

    setIsSubmitting(false);
    onSubmitSuccess(newRequest);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 text-left">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-zinc-200">
        <button
          id="form-back-btn"
          onClick={onBack}
          type="button"
          className="h-9 inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-700 hover:text-zinc-950 bg-white px-3 rounded-lg border border-zinc-300 hover:bg-zinc-50 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="text-xs text-zinc-500 font-mono tabular-nums">
          Student ID: <strong className="text-zinc-950 font-semibold">{currentUser.studentId}</strong>
        </div>
      </div>

      {/* Main Editorial Paper Form Container */}
      <div className="bg-white rounded-xl border border-zinc-200 p-5 sm:p-8 mb-6">
        {existingRequest && (
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 sm:p-5 mb-6 text-left space-y-2.5">
            <div className="flex items-center gap-2.5 text-zinc-950">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0" />
              <h3 className="text-sm sm:text-base font-bold">One Refund Request Per Student Account</h3>
            </div>
            <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
              An active refund application (Token ID: <strong className="font-mono tabular-nums text-zinc-950">{existingRequest.id}</strong>) is already registered under your account. Multiple submissions from the same account are disabled.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onSelectRequest && onSelectRequest(existingRequest)}
                className="h-10 px-4 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs sm:text-sm rounded-lg transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <span>Track Existing Refund Request</span>
              </button>
            </div>
          </div>
        )}

        <div className="pb-6 border-b border-zinc-200">
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-950 mb-1.5">
            Submit Refund Request
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
            Please fill in every section carefully. All submitted details, payment receipts, and supporting letters will be verified by our review committee.
          </p>
        </div>

        {formError && (
          <div className="mt-5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-medium flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-8">
          {/* Policy Note */}
          <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-lg">
            <h3 className="font-semibold text-zinc-950 mb-1 flex items-center gap-2 text-xs sm:text-sm">
              <AlertCircle className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Institutional Refund Policy</span>
            </h3>
            <p className="text-xs sm:text-[13px] text-zinc-600 leading-relaxed">
              Under Unity Earning platform guidelines, refund applications are evaluated strictly on verified qualifying grounds and valid payment evidence. Applications submitted with incomplete documentation or false transaction details may be declined.
            </p>
          </div>

          {/* SECTION 1: Personal Information */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 pb-2.5 border-b border-zinc-200">
              <UserCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <h2 className="text-base font-bold text-zinc-950">
                1. Personal Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="form-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white text-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  WhatsApp Number <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-3 text-zinc-400 pointer-events-none" />
                  <input
                    id="form-whatsapp"
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-mono tabular-nums text-zinc-900"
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
                    id="form-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white text-zinc-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Student ID <span className="text-rose-600">*</span>
                </label>
                <input
                  id="form-student-id"
                  type="text"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value.replace(/\D/g, ''))}
                  maxLength={7}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-mono tabular-nums text-zinc-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Emergency Contact Number (Guardian / Alternate) <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-3 text-zinc-400 pointer-events-none" />
                  <input
                    id="form-emergency"
                    type="tel"
                    required
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="Parent or guardian contact number"
                    className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-mono tabular-nums text-zinc-900"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: Platform & Work History */}
          <section className="space-y-4 pt-2">
            <div className="flex items-center gap-2 pb-2.5 border-b border-zinc-200">
              <Briefcase className="w-4 h-4 text-emerald-700 shrink-0" />
              <h2 className="text-base font-bold text-zinc-950">
                2. Platform & Work History
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Platform Joining Date <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3 top-3 text-zinc-400 pointer-events-none" />
                  <input
                    id="form-joining-date"
                    type="date"
                    required
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white text-zinc-900 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Work Duration <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 absolute left-3 top-3 text-zinc-400 pointer-events-none" />
                  <input
                    id="form-duration-worked"
                    type="text"
                    required
                    value={durationWorked}
                    onChange={(e) => setDurationWorked(e.target.value)}
                    placeholder="e.g., 1 month 15 days"
                    className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white text-zinc-900"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Have you completed any tasks on the platform? <span className="text-rose-600">*</span>
                </label>
                <div className="flex items-center gap-6 mt-1.5 text-sm">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="hasWorked"
                      value="yes"
                      checked={hasWorked === 'yes'}
                      onChange={(e) => setHasWorked(e.target.value)}
                      className="accent-emerald-700 cursor-pointer"
                    />
                    <span className="text-zinc-800 font-medium">Yes</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="hasWorked"
                      value="no"
                      checked={hasWorked === 'no'}
                      onChange={(e) => setHasWorked(e.target.value)}
                      className="accent-zinc-900 cursor-pointer"
                    />
                    <span className="text-zinc-800 font-medium">No</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Team Leader Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="form-tl-name"
                  type="text"
                  required
                  value={teamLeaderName}
                  onChange={(e) => setTeamLeaderName(e.target.value)}
                  placeholder="Enter Team Leader name"
                  className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white text-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Team Leader WhatsApp <span className="text-rose-600">*</span>
                </label>
                <input
                  id="form-tl-whatsapp"
                  type="tel"
                  required
                  value={teamLeaderWhatsapp}
                  onChange={(e) => setTeamLeaderWhatsapp(e.target.value)}
                  placeholder="017xxxxxxxx"
                  className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-mono tabular-nums text-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Team Trainer Name
                </label>
                <input
                  id="form-trainer-name"
                  type="text"
                  value={teamTrainerName}
                  onChange={(e) => setTeamTrainerName(e.target.value)}
                  placeholder="Enter Team Trainer name"
                  className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white text-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Team Trainer WhatsApp
                </label>
                <input
                  id="form-trainer-whatsapp"
                  type="tel"
                  value={teamTrainerWhatsapp}
                  onChange={(e) => setTeamTrainerWhatsapp(e.target.value)}
                  placeholder="018xxxxxxxx"
                  className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-mono tabular-nums text-zinc-900"
                />
              </div>
            </div>
          </section>

          {/* SECTION 3: Admission Payment Proof & Amounts */}
          <section className="space-y-4 pt-2">
            <div className="flex items-start gap-2 pb-2.5 border-b border-zinc-200">
              <Receipt className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
              <div>
                <h2 className="text-base font-bold text-zinc-950">
                  3. Admission Payment Proof & Amounts
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Provide the payment method used during enrollment, your Transaction ID (TrxID), and upload the payment screenshot.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Admission Fee Paid (BDT) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="form-paid-amount"
                  type="number"
                  required
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="3500"
                  className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-semibold tabular-nums text-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Payment Method Used <span className="text-rose-600">*</span>
                </label>
                <select
                  id="form-paid-method"
                  value={paidMethod}
                  onChange={(e) => setPaidMethod(e.target.value as RefundMethod)}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white text-zinc-900"
                >
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                  <option value="rocket">Rocket</option>
                  <option value="upay">Upay</option>
                  <option value="mcash">mCash</option>
                  <option value="binance">Binance</option>
                  <option value="bank">Bank Transfer</option>
                </select>
              </div>

              {/* Transaction ID Input */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <span>Transaction ID (TrxID)</span>
                    <span className="text-rose-600">*</span>
                  </span>
                  <span className="text-[11px] font-normal text-zinc-500">bKash / Nagad / Rocket / Bank Reference</span>
                </label>
                <div className="relative">
                  <Receipt className="w-4 h-4 absolute left-3 top-3 text-zinc-400 pointer-events-none" />
                  <input
                    id="form-payment-trx-id"
                    type="text"
                    required
                    value={paymentTransactionId}
                    onChange={(e) => setPaymentTransactionId(e.target.value)}
                    placeholder="e.g., 8N29XKL90"
                    className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-mono uppercase tracking-wider text-zinc-900"
                  />
                </div>
                <p className="text-[11px] text-zinc-500 mt-1">
                  Enter the exact TrxID received upon paying your admission fee.
                </p>
              </div>

              {/* Payment Screenshot File Upload */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <span>Payment Screenshot / Receipt</span>
                    <span className="text-rose-600">*</span>
                  </span>
                  <span className="text-[11px] font-normal text-zinc-500">JPG, PNG clear image</span>
                </label>

                {!paymentProofFile ? (
                  <label
                    htmlFor="form-payment-proof-file"
                    className="border border-dashed border-zinc-300 hover:border-zinc-900 bg-zinc-50/50 hover:bg-zinc-50 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-white border border-zinc-200 text-zinc-600 flex items-center justify-center mb-2">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-zinc-900">
                      Click to upload payment screenshot
                    </span>
                    <span className="text-xs text-zinc-500 mt-0.5">
                      Select a clear screenshot of the payment confirmation or statement
                    </span>
                    <input
                      id="form-payment-proof-file"
                      type="file"
                      accept="image/*"
                      onChange={handlePaymentProofFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="bg-zinc-50 rounded-xl border border-zinc-200 p-3.5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {paymentProofPreviewUrl ? (
                          <img
                            src={paymentProofPreviewUrl}
                            alt="Payment Proof Preview"
                            className="w-14 h-14 object-cover rounded-lg border border-zinc-200 bg-white"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-lg bg-white text-zinc-600 flex items-center justify-center border border-zinc-200">
                            <ImageIcon className="w-6 h-6" />
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Payment screenshot attached</span>
                          </div>
                          <p className="text-[11px] text-zinc-500 font-mono tabular-nums mt-0.5 truncate max-w-xs">
                            {paymentProofFile.name} ({(paymentProofFile.size / 1024).toFixed(1)} KB)
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {paymentProofPreviewUrl && (
                          <button
                            type="button"
                            onClick={() => setPreviewModalUrl(paymentProofPreviewUrl)}
                            className="h-8 px-3 rounded-lg bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleRemovePaymentProofFile}
                          className="h-8 px-3 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Student ID Wallet Balance (BDT)
                </label>
                <input
                  id="form-student-id-balance"
                  type="number"
                  value={studentIdBalance}
                  onChange={(e) => setStudentIdBalance(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="0"
                  className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-semibold tabular-nums text-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Requested Refund Amount (BDT) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="form-amount"
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="3500"
                  className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-semibold tabular-nums text-zinc-900"
                />
              </div>
            </div>
          </section>

          {/* SECTION 4: Refund Reason & Handwritten Letter */}
          <section className="space-y-4 pt-2">
            <div className="flex items-start gap-2 pb-2.5 border-b border-zinc-200">
              <FileText className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
              <div>
                <h2 className="text-base font-bold text-zinc-950">
                  4. Refund Reason & Handwritten Application Letter
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Attach a clear photo of your handwritten application letter and provide a full explanation below.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-3.5 text-xs text-zinc-700 space-y-1.5">
                <div className="font-semibold text-zinc-900">Handwritten Application Letter Guidelines</div>
                <ul className="list-disc list-inside space-y-1 text-zinc-600 leading-relaxed">
                  <li>Write a formal refund request neatly by hand on a clean white sheet of paper.</li>
                  <li>Include your full name, Student ID, course information, and detailed reasons for requesting a refund.</li>
                  <li>Sign at the bottom with your phone number, take a clear photo, and attach it below.</li>
                </ul>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <span>Handwritten Application Photo</span>
                    <span className="text-rose-600">*</span>
                  </span>
                  <span className="text-[11px] font-normal text-zinc-500">JPG, PNG clear image</span>
                </label>

                {!handwrittenApplicationFile ? (
                  <label
                    htmlFor="form-handwritten-app"
                    className="border border-dashed border-zinc-300 hover:border-zinc-900 bg-zinc-50/50 hover:bg-zinc-50 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-white border border-zinc-200 text-zinc-600 flex items-center justify-center mb-2">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-zinc-900">
                      Click to upload handwritten application photo
                    </span>
                    <span className="text-xs text-zinc-500 mt-0.5">
                      Select a clear mobile photo or scanned copy of the letter
                    </span>
                    <input
                      id="form-handwritten-app"
                      type="file"
                      accept="image/*"
                      onChange={handleHandwrittenFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="bg-zinc-50 rounded-xl border border-zinc-200 p-3.5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {handwrittenPreviewUrl ? (
                          <img
                            src={handwrittenPreviewUrl}
                            alt="Application Preview"
                            className="w-14 h-14 object-cover rounded-lg border border-zinc-200 bg-white"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-lg bg-white text-zinc-600 flex items-center justify-center border border-zinc-200">
                            <FileText className="w-6 h-6" />
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Handwritten letter attached</span>
                          </div>
                          <p className="text-[11px] text-zinc-500 font-mono tabular-nums mt-0.5 truncate max-w-xs">
                            {handwrittenApplicationFile.name} ({(handwrittenApplicationFile.size / 1024).toFixed(1)} KB)
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {handwrittenPreviewUrl && (
                          <button
                            type="button"
                            onClick={() => setPreviewModalUrl(handwrittenPreviewUrl)}
                            className="h-8 px-3 rounded-lg bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleRemoveHandwrittenFile}
                          className="h-8 px-3 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Primary Refund Category
                </label>
                <select
                  id="form-reason-category"
                  value={reasonCategory}
                  onChange={(e) => setReasonCategory(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white text-zinc-900"
                >
                  <option value="Personal & Practical Circumstances">Personal & Practical Circumstances</option>
                  <option value="Medical & Health Reasons">Medical & Health Reasons</option>
                  <option value="Family Financial Hardship">Family Financial Hardship</option>
                  <option value="Device or Technical Issues (Laptop/PC Failure)">Device or Technical Issues (Laptop/PC Failure)</option>
                  <option value="Academic Exams or Study Workload">Academic Exams or Study Workload</option>
                  <option value="Other Valid Grounds">Other Valid Grounds</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Detailed Explanation for Refund Request <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="form-reason-detail"
                  required
                  rows={5}
                  value={reasonDetail}
                  onChange={(e) => setReasonDetail(e.target.value)}
                  placeholder="Describe your exact circumstances and reasons for requesting a refund..."
                  className="w-full p-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white leading-relaxed text-zinc-900"
                />
                <p className="text-[11px] text-zinc-500 mt-1">
                  Provide complete context so our audit and review team can evaluate your case accurately.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION 5: Payout Account Details */}
          <section className="space-y-4 pt-2">
            <div className="flex items-center gap-2 pb-2.5 border-b border-zinc-200">
              <CreditCard className="w-4 h-4 text-emerald-700 shrink-0" />
              <h2 className="text-base font-bold text-zinc-950">
                5. Payout Account Details
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-2">
                  Preferred Payout Method <span className="text-rose-600">*</span>
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {[
                    { id: 'bkash', label: 'bKash' },
                    { id: 'nagad', label: 'Nagad' },
                    { id: 'rocket', label: 'Rocket' },
                    { id: 'upay', label: 'Upay' },
                    { id: 'mcash', label: 'mCash' },
                    { id: 'binance', label: 'Binance' },
                    { id: 'bank', label: 'Bank' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPayoutMethod(m.id as RefundMethod)}
                      className={`h-10 px-2.5 text-xs font-semibold rounded-lg border transition-colors text-center cursor-pointer ${
                        payoutMethod === m.id
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white border-zinc-300 text-zinc-700 hover:bg-zinc-50'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {payoutMethod !== 'bank' ? (
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    {payoutMethod === 'binance'
                      ? 'Binance Pay ID / USDT TRC20 Wallet Address'
                      : 'Payout Account Number / Wallet'} <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="form-payout-account"
                    type="text"
                    required
                    value={payoutAccount}
                    onChange={(e) => setPayoutAccount(e.target.value)}
                    placeholder={payoutMethod === 'binance' ? 'Binance Pay ID or USDT Address' : '017xxxxxxxx'}
                    className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 bg-white font-mono tabular-nums text-zinc-900"
                  />
                  <span className="text-[11px] text-zinc-500 mt-1 block">
                    {payoutMethod === 'binance' ? 'Ensure your Binance Pay ID or TRC20 address is accurate.' : 'Please provide an active personal mobile wallet number.'}
                  </span>
                </div>
              ) : (
                <div className="pt-2 border-t border-zinc-200 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-900">
                    <Building2 className="w-4 h-4 text-emerald-700" />
                    <span>Bank Account Details</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                        Account Holder Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="form-bank-holder"
                        type="text"
                        required
                        value={bankDetails.accountHolderName}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                        placeholder="e.g., MD TANVIR AHMED"
                        className="w-full h-10 px-3 text-xs sm:text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 uppercase text-zinc-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                        Bank Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="form-bank-name"
                        type="text"
                        required
                        value={bankDetails.bankName}
                        onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                        placeholder="e.g., Islami Bank / DBBL / City Bank"
                        className="w-full h-10 px-3 text-xs sm:text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 text-zinc-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                        Account Number <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="form-bank-acc-no"
                        type="text"
                        required
                        value={bankDetails.accountNumber}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                        placeholder="2050xxxxxxxxxxx"
                        className="w-full h-10 px-3 text-xs sm:text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 font-mono tabular-nums text-zinc-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                        Branch Name
                      </label>
                      <input
                        id="form-bank-branch"
                        type="text"
                        value={bankDetails.branchName}
                        onChange={(e) => setBankDetails({ ...bankDetails, branchName: e.target.value })}
                        placeholder="e.g., Mirpur Branch"
                        className="w-full h-10 px-3 text-xs sm:text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 text-zinc-900"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                        Routing Number (Optional)
                      </label>
                      <input
                        id="form-bank-routing"
                        type="text"
                        value={bankDetails.routingNumber}
                        onChange={(e) => setBankDetails({ ...bankDetails, routingNumber: e.target.value })}
                        placeholder="e.g., 125272641"
                        className="w-full h-10 px-3 text-xs sm:text-sm rounded-lg border border-zinc-300 focus:border-zinc-900 font-mono tabular-nums text-zinc-900"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Confirmation Checkbox */}
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                id="form-confirm-checkbox"
                type="checkbox"
                checked={isConfirmed}
                onChange={(e) => setIsConfirmed(e.target.checked)}
                className="mt-1 w-4 h-4 accent-emerald-700 rounded border-zinc-300 cursor-pointer"
              />
              <span className="text-xs sm:text-sm font-medium text-zinc-900 leading-relaxed">
                I certify that all information, transaction details, and supporting documents provided in this form are accurate, and I understand that submitting a request does not guarantee automatic approval.
              </span>
            </label>
          </div>

          {formError && (
            <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Submit */}
          <div className="pt-2 flex justify-end border-t border-zinc-200">
            <button
              id="form-submit-request-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto h-11 inline-flex items-center justify-center gap-2 px-7 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Refund Request'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Support Email Footer Note */}
      <div className="text-center pb-6">
        <p className="text-xs font-medium text-zinc-500">
          Need help? Email support:{' '}
          <a href="mailto:unityearning13@gmail.com" className="text-emerald-700 font-semibold hover:underline">
            unityearning13@gmail.com
          </a>
        </p>
      </div>

      {/* In-App Image Preview Lightbox Modal */}
      {previewModalUrl && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPreviewModalUrl(null)}
        >
          <div
            className="bg-white rounded-2xl p-4 max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col relative shadow-lg border border-zinc-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-200">
              <span className="text-xs font-bold text-zinc-900">Attached Image Preview</span>
              <button
                type="button"
                onClick={() => setPreviewModalUrl(null)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-auto flex-1 flex items-center justify-center bg-zinc-950 rounded-xl p-2">
              <img
                src={previewModalUrl}
                alt="Preview"
                className="max-h-[75vh] w-auto object-contain rounded"
              />
            </div>
            <div className="pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewModalUrl(null)}
                className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs cursor-pointer"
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
