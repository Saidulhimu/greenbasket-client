import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MessageSquare,
  X,
  Send,
  RotateCcw,
  ShoppingBasket,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';

const QUICK_PROMPTS = [
  'Suggest a weekly grocery list',
  'Ingredients for chicken biryani',
  'Healthy breakfast items in stock',
  'Explain grocery units & weights',
];

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  isWelcome: true,
  text: 'Hello! I am your GreenBasket Grocery Assistant. Say hi or ask me about available groceries, meal plans, weekly shopping lists, unit sizes, or alternatives for out-of-stock items.',
  products: [],
};

export default function GroceryAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen]);

  const sendMessage = async (textOverride) => {
    const prompt = (textOverride ?? input).trim();
    if (!prompt || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: prompt,
    };

    const conversationHistory = messages
      .filter((m) => !m.isWelcome && !m.isError)
      .slice(-6)
      .map((m) => ({
        role: m.role,
        text: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setShowSuggestions(false);
    setLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: prompt,
        history: conversationHistory,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text:
            data?.reply ||
            'I checked our grocery catalog. Let me know what else you would like to find!',
          products: Array.isArray(data?.recommendedProducts) ? data.recommendedProducts : [],
        },
      ]);
    } catch (err) {
      const status = err?.response?.status;
      const fallbackMsg =
        status === 429
          ? 'The Grocery Assistant is momentarily busy due to high demand. Please wait a few seconds and try again.'
          : getErrorMessage(
              err,
              'Could not reach the Grocery Assistant right now. Please try again shortly.'
            );

      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          text: fallbackMsg,
          isError: true,
          products: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setShowSuggestions(true);
    setInput('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <>
      {/* Floating Launcher (Zero AI icons) */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? 'Minimize Grocery Assistant' : 'Open GreenBasket Grocery Assistant'}
        className="print:hidden fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-earthy text-warm-card font-semibold text-sm shadow-xl hover:bg-earthy-hover transition-all cursor-pointer border border-sand-border/30"
      >
        {isOpen ? (
          <>
            <ChevronDown className="w-5 h-5 text-[#F3C08C]" />
            <span className="hidden sm:inline">Close Assistant</span>
          </>
        ) : (
          <>
            <MessageSquare className="w-5 h-5 text-[#F3C08C]" />
            <span className="hidden sm:inline">Grocery Assistant</span>
          </>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="print:hidden fixed bottom-20 right-5 z-50 w-[calc(100vw-2.25rem)] sm:w-[410px] h-[560px] max-h-[calc(100vh-6.75rem)] bg-warm-card rounded-3xl border border-sand-border shadow-[0_24px_60px_-15px_rgba(46,36,27,0.28)] flex flex-col overflow-hidden"
          >
            {/* Clean Header */}
            <div className="bg-earthy text-warm-card px-5 py-3.5 flex items-center justify-between gap-3 shrink-0 border-b border-[#5A3418]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/15 flex items-center justify-center shrink-0">
                  <ShoppingBasket className="w-5 h-5 text-[#F3C08C]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-heading font-bold text-sm leading-tight text-warm-card">
                      Grocery Assistant
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-olive/90 text-[10px] font-semibold text-cream">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B7E084]" />
                      Online
                    </span>
                  </div>
                  <p className="text-[11px] text-beige/85 mt-0.5">
                    Meal plans, catalog matches & units
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  title="New conversation"
                  aria-label="Reset conversation"
                  className="p-2 rounded-lg text-beige hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close assistant"
                  className="p-2 rounded-lg text-beige hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Chat Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-cream">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-earthy text-warm-card rounded-br-sm shadow-xs'
                        : msg.isError
                        ? 'bg-red-50 text-red-700 border border-red-200 rounded-bl-sm'
                        : 'bg-warm-card text-ink border border-sand-border rounded-bl-sm shadow-[0_2px_10px_rgba(112,66,31,0.05)]'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {Array.isArray(msg.products) && msg.products.length > 0 && (
                    <div className="mt-2 w-full max-w-[90%] space-y-1.5">
                      {msg.products.map((p) => (
                        <Link
                          key={p._id || p.id}
                          to={`/products/${p._id || p.id}`}
                          onClick={() => setIsOpen(false)}
                          className="group flex items-center justify-between gap-3 bg-warm-card border border-sand-border hover:border-earthy rounded-2xl p-2.5 transition-all shadow-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {p.image && (
                              <img
                                src={p.image}
                                alt={p.name}
                                className="w-10 h-10 rounded-xl object-cover bg-beige shrink-0 border border-sand-border"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-ink group-hover:text-earthy truncate">
                                {p.name}
                              </p>
                              <p className="text-[11px] text-muted truncate">
                                {p.unit} · {p.storeName}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {(() => {
                              const reg = Number(p.regularPrice ?? p.price ?? 0);
                              const disc = Number(p.discountedPrice ?? 0);
                              const displayPrice = disc > 0 && disc < reg ? disc : reg;
                              return (
                                <div className="text-right">
                                  <span className="text-xs font-bold text-earthy">
                                    ৳{displayPrice.toFixed(0)}
                                  </span>
                                  {disc > 0 && disc < reg && (
                                    <span className="ml-1 text-[10px] text-muted/70 line-through">
                                      ৳{reg.toFixed(0)}
                                    </span>
                                  )}
                                </div>
                              );
                            })()}
                            <ArrowUpRight className="w-3.5 h-3.5 text-olive" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="bg-warm-card border border-sand-border rounded-2xl rounded-bl-sm px-4 py-3 w-fit flex items-center gap-2 shadow-xs">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-olive animate-bounce [animation-delay:-0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-olive animate-bounce [animation-delay:-0.1s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-olive animate-bounce" />
                  </span>
                  <span className="text-xs font-medium text-muted">
                    Finding grocery suggestions...
                  </span>
                </div>
              )}
            </div>

            {/* Suggested Prompts positioned cleanly right above the Chat Input */}
            <div className="bg-beige/45 border-t border-sand-border px-4 pt-2.5 pb-1.5 shrink-0">
              <div className="flex items-center justify-between mb-1.5 px-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  Suggested prompts
                </span>
                <button
                  type="button"
                  onClick={() => setShowSuggestions((v) => !v)}
                  className="text-[11px] font-semibold text-earthy hover:underline cursor-pointer"
                >
                  {showSuggestions ? 'Hide' : 'Show'}
                </button>
              </div>
              {showSuggestions && (
                <div className="flex flex-wrap gap-1.5 pb-1">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      disabled={loading}
                      className="text-[11px] font-medium px-2.5 py-1.5 rounded-xl bg-warm-card border border-sand-border text-earthy hover:border-earthy hover:bg-beige/60 transition-colors cursor-pointer text-left disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Message Input Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-3 bg-warm-card border-t border-sand-border flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about groceries, meals, or prices..."
                className="gb-input flex-1 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="w-10 h-10 rounded-xl bg-earthy text-warm-card flex items-center justify-center hover:bg-earthy-hover disabled:opacity-45 transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
