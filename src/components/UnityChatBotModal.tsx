import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, Mail, MessageSquare, RefreshCw, ChevronRight } from 'lucide-react';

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
      text: 'Hello! Welcome to Unity Chat — the Unity Earning Student Help Center. Ask me anything about refund eligibility, required documents, or tracking.',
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
    'How do I apply for a refund?',
    'How long does verification take?',
    'Will my refund be approved?',
    'How can I contact support?',
  ];

  const generateBotReply = (userQuery: string): string => {
    const q = userQuery.toLowerCase();

    if (q.includes('apply') || q.includes('rule') || q.includes('process') || q.includes('how')) {
      return 'How to submit a refund request on Unity Earning:\n1. Register or sign in from the home page.\n2. Fill out the application form with accurate student details, payment TrxID, screenshot, and handwritten letter.\n3. After submitting, save your Token ID to track real-time verification status.';
    }

    if (q.includes('long') || q.includes('time') || q.includes('day') || q.includes('when')) {
      return 'Standard audit review takes up to 20–24 business days across our multi-stage verification committee. Once approved, payouts are disbursed directly to your designated wallet or bank account.';
    }

    if (q.includes('approve') || q.includes('guarantee') || q.includes('eligible')) {
      return 'If you submit verifiable supporting documents, valid reasons, and accurate admission payment proof, the review committee carefully evaluates your case under institutional guidelines.';
    }

    if (q.includes('email') || q.includes('telegram') || q.includes('contact') || q.includes('support') || q.includes('help')) {
      return `For urgent assistance, contact our official helpdesk:\nEmail: ${supportEmail}\nTelegram: ${telegramUrl}`;
    }

    return `Thank you for your question. Please ensure all submitted student details, transaction ID, payment proof screenshot, and handwritten application letter are complete so our verification team can review your file promptly.\n\nFor direct assistance, reach us at ${supportEmail} or via Telegram.`;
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
    }, 450);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'bot',
        text: 'Conversation reset. How can I assist you with your refund application today?',
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-950/50 backdrop-blur-[2px]">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-lg border border-zinc-200 overflow-hidden flex flex-col h-[560px] max-h-[90vh] text-left">
        {/* Header */}
        <div className="bg-zinc-950 text-white px-5 py-4 flex items-center justify-between shrink-0 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-emerald-400 shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base leading-tight text-white">Unity Chat</h3>
              <p className="text-[11px] text-zinc-400 leading-tight mt-0.5">
                Automated Support · Unity Earning
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleResetChat}
              title="Reset Conversation"
              className="w-8 h-8 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Reset chat"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#fafafa]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'bg-zinc-900 text-white font-medium'
                    : 'bg-white text-zinc-800 border border-zinc-200'
                }`}
              >
                {msg.sender === 'bot' && (
                  <div className="text-[11px] font-semibold text-emerald-700 mb-1">
                    Unity Support
                  </div>
                )}
                <div>{msg.text}</div>
                <div className="text-[10px] mt-1.5 text-right font-mono tabular-nums text-zinc-400">
                  {msg.time}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-zinc-500">
                Preparing response...
              </div>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Quick Questions */}
        <div className="px-3.5 py-2 bg-white border-t border-zinc-200 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-[11px] font-medium text-zinc-400 shrink-0 flex items-center gap-1 pr-1">
            <MessageSquare className="w-3 h-3 text-zinc-400" />
            FAQ:
          </span>
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(q)}
              className="px-2.5 py-1 rounded-md bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[11px] font-medium transition-colors border border-zinc-200 shrink-0 cursor-pointer"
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
          className="p-3 bg-white border-t border-zinc-200 flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Ask any question regarding your refund..."
            className="flex-1 h-10 px-3.5 rounded-lg border border-zinc-300 focus:border-zinc-900 text-xs sm:text-sm bg-white text-zinc-900"
          />
          <button
            type="submit"
            disabled={!inputVal.trim() || isTyping}
            className="w-10 h-10 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* Footer Support Info */}
        <div className="bg-zinc-50 px-4 py-2 border-t border-zinc-200 text-[11px] text-zinc-600 flex items-center justify-between shrink-0">
          <span className="flex items-center gap-1.5 text-zinc-600">
            <Mail className="w-3.5 h-3.5 text-zinc-500" />
            <span>{supportEmail}</span>
          </span>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-800 font-semibold hover:underline flex items-center gap-0.5"
          >
            <span>Telegram Support</span>
            <ChevronRight className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
