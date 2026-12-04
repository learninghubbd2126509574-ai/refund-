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
  const [paidMethod, setPaidMethod] = useState<RefundMethod | ''>('');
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
      showError('Duplicate application detected (Token: ' + existingRequest.id + ').');
      return;
    }

    if (!fullName.trim() || !whatsapp.trim() || !email.trim() || !studentId.trim()) {
      showError('Please complete all required applicant fields.');
      return;
    }

    if (!joiningDate || !durationWorked.trim() || !teamLeaderName.trim() || !teamLeaderWhatsapp.trim()) {
      showError('Please complete joining date, duration, and Team Leader details.');
      return;
    }

    if (amount === '' || paidAmount === '' || Number(amount) <= 0 || Number(paidAmount) <= 0) {
      showError('Please enter valid amounts for admission fee paid and refund requested.');
      return;
    }

    if (!paidMethod) {
      showError('Please select the payment method you used to pay the admission fee.');
      return;
    }

    if (!paymentTransactionId.trim()) {
      showError('Please enter your admission payment Transaction ID (TrxID).');
      return;
    }

    if (!paymentProofFile) {
      showError('Please upload a payment confirmation screenshot for your selected payment method.');
      return;
    }

    if (!reasonCategory) {
      showError('Please select a refund category.');
      return;
    }

    if (!handwrittenApplicationFile) {
      showError('Please upload a clear photo of your handwritten application letter.');
      return;
    }

    if (!reasonDetail.trim() || reasonDetail.trim().length < 15) {
      showError('Please enter a detailed explanation (at least 15 characters).');
      return;
    }

    if (payoutMethod === 'bank') {
      if (!bankDetails.accountHolderName || !bankDetails.bankName || !bankDetails.accountNumber) {
        showError('Please enter complete bank account details.');
        return;
      }
    } else {
      if (!payoutAccount.trim()) {
        showError('Please enter your payout wallet or account number.');
        return;
      }
    }

    if (!isConfirmed) {
      showError('Please accept the declaration checkbox before submitting.');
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
        paymentProofUrl = await compressImageFile(paymentProofFile, 850, 0.68);
      } catch (err) {
        console.error('Payment proof compression failed:', err);
      }
    }

    if (!paymentProofUrl) {
      setIsSubmitting(false);
      showError('Could not process your payment confirmation screenshot. Please try another JPG or PNG image.');
      return;
    }

    const newRequestId = `UE-REF-${Math.floor(10000 + Math.random() * 90000)}`;
    const nowLocal = new Date();
    const nowStr = `${nowLocal.getFullYear()}-${String(nowLocal.getMonth() + 1).padStart(2, '0')}-${String(nowLocal.getDate()).padStart(2, '0')}`;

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
      paidMethod: paidMethod as RefundMethod,
      paymentTransactionId: paymentTransactionId.trim(),
      transactionId: paymentTransactionId.trim(),
      paymentProofUrl: paymentProofUrl,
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

  const paymentMethodLabels: Record<RefundMethod, string> = {
    bkash: 'bKash',
    nagad: 'Nagad',
    rocket: 'Rocket',
    upay: 'Upay',
    mcash: 'mCash',
    binance: 'Binance',
    bank: 'Bank Transfer',
  };

  const selectedPaidMethodLabel = paidMethod ? paymentMethodLabels[paidMethod] : '';

  const inputClass =
    'w-full h-11 px-3 text-base sm:text-sm rounded-lg border border-slate-300 focus:border-[#0F294A] bg-white text-slate-900';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5 sm:py-8 text-left">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
        <button
          id="form-back-btn"
          onClick={onBack}
          type="button"
          className="h-10 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700 hover:text-[#0F294A] bg-white px-3.5 rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="text-xs text-slate-500 font-mono tabular-nums">
          ID: <strong className="text-[#0F294A] font-semibold">{currentUser.studentId}</strong>
        </div>
      </div>

      {/* Main Form Container */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-7 mb-6">
        {existingRequest && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-5 space-y-2.5">
            <div className="flex items-center gap-2 text-[#0F294A]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <h3 className="text-sm font-bold">Active Application Exists ({existingRequest.id})</h3>
            </div>
            <button
              type="button"
              onClick={() => onSelectRequest && onSelectRequest(existingRequest)}
              className="h-10 px-4 bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
            >
              Track Existing Request
            </button>
          </div>
        )}

        <div className="pb-4 border-b border-slate-200">
          <h1 className="text-lg sm:text-2xl font-bold text-[#0F294A] mb-1">
            Refund Application Form
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Complete all required fields accurately for departmental verification.
          </p>
        </div>

        {formError && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-7">
          {/* SECTION 1: Applicant Information */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
              <UserCheck className="w-4 h-4 text-[#0F294A] shrink-0" />
              <h2 className="text-sm sm:text-base font-bold text-[#0F294A]">
                1. Applicant Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="form-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  WhatsApp Number <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                  <input
                    id="form-whatsapp"
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className={`${inputClass} pl-9 font-mono tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                  <input
                    id="form-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Student ID <span className="text-rose-600">*</span>
                </label>
                <input
                  id="form-student-id"
                  type="text"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value.replace(/\D/g, ''))}
                  maxLength={7}
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Guardian / Emergency Contact <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                  <input
                    id="form-emergency"
                    type="tel"
                    required
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="017xxxxxxxx"
                    className={`${inputClass} pl-9 font-mono tabular-nums`}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: Enrollment & Team */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
              <Briefcase className="w-4 h-4 text-[#0F294A] shrink-0" />
              <h2 className="text-sm sm:text-base font-bold text-[#0F294A]">
                2. Enrollment &amp; Team Info
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Joining Date <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                  <input
                    id="form-joining-date"
                    type="date"
                    required
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className={`${inputClass} pl-9 tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Work Duration <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                  <input
                    id="form-duration-worked"
                    type="text"
                    required
                    value={durationWorked}
                    onChange={(e) => setDurationWorked(e.target.value)}
                    placeholder="e.g., 1 month"
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Completed any platform tasks? <span className="text-rose-600">*</span>
                </label>
                <div className="flex items-center gap-6 text-sm">
                  <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
                    <input
                      type="radio"
                      name="hasWorked"
                      value="yes"
                      checked={hasWorked === 'yes'}
                      onChange={(e) => setHasWorked(e.target.value)}
                      className="accent-[#0F294A] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-slate-800 font-medium">Yes</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
                    <input
                      type="radio"
                      name="hasWorked"
                      value="no"
                      checked={hasWorked === 'no'}
                      onChange={(e) => setHasWorked(e.target.value)}
                      className="accent-slate-900 w-4 h-4 cursor-pointer"
                    />
                    <span className="text-slate-800 font-medium">No</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Team Leader Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="form-tl-name"
                  type="text"
                  required
                  value={teamLeaderName}
                  onChange={(e) => setTeamLeaderName(e.target.value)}
                  placeholder="Team Leader name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Team Leader WhatsApp <span className="text-rose-600">*</span>
                </label>
                <input
                  id="form-tl-whatsapp"
                  type="tel"
                  required
                  value={teamLeaderWhatsapp}
                  onChange={(e) => setTeamLeaderWhatsapp(e.target.value)}
                  placeholder="017xxxxxxxx"
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Team Trainer Name
                </label>
                <input
                  id="form-trainer-name"
                  type="text"
                  value={teamTrainerName}
                  onChange={(e) => setTeamTrainerName(e.target.value)}
                  placeholder="Optional"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Team Trainer WhatsApp
                </label>
                <input
                  id="form-trainer-whatsapp"
                  type="tel"
                  value={teamTrainerWhatsapp}
                  onChange={(e) => setTeamTrainerWhatsapp(e.target.value)}
                  placeholder="Optional"
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>
            </div>
          </section>

          {/* SECTION 3: Payment Proof */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
              <Receipt className="w-4 h-4 text-[#0F294A] shrink-0" />
              <h2 className="text-sm sm:text-base font-bold text-[#0F294A]">
                3. Admission Payment Verification
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fee Paid (BDT) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="form-paid-amount"
                  type="number"
                  required
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className={`${inputClass} font-semibold tabular-nums`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Method Used <span className="text-rose-600">*</span>
                </label>
                <select
                  id="form-paid-method"
                  required
                  value={paidMethod}
                  onChange={(e) => setPaidMethod(e.target.value as RefundMethod | '')}
                  className={inputClass}
                >
                  <option value="">Select payment method</option>
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                  <option value="rocket">Rocket</option>
                  <option value="upay">Upay</option>
                  <option value="mcash">mCash</option>
                  <option value="binance">Binance</option>
                  <option value="bank">Bank Transfer</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Transaction ID (TrxID) <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Receipt className="w-4 h-4 absolute left-3 top-3.5 text-slate-400 pointer-events-none" />
                  <input
                    id="form-payment-trx-id"
                    type="text"
                    required
                    value={paymentTransactionId}
                    onChange={(e) => setPaymentTransactionId(e.target.value)}
                    placeholder="e.g., 8N29XKL90"
                    className={`${inputClass} pl-9 font-mono uppercase tracking-wider`}
                  />
                </div>
              </div>

              {/* Payment Confirmation Screenshot File Upload */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {selectedPaidMethodLabel
                    ? `${selectedPaidMethodLabel} Payment Confirmation Screenshot`
                    : 'Payment Confirmation Screenshot'}{' '}
                  <span className="text-rose-600">*</span>
                </label>

                {!paymentProofFile ? (
                  <label
                    htmlFor="form-payment-proof-file"
                    className="border border-dashed border-slate-300 hover:border-[#0F294A] bg-slate-50 hover:bg-slate-100/70 rounded-xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
                  >
                    <ImageIcon className="w-6 h-6 text-[#0F294A] mb-1.5" />
                    <span className="text-xs sm:text-sm font-semibold text-slate-900">
                      {selectedPaidMethodLabel
                        ? `Upload ${selectedPaidMethodLabel} Confirmation Screenshot`
                        : 'Upload Payment Confirmation Screenshot'}
                    </span>
                    <span className="text-[11px] text-slate-500 mt-0.5">
                      {selectedPaidMethodLabel
                        ? `Clear ${selectedPaidMethodLabel} receipt showing confirmed transaction (JPG or PNG)`
                        : 'Screenshot confirming the payment sent via your selected method (JPG or PNG)'}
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
                  <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3 min-w-0">
                      {paymentProofPreviewUrl && (
                        <img
                          src={paymentProofPreviewUrl}
                          alt="Payment Proof Preview"
                          className="w-12 h-12 object-cover rounded-lg border border-slate-200 bg-white shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Screenshot attached</span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-mono truncate max-w-[180px] sm:max-w-xs">
                          {paymentProofFile.name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {paymentProofPreviewUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewModalUrl(paymentProofPreviewUrl)}
                          className="h-9 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleRemovePaymentProofFile}
                        className="h-9 px-3 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ID Wallet Balance (BDT)
                </label>
                <input
                  id="form-student-id-balance"
                  type="number"
                  value={studentIdBalance}
                  onChange={(e) => setStudentIdBalance(e.target.value === '' ? '' : Number(e.target.value))}
                  className={`${inputClass} font-semibold tabular-nums`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Refund Requested (BDT) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="form-amount"
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className={`${inputClass} font-semibold tabular-nums`}
                />
              </div>
            </div>
          </section>

          {/* SECTION 4: Grounds & Handwritten Letter */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
              <FileText className="w-4 h-4 text-[#0F294A] shrink-0" />
              <h2 className="text-sm sm:text-base font-bold text-[#0F294A]">
                4. Reason &amp; Handwritten Letter
              </h2>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Handwritten Application Photo <span className="text-rose-600">*</span>
                </label>

                {!handwrittenApplicationFile ? (
                  <label
                    htmlFor="form-handwritten-app"
                    className="border border-dashed border-slate-300 hover:border-[#0F294A] bg-slate-50 hover:bg-slate-100/70 rounded-xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
                  >
                    <UploadCloud className="w-6 h-6 text-[#0F294A] mb-1.5" />
                    <span className="text-xs sm:text-sm font-semibold text-slate-900">
                      Upload Handwritten Letter
                    </span>
                    <span className="text-[11px] text-slate-500 mt-0.5">
                      Signed paper letter with name, Student ID, and phone number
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
                  <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3 min-w-0">
                      {handwrittenPreviewUrl && (
                        <img
                          src={handwrittenPreviewUrl}
                          alt="Application Preview"
                          className="w-12 h-12 object-cover rounded-lg border border-slate-200 bg-white shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Letter attached</span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-mono truncate max-w-[180px] sm:max-w-xs">
                          {handwrittenApplicationFile.name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {handwrittenPreviewUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewModalUrl(handwrittenPreviewUrl)}
                          className="h-9 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleRemoveHandwrittenFile}
                        className="h-9 px-3 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Refund Category
                </label>
                <select
                  id="form-reason-category"
                  value={reasonCategory}
                  onChange={(e) => setReasonCategory(e.target.value)}
                  className={inputClass}
                >
                  <option value="Personal & Practical Circumstances">Personal &amp; Practical Circumstances</option>
                  <option value="Medical & Health Reasons">Medical &amp; Health Reasons</option>
                  <option value="Family Financial Hardship">Family Financial Hardship</option>
                  <option value="Device or Technical Issues (Laptop/PC Failure)">Device or Technical Issues</option>
                  <option value="Academic Exams or Study Workload">Academic Workload</option>
                  <option value="Other Valid Grounds">Other Valid Grounds</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Detailed Explanation <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="form-reason-detail"
                  required
                  rows={4}
                  value={reasonDetail}
                  onChange={(e) => setReasonDetail(e.target.value)}
                  placeholder="Briefly state your reason for requesting a refund..."
                  className="w-full p-3 text-base sm:text-sm rounded-lg border border-slate-300 focus:border-[#0F294A] bg-white leading-relaxed text-slate-900"
                />
              </div>
            </div>
          </section>

          {/* SECTION 5: Payout Details */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
              <CreditCard className="w-4 h-4 text-[#0F294A] shrink-0" />
              <h2 className="text-sm sm:text-base font-bold text-[#0F294A]">
                5. Payout Account
              </h2>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Payout Method <span className="text-rose-600">*</span>
                </label>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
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
                      className={`h-11 px-2 text-xs font-semibold rounded-lg border transition-colors text-center cursor-pointer whitespace-nowrap ${
                        payoutMethod === m.id
                          ? 'bg-[#0F294A] text-white border-[#0F294A]'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {payoutMethod !== 'bank' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {payoutMethod === 'binance'
                      ? 'Binance Pay ID / USDT TRC20 Address'
                      : 'Payout Account Number'} <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="form-payout-account"
                    type="text"
                    required
                    value={payoutAccount}
                    onChange={(e) => setPayoutAccount(e.target.value)}
                    placeholder={payoutMethod === 'binance' ? 'Binance Pay ID' : '017xxxxxxxx'}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
              ) : (
                <div className="pt-2 border-t border-slate-200 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0F294A]">
                    <Building2 className="w-4 h-4" />
                    <span>Bank Transfer Details</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Account Holder <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="form-bank-holder"
                        type="text"
                        required
                        value={bankDetails.accountHolderName}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                        placeholder="MD TANVIR AHMED"
                        className={`${inputClass} uppercase`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Bank Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="form-bank-name"
                        type="text"
                        required
                        value={bankDetails.bankName}
                        onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                        placeholder="Islami Bank / DBBL"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Account Number <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="form-bank-acc-no"
                        type="text"
                        required
                        value={bankDetails.accountNumber}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                        placeholder="2050xxxxxxxxxxx"
                        className={`${inputClass} font-mono tabular-nums`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Branch Name
                      </label>
                      <input
                        id="form-bank-branch"
                        type="text"
                        value={bankDetails.branchName}
                        onChange={(e) => setBankDetails({ ...bankDetails, branchName: e.target.value })}
                        placeholder="Mirpur Branch"
                        className={inputClass}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Routing Number (Optional)
                      </label>
                      <input
                        id="form-bank-routing"
                        type="text"
                        value={bankDetails.routingNumber}
                        onChange={(e) => setBankDetails({ ...bankDetails, routingNumber: e.target.value })}
                        placeholder="125272641"
                        className={`${inputClass} font-mono tabular-nums`}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Declaration Checkbox */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                id="form-confirm-checkbox"
                type="checkbox"
                checked={isConfirmed}
                onChange={(e) => setIsConfirmed(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#0F294A] rounded border-slate-300 cursor-pointer shrink-0"
              />
              <span className="text-xs font-medium text-slate-800 leading-relaxed">
                I confirm that all submitted information and documents are authentic and accurate.
              </span>
            </label>
          </div>

          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Submit */}
          <div className="pt-3 flex justify-end border-t border-slate-200">
            <button
              id="form-submit-request-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto h-12 inline-flex items-center justify-center gap-2 px-7 rounded-lg bg-[#0F294A] hover:bg-[#163A66] disabled:opacity-50 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Application'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Image Preview Modal */}
      {previewModalUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPreviewModalUrl(null)}
        >
          <div
            className="bg-white rounded-2xl p-4 max-w-2xl w-full max-h-[90dvh] overflow-hidden flex flex-col relative shadow-lg border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-900">Image Preview</span>
              <button
                type="button"
                onClick={() => setPreviewModalUrl(null)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-auto flex-1 flex items-center justify-center bg-slate-950 rounded-xl p-2">
              <img
                src={previewModalUrl}
                alt="Preview"
                className="max-h-[70dvh] w-auto object-contain rounded"
              />
            </div>
            <div className="pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewModalUrl(null)}
                className="h-10 px-4 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs cursor-pointer"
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
