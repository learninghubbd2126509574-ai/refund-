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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-[2px] text-left font-['Noto_Sans_Bengali',sans-serif]"
      onClick={onClose}
    >
      <div
        id="refund-policy-notice-container"
        className="bg-white rounded-xl border border-zinc-200 shadow-lg max-w-sm w-full p-4 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2 pb-3 mb-3 border-b border-zinc-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-medium text-zinc-500 block leading-tight">
                অফিসিয়াল নোটিশ · ইউনিটি আর্নিং
              </span>
              <h2 className="text-sm font-bold text-zinc-950 leading-snug">
                রিফান্ড পলিসি সতর্কতা
              </h2>
            </div>
          </div>

          <button
            id="close-notice-cross-btn"
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-md bg-white hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 border border-zinc-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title="বন্ধ করুন"
            aria-label="বন্ধ করুন"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Compact Bengali-Only Body */}
        <div className="space-y-3 text-xs text-zinc-700 leading-relaxed">
          <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200 text-zinc-900">
            <p className="font-semibold text-amber-950 mb-0.5">
              জরুরি অবগতি:
            </p>
            <p className="text-zinc-800">
              আমাদের প্ল্যাটফর্মে সাধারণ কোনো স্বয়ংক্রিয় রিফান্ড পলিসি নেই। তবে বাস্তব ও প্রমাণিত সমস্যার ক্ষেত্রে কর্তৃপক্ষের যাচাই-বাছাই সাপেক্ষে রিফান্ড আবেদন বিবেচনা করা হয়।
            </p>
          </div>

          <div className="space-y-1.5 text-[11px] text-zinc-700">
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
              <span>যথাযথ প্রমাণ ও যৌক্তিক কারণ ছাড়া আবেদন গ্রহণযোগ্য নয়।</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
              <span>সঠিক স্টুডেন্ট আইডি, পেমেন্ট স্ক্রিনশট ও তথ্য দিয়ে আবেদন করুন।</span>
            </div>
          </div>
        </div>

        {/* Compact Footer Actions */}
        <div className="mt-4 pt-3 border-t border-zinc-200 flex items-center justify-between gap-2">
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-medium text-zinc-600 hover:text-zinc-950 inline-flex items-center gap-1 transition-colors"
          >
            <Send className="w-3 h-3 text-zinc-500" />
            <span>টেলিগ্রাম হেল্প</span>
          </a>

          <button
            id="accept-notice-and-enter-btn"
            type="button"
            onClick={onClose}
            className="h-8 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            <span>বুঝেছি, প্রবেশ করুন</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
