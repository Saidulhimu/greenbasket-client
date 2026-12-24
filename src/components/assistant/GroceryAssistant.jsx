import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MessageSquare,
  X,
  Send,
  RotateCcw,
  ShoppingBasket,
  ShoppingBag,
  Check,
  ChevronDown,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const DEFAULT_SUGGESTIONS = [
  'Suggest a weekly grocery list',
  'Ingredients for chicken biryani',
  'আজকের ডিসকাউন্ট পণ্য দেখাও',
  '1000 takar moddhe bazar list dao',
  'Explain grocery units & weights',
];

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  isWelcome: true,
  text: 'Hello! I am your GreenBasket Grocery Assistant (English · বাংলা · Banglish). Ask me for weekly shopping lists, meal ingredients, unit explanations, active coupons, or in-stock alternatives!',
  products: [],
};

const getSessionStorageKey = (userId) => `gb_ai_chat_${userId || 'guest'}`;

export default function GroceryAssistant() {
  const { user, isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const userId = user?._id || user?.id || 'guest';
  const storageKey = getSessionStorageKey(userId);

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTIONS);
  const [addedIds, setAddedIds] = useState({});
  const [loading, setLoading] = useState(false);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Load persisted session chat when account changes
  useEffect(() => {
    try {
      const saved = window.sessionStorage?.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed?.messages) && parsed.messages.length > 0) {
          setMessages(parsed.messages);
        } else {
          setMessages([INITIAL_MESSAGE]);
        }
        if (Array.isArray(parsed?.suggestions) && parsed.suggestions.length > 0) {
          setSuggestions(parsed.suggestions);
        } else {
          setSuggestions(DEFAULT_SUGGESTIONS);
        }
        return;
      }
    } catch {
      // ignore corrupt session cache
    }
    setMessages([INITIAL_MESSAGE]);
    setSuggestions(DEFAULT_SUGGESTIONS);
  }, [storageKey]);

  // Persist chat cleanly in sessionStorage
  useEffect(() => {
    try {
      window.sessionStorage?.setItem(
        storageKey,
        JSON.stringify({
          messages: messages.slice(-24),
          suggestions,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [messages, suggestions, storageKey]);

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
    setLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: prompt,
        history: conversationHistory,
      });

      const nextSuggestions =
        Array.isArray(data?.followUpSuggestions) && data.followUpSuggestions.length > 0
          ? data.followUpSuggestions
          : DEFAULT_SUGGESTIONS;

      setSuggestions(nextSuggestions);

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text:
            data?.reply ||
            'Here are fresh grocery suggestions from our verified partner stores.',
          products: Array.isArray(data?.recommendedProducts) ? data.recommendedProducts : [],
          usageNotice: data?.usageNotice || '',
          originalPrompt: prompt,
        },
      ]);
    } catch {
      // Graceful non-crashing recovery with Retry option
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          text: 'Connection paused for a moment. Tap Retry below or try one of the quick grocery prompts!',
          isError: true,
          originalPrompt: prompt,
          products: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdd = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = addToCart(product, 1);
    if (!ok && !isAuthenticated) {
      setIsOpen(false);
      navigate('/login');
      return;
    }
    if (ok) {
      const id = product._id || product.id;
      setAddedIds((prev) => ({ ...prev, [id]: true }));
      setTimeout(() => {
        setAddedIds((prev) => ({ ...prev, [id]: false }));
      }, 1800);
    }
  };

  const handleAddAll = (products) => {
    const inStock = products.filter((p) => Number(p.stockQuantity ?? 1) > 0);
    if (inStock.length === 0) return;

    if (!isAuthenticated) {
      setIsOpen(false);
      navigate('/login');
      return;
    }

    const nextMarked = {};
    for (const item of inStock) {
      const ok = addToCart(item, 1);
      if (!ok) return;
      nextMarked[item._id || item.id] = true;
    }
    setAddedIds((prev) => ({ ...prev, ...nextMarked }));
    setTimeout(() => {
      setAddedIds({});
    }, 1800);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setSuggestions(DEFAULT_SUGGESTIONS);
    setInput('');
    try {
      window.sessionStorage?.removeItem(storageKey);
    } catch {
      // ignore
    }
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
        className="print:hidden fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-primary text-white font-semibold text-sm shadow-xl hover:bg-primary-hover transition-all cursor-pointer border border-white/15"
      >
        {isOpen ? (
          <>
            <ChevronDown className="w-5 h-5 text-[#A3E635]" />
            <span className="hidden sm:inline">Close Assistant</span>
          </>
        ) : (
          <>
            <MessageSquare className="w-5 h-5 text-[#A3E635]" />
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
            className="print:hidden fixed bottom-20 right-5 z-50 w-[calc(100vw-2.25rem)] sm:w-[420px] h-[585px] max-h-[calc(100vh-6.75rem)] bg-warm-card rounded-3xl border border-sand-border shadow-[0_24px_60px_-15px_rgba(15,61,46,0.28)] flex flex-col overflow-hidden"
          >
            {/* Clean Header */}
            <div className="bg-primary text-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0 border-b border-[#14532D]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/15 flex items-center justify-center shrink-0">
                  <ShoppingBasket className="w-5 h-5 text-[#A3E635]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-heading font-bold text-sm leading-tight text-white">
                      Grocery Assistant
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#22C55E]/25 text-[10px] font-semibold text-[#A3E635]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#A3E635]" />
                      EN · বাং
                    </span>
                  </div>
                  <p className="text-[11px] text-beige/85 mt-0.5">
                    Meal lists, direct cart add & live stock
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
              {messages.map((msg) => {
                const msgProducts = Array.isArray(msg.products) ? msg.products : [];
                const inStockCount = msgProducts.filter(
                  (p) => Number(p.stockQuantity ?? 1) > 0
                ).length;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-primary text-white rounded-br-sm shadow-xs'
                          : msg.isError
                          ? 'bg-[#FFF4EB] text-[#9A3412] border border-[#FDBA74] rounded-bl-sm'
                          : 'bg-warm-card text-ink border border-sand-border rounded-bl-sm shadow-[0_2px_10px_rgba(15,61,46,0.05)]'
                      }`}
                    >
                      {msg.text}

                      {msg.usageNotice && (
                        <p className="mt-2 pt-2 border-t border-border/70 text-[11px] font-medium text-muted">
                          {msg.usageNotice}
                        </p>
                      )}

                      {msg.isError && msg.originalPrompt && (
                        <button
                          type="button"
                          onClick={() => sendMessage(msg.originalPrompt)}
                          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-hover cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Retry
                        </button>
                      )}
                    </div>

                    {msgProducts.length > 0 && (
                      <div className="mt-2 w-full max-w-[94%] space-y-1.5">
                        {msgProducts.map((p) => {
                          const pid = p._id || p.id;
                          const reg = Number(p.regularPrice ?? p.price ?? 0);
                          const disc = Number(p.discountedPrice ?? 0);
                          const displayPrice = disc > 0 && disc < reg ? disc : reg;
                          const outOfStock = Number(p.stockQuantity ?? 1) <= 0;
                          const wasAdded = Boolean(addedIds[pid]);

                          return (
                            <div
                              key={pid}
                              className="group flex items-center justify-between gap-2.5 bg-warm-card border border-sand-border hover:border-emerald rounded-2xl p-2.5 transition-colors shadow-xs"
                            >
                              <Link
                                to={`/products/${pid}`}
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-2.5 min-w-0 flex-1"
                              >
                                {p.image && (
                                  <img
                                    src={p.image}
                                    alt={p.name}
                                    className="w-10 h-10 rounded-xl object-cover bg-beige shrink-0 border border-sand-border"
                                  />
                                )}
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-ink group-hover:text-primary truncate">
                                    {p.name}
                                  </p>
                                  <p className="text-[11px] text-muted truncate">
                                    {p.unit} · {p.storeName} ·{' '}
                                    <span className="font-bold text-primary">
                                      ৳{displayPrice.toFixed(0)}
                                    </span>
                                  </p>
                                </div>
                              </Link>

                              <button
                                type="button"
                                disabled={outOfStock}
                                onClick={(e) => handleQuickAdd(e, p)}
                                className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                                  outOfStock
                                    ? 'bg-beige text-muted cursor-not-allowed'
                                    : wasAdded
                                    ? 'bg-olive text-white'
                                    : 'bg-[#16A34A] hover:bg-primary text-white'
                                }`}
                              >
                                {wasAdded ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    Added
                                  </>
                                ) : outOfStock ? (
                                  'Out'
                                ) : (
                                  <>
                                    <ShoppingBag className="w-3 h-3" />
                                    + Add
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}

                        {inStockCount > 1 && (
                          <button
                            type="button"
                            onClick={() => handleAddAll(msgProducts)}
                            className="w-full py-1.5 px-3 rounded-xl bg-olive-tint border border-olive/25 hover:bg-olive hover:text-white text-olive text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            Add All {inStockCount} In-Stock Items to Cart
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {loading && (
                <div className="bg-warm-card border border-sand-border rounded-2xl rounded-bl-sm px-4 py-3 w-fit flex items-center gap-2 shadow-xs">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-olive animate-bounce [animation-delay:-0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-olive animate-bounce [animation-delay:-0.1s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-olive animate-bounce" />
                  </span>
                  <span className="text-xs font-medium text-muted">
                    Finding fresh grocery suggestions...
                  </span>
                </div>
              )}
            </div>

            {/* Always-Visible Contextual Next-Question Suggestions */}
            <div className="bg-background-soft border-t border-sand-border px-3.5 pt-2 pb-2 shrink-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-olive mb-1.5 px-0.5">
                Next suggested questions
              </p>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {suggestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    disabled={loading}
                    className="shrink-0 text-[11px] font-medium px-3 py-1.5 rounded-full bg-surface border border-sand-border text-primary hover:border-emerald hover:bg-olive-tint transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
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
                placeholder="Ask in English, বাংলা, or Banglish..."
                className="gb-input flex-1 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-emerald hover:text-primary disabled:opacity-45 transition-colors cursor-pointer shrink-0"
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
