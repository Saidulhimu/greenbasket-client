import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const getCartStorageKey = (userId) => (userId ? `gb_cart_items_${userId}` : null);

const readStoredCart = (userId) => {
  const key = getCartStorageKey(userId);
  if (!key) return [];
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const getEffectiveUnitPrice = (item) => {
  const regular = Number(item.price ?? item.regularPrice ?? 0);
  const discounted = Number(item.discountedPrice ?? 0);
  if (discounted > 0 && discounted < regular) return discounted;
  const discountPct = Number(item.discount ?? 0);
  if (discountPct > 0 && discountPct < 100) {
    return Number((regular * (1 - discountPct / 100)).toFixed(2));
  }
  return regular;
};

export const FREE_DELIVERY_THRESHOLD = 1200;

export function CartProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const userId = user?._id || user?.id || null;
  const isCustomer = !user?.role || user?.role === 'customer';

  const [items, setItems] = useState(() => (isCustomer ? readStoredCart(userId) : []));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // Sync cart items whenever user logs in, logs out, or switches accounts
  useEffect(() => {
    if (!isAuthenticated || !userId || !isCustomer) {
      setItems([]);
      return;
    }
    setItems(readStoredCart(userId));
  }, [isAuthenticated, userId, isCustomer]);

  useEffect(() => {
    const key = getCartStorageKey(userId);
    if (!isAuthenticated || !key || !isCustomer) return;
    localStorage.setItem(key, JSON.stringify(items));
  }, [items, isAuthenticated, userId, isCustomer]);

  const addToCart = useCallback(
    (product, quantity = 1) => {
      if (!isAuthenticated || !userId) {
        toast.error('Please log in to add items to your cart.');
        return false;
      }

      if (!isCustomer) {
        toast.error(
          'Only Customer accounts can add items to cart and checkout. Please sign in as a Normal User to shop.'
        );
        return false;
      }

      const productId = product._id || product.id;
      const stock = Number(product.stockQuantity ?? product.stock ?? 99);

      if (stock <= 0 || product.availability === 'Out of Stock') {
        toast.error('This product is currently out of stock.');
        return false;
      }

      setItems((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, stock);
          return prev.map((i) => (i.productId === productId ? { ...i, quantity: nextQty } : i));
        }

        const regularPrice = Number(product.regularPrice ?? product.price ?? 0);
        const unitPrice = getEffectiveUnitPrice(product);

        return [
          ...prev,
          {
            productId,
            name: product.name,
            image: product.image,
            storeId: product.storeId || '',
            storeName: product.storeName || 'GreenBasket Store',
            category: product.category,
            unit: product.unit || '1 unit',
            regularPrice,
            price: unitPrice,
            stockQuantity: stock,
            quantity: Math.min(quantity, stock),
          },
        ];
      });

      toast.success(`${product.name} added to your cart`);
      return true;
    },
    [isAuthenticated, isCustomer, userId]
  );

  const updateQuantity = useCallback((productId, nextQuantity) => {
    if (nextQuantity <= 0) {
      setItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.productId !== productId) return item;
        const maxStock = Number(item.stockQuantity ?? 99);
        const clamped = Math.min(nextQuantity, maxStock);
        if (nextQuantity > maxStock) {
          toast.error(`Only ${maxStock} units available in stock.`);
        }
        return { ...item, quantity: clamped };
      })
    );
  }, []);

  const removeFromCart = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
    toast.success('Item removed from cart');
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    const key = getCartStorageKey(userId);
    if (key) {
      localStorage.removeItem(key);
    }
  }, [userId]);

  const summary = useMemo(() => {
    const totalQuantity = items.reduce((acc, item) => acc + item.quantity, 0);
    const regularSubtotal = items.reduce(
      (acc, item) => acc + Number(item.regularPrice || item.price) * item.quantity,
      0
    );
    const subtotal = items.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0);
    const discountSavings = Math.max(0, Number((regularSubtotal - subtotal).toFixed(2)));
    const deliveryCharge = subtotal === 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 60;
    const finalPayable = Number((subtotal + deliveryCharge).toFixed(2));
    const freeDeliveryRemaining = Math.max(
      0,
      Number((FREE_DELIVERY_THRESHOLD - subtotal).toFixed(2))
    );
    const freeDeliveryProgress = Math.min(
      100,
      Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100)
    );

    return {
      totalQuantity,
      regularSubtotal: Number(regularSubtotal.toFixed(2)),
      subtotal: Number(subtotal.toFixed(2)),
      discountSavings,
      deliveryCharge,
      finalPayable,
      freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
      freeDeliveryRemaining,
      freeDeliveryProgress,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        userId,
        cartCount: isAuthenticated && isCustomer ? summary.totalQuantity : 0,
        summary,
        drawerOpen,
        openDrawer,
        closeDrawer,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
