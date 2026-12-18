import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, X, Send, RotateCcw, ShoppingBasket } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { ButtonSpinner } from '../common/LoadingScreen';

const QUICK_PROMPTS = [
  'Suggest a balanced weekly grocery list',
  'Ingredients needed for chicken biryani',
  'Healthy breakfast items in stock',
  'Explain common grocery units & weights',
];

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hello! I am your GreenBasket Grocery Assistant. Ask me about available products, meal ingredients, weekly shopping lists, unit sizes, or alternatives for out-of-stock items.',
  products: [],
};

export default function GroceryAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendMessage = async (textOverride) => {
    const prompt = (textOverride ?? input).trim();
    if (!prompt || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: prompt,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const history = messages.slice(-6).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const { data } = await api.post('/ai/chat', {
        message: prompt,
        history,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text:
            data?.reply ||
            'I checked our grocery catalog. Please refine your question and I will gladly help.',
          products: Array.isArray(data?.recommendedProducts) ? data.recommendedProducts : [],
        },
      ]);
    } catch (err) {
      const status = err?.response?.status;
      const fallbackMsg =
        status === 429
          ? 'The grocery assistant has reached its temporary request limit. Please wait a moment and try again.'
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

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <>
      {/* Floating Launcher — strictly clean MessageSquare + ShoppingBasket icon (no AI icons) */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Open GreenBasket Grocery Assistant"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#0F3D2E] text-white font-semibold text-sm shadow-xl hover:bg-[#0B2E22] transition-all cursor-pointer"
      >
        <MessageSquare className="w-5 h-5 text-emerald-300" />
        <span className="hidden sm:inline">Grocery Assistant</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 right-5 z-50 w-[calc(100vw-2.5rem)] sm:w-[400px] h-[540px] max-h-[75vh] bg-white rounded-3xl border border-stone-200 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#0F3D2E] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                  <ShoppingBasket className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-sm leading-tight">
                    Grocery Assistant
                  </h3>
                  <p className="text-[11px] text-emerald-200/85">
                    Meal plans, catalog matches & units
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMessages([INITIAL_MESSAGE])}
                  title="Reset chat"
                  className="p-2 rounded-lg text-emerald-100 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close assistant"
                  className="p-2 rounded-lg text-emerald-100 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Suggestion Chips */}
            <div className="px-4 py-2.5 bg-[#FAF9F6] border-b border-stone-200 flex gap-2 overflow-x-auto">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  disabled={loading}
                  className="shrink-0 text-[11px] font-medium px-3 py-1.5 rounded-full bg-white border border-stone-200 text-[#0F3D2E] hover:border-[#0F3D2E] transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FAF9F6]/60">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-[#0F3D2E] text-white rounded-br-sm'
                        : msg.isError
                        ? 'bg-red-50 text-red-700 border border-red-200 rounded-bl-sm'
                        : 'bg-white text-[#1C1917] border border-stone-200 rounded-bl-sm shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {Array.isArray(msg.products) && msg.products.length > 0 && (
                    <div className="mt-2 w-full max-w-[88%] space-y-1.5">
                      {msg.products.map((p) => (
                        <Link
                          key={p._id || p.id}
                          to={`/products/${p._id || p.id}`}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center justify-between gap-3 bg-white border border-stone-200 hover:border-[#0F3D2E] rounded-xl p-2.5 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1C1917] truncate">
                              {p.name}
                            </p>
                            <p className="text-[11px] text-[#57534E]">
                              {p.unit} · {p.storeName}
                            </p>
                          </div>
                          <span className="text-xs font-bold text-[#0F3D2E] shrink-0">
                            ৳{Number(p.discountedPrice || p.price || 0).toFixed(0)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-[#57534E] bg-white border border-stone-200 rounded-2xl px-4 py-2.5 w-fit">
                  <ButtonSpinner className="w-3.5 h-3.5 text-[#0F3D2E]" />
                  <span>Checking grocery catalog...</span>
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-3 bg-white border-t border-stone-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for recipes, lists, or products..."
                className="flex-1 bg-[#FAF9F6] border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0F3D2E]"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-white flex items-center justify-center hover:bg-[#0B2E22] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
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
