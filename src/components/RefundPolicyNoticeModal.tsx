import React from 'react';
import { ShieldAlert, X, CheckCircle2, ArrowRight, Send } from 'lucide-react';

interface RefundPolicyNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  telegramUrl?: string;
}

export const RefundPolicyNoticeModal: React.FC<RefundPolicyNoticeModalProps> = ({
  isOpen,
  onClose,
  telegramUrl = 'https://t.me/unityearning12'
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="refund-policy-notice-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px] text-left font-['Noto_Sans_Bengali',sans-serif]"
      onClick={onClose}
    >
      <div
        id="refund-policy-notice-container"
        className="bg-white rounded-xl border border-slate-200 shadow-lg max-w-sm w-full p-4 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2 pb-2.5 mb-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-[#0F294A] border border-slate-200 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-medium text-slate-500 block leading-tight">
                ইউনিটি আর্নিং · নোটিশ
              </span>
              <h2 className="text-sm font-bold text-[#0F294A] leading-snug">
                রিফান্ড নীতিমালা সতর্কতা
              </h2>
            </div>
          </div>

          <button
            id="close-notice-cross-btn"
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-md bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title="বন্ধ করুন"
            aria-label="বন্ধ করুন"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Compact Bengali-Only Body */}
        <div className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800">
            <p className="font-semibold text-[#0F294A] mb-0.5">
              গুরুত্বপূর্ণ তথ্য:
            </p>
            <p>
              আমাদের প্ল্যাটফর্মে স্বয়ংক্রিয় রিফান্ড সুবিধা নেই। তবে উপযুক্ত কারণ ও প্রমাণ সাপেক্ষে কর্তৃপক্ষের যাচাইয়ের পর রিফান্ড বিবেচনা করা হয়।
            </p>
          </div>

          <div className="space-y-1.5 text-[11px] text-slate-700">
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
              <span>সঠিক প্রমাণ ও যৌক্তিক কারণ ছাড়া আবেদন গ্রহণযোগ্য নয়।</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
              <span>সঠিক স্টুডেন্ট আইডি ও পেমেন্ট স্ক্রিনশট দিয়ে আবেদন করুন।</span>
            </div>
          </div>
        </div>

        {/* Compact Footer Actions */}
        <div className="mt-3.5 pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[36px] text-[11px] font-medium text-slate-600 hover:text-[#0F294A] inline-flex items-center gap-1 transition-colors"
          >
            <Send className="w-3 h-3 text-slate-500" />
            <span>টেলিগ্রাম সহায়তা</span>
          </a>

          <button
            id="accept-notice-and-enter-btn"
            type="button"
            onClick={onClose}
            className="h-9 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-[#0F294A] hover:bg-[#163A66] text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            <span>বুঝেছি, প্রবেশ করুন</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
