import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCheck, Package, ShoppingBag, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

function formatRelativeTime(isoDate) {
  if (!isoDate) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(isoDate).toLocaleDateString();
}

export default function NotificationBell({ darkSurface = false }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const panelRef = useRef(null);
  const seenIdsRef = useRef(new Set());
  const initialLoadDoneRef = useRef(false);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const { data } = await api.get('/notifications');
      const list = Array.isArray(data?.notifications) ? data.notifications : [];
      const unread = Number(data?.unreadCount || 0);

      if (initialLoadDoneRef.current) {
        const freshUnread = list.filter(
          (n) => !n.isRead && !seenIdsRef.current.has(n._id)
        );
        if (freshUnread.length > 0) {
          const latest = freshUnread[0];
          toast.success(`${latest.title}: ${latest.message}`, { duration: 4500 });
        }
      }

      list.forEach((n) => seenIdsRef.current.add(n._id));
      initialLoadDoneRef.current = true;
      setNotifications(list);
      setUnreadCount(unread);
    } catch {
      // Silent retry on background poll
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      seenIdsRef.current = new Set();
      initialLoadDoneRef.current = false;
      return;
    }

    fetchNotifications();
    const timer = setInterval(fetchNotifications, 12000);
    return () => clearInterval(timer);
  }, [isAuthenticated, fetchNotifications]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!isAuthenticated) return null;

  const targetOrdersPath =
    user?.role === 'manager' || user?.role === 'store_manager'
      ? '/dashboard/manager/orders'
      : user?.role === 'admin'
      ? '/dashboard/admin/transactions'
      : '/dashboard/customer/orders';

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleNotificationClick = async (notif) => {
    setOpen(false);
    if (!notif.isRead) {
      try {
        await api.patch(`/notifications/${notif._id}/read`);
        setNotifications((prev) =>
          prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // ignore
      }
    }
    if (notif.type === 'promo_coupon') {
      if (notif.couponCode) {
        window.navigator?.clipboard?.writeText(notif.couponCode);
        toast.success(`Promo code "${notif.couponCode}" copied! Apply it at Checkout.`);
      }
      navigate('/dashboard/customer/checkout');
      return;
    }
    navigate(targetOrdersPath);
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Order notifications"
        className={`relative inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-colors cursor-pointer ${
          darkSurface
            ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
            : 'border-sand-border bg-warm-card text-earthy hover:border-emerald hover:bg-beige/60'
        }`}
      >
        <Bell className="w-4.5 h-4.5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-burnt text-white text-[11px] font-bold flex items-center justify-center shadow">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 mt-2 w-80 sm:w-96 bg-warm-card rounded-2xl border border-sand-border shadow-2xl overflow-hidden z-50"
          >
            <div className="px-4 py-3 bg-beige/55 border-b border-sand-border flex items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-sm font-bold text-earthy">
                  Order Notifications
                </h3>
                <p className="text-[11px] text-muted">
                  {unreadCount > 0 ? `${unreadCount} unread update(s)` : 'All caught up'}
                </p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-olive hover:underline cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-sand-border/70">
              {notifications.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <Package className="w-7 h-7 text-olive mx-auto mb-2 opacity-80" />
                  <p className="text-xs font-semibold text-earthy">No notifications yet</p>
                  <p className="text-[11px] text-muted mt-0.5">
                    New incoming orders and status updates will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n._id}
                    type="button"
                    onClick={() => handleNotificationClick(n)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                      n.isRead ? 'bg-warm-card hover:bg-beige/30' : 'bg-olive-tint/60 hover:bg-olive-tint'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        n.type === 'new_order' || n.type === 'promo_coupon'
                          ? 'bg-burnt-tint text-burnt border border-burnt/25'
                          : 'bg-olive-tint text-olive border border-olive/25'
                      }`}
                    >
                      {n.type === 'promo_coupon' ? (
                        <Ticket className="w-4 h-4" />
                      ) : (
                        <ShoppingBag className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-ink truncate">{n.title}</p>
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-burnt shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted mt-0.5 leading-snug">{n.message}</p>
                      <p className="text-[10px] font-medium text-muted/80 mt-1">
                        {formatRelativeTime(n.createdAt)}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
