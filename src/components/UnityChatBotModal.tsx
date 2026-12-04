import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, Mail, RefreshCw, ChevronRight } from 'lucide-react';

interface UnityChatBotModalProps {
  isOpen: boolean;
  onClose: () => void;
  supportEmail?: string;
  telegramUrl?: string;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
}

export const UnityChatBotModal: React.FC<UnityChatBotModalProps> = ({
  isOpen,
  onClose,
  supportEmail = 'unityearning13@gmail.com',
  telegramUrl = 'https://t.me/unityearning12',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: 'Welcome to Unity Earning Help Center. Select a topic below or ask a question.',
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isTyping]);

  const quickQuestions = [
    'How to apply?',
    'Review duration?',
    'Eligibility rules?',
    'Contact support?',
  ];

  const generateBotReply = (userQuery: string): string => {
    const q = userQuery.toLowerCase();

    if (q.includes('apply') || q.includes('how') || q.includes('process')) {
      return '1. Register or sign in on the homepage.\n2. Submit the form with your payment TrxID, receipt screenshot, and handwritten letter.\n3. Save your Token ID to track review progress.';
    }

    if (q.includes('duration') || q.includes('long') || q.includes('time') || q.includes('day')) {
      return 'Standard multi-stage verification takes up to 21 days across our institutional audit tiers.';
    }

    if (q.includes('eligib') || q.includes('rule') || q.includes('approve')) {
      return 'Applications require valid payment proof, a handwritten letter, and verifiable qualifying grounds.';
    }

    if (q.includes('email') || q.includes('telegram') || q.includes('contact') || q.includes('support')) {
      return `Email: ${supportEmail}\nTelegram: ${telegramUrl}`;
    }

    return `Ensure your Student ID, payment TrxID, screenshot, and letter are complete. Direct support: ${supportEmail}`;
  };

  const handleSendMessage = (textToSend?: string) => {
    const query = (textToSend || inputVal).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputVal('');
    setIsTyping(true);

    setTimeout(() => {
      const replyText = generateBotReply(query);
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: replyText,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 350);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'bot',
        text: 'Conversation cleared. How can we assist you?',
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/55 backdrop-blur-[2px]">
      <div className="bg-white w-full max-w-lg rounded-t-2xl sm:rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col h-[85dvh] sm:h-[520px] sm:max-h-[90dvh] text-left">
        {/* Header */}
        <div className="bg-[#0F294A] text-white px-4 sm:px-5 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Bot className="w-5 h-5 text-slate-200 shrink-0" />
            <div>
              <h3 className="font-bold text-sm text-white leading-tight">Help Center</h3>
              <p className="text-[11px] text-slate-300 leading-tight">Unity Earning Desk</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleResetChat}
              title="Reset"
              className="w-9 h-9 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Reset chat"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'bg-[#0F294A] text-white font-medium'
                    : 'bg-white text-slate-800 border border-slate-200'
                }`}
              >
                <div>{msg.text}</div>
                <div className={`text-[10px] mt-1 text-right font-mono tabular-nums ${
                  msg.sender === 'user' ? 'text-slate-300' : 'text-slate-400'
                }`}>
                  {msg.time}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-500">
                Replying...
              </div>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Quick Questions */}
        <div className="px-3.5 py-2 bg-white border-t border-slate-200 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(q)}
              className="h-8 px-3 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium transition-colors border border-slate-200 shrink-0 cursor-pointer whitespace-nowrap"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Ask a question..."
            className="flex-1 h-11 px-3.5 rounded-lg border border-slate-300 focus:border-[#0F294A] text-base sm:text-sm bg-white text-slate-900"
          />
          <button
            type="submit"
            disabled={!inputVal.trim() || isTyping}
            className="w-11 h-11 rounded-lg bg-[#0F294A] hover:bg-[#163A66] disabled:opacity-40 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* Footer Support Info */}
        <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-200 text-[11px] text-slate-600 flex items-center justify-between shrink-0">
          <span className="flex items-center gap-1.5 truncate">
            <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{supportEmail}</span>
          </span>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0F294A] font-semibold hover:underline flex items-center gap-0.5 shrink-0"
          >
            <span>Telegram</span>
            <ChevronRight className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
