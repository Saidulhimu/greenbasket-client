import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const STORAGE_KEY = 'gb_cart_items';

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

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = useCallback((product, quantity = 1) => {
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
  }, []);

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
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const summary = useMemo(() => {
    const totalQuantity = items.reduce((acc, item) => acc + item.quantity, 0);
    const regularSubtotal = items.reduce(
      (acc, item) => acc + Number(item.regularPrice || item.price) * item.quantity,
      0
    );
    const subtotal = items.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0);
    const discountSavings = Math.max(0, Number((regularSubtotal - subtotal).toFixed(2)));
    const deliveryCharge = subtotal === 0 ? 0 : subtotal >= 1200 ? 0 : 60;
    const finalPayable = Number((subtotal + deliveryCharge).toFixed(2));

    return {
      totalQuantity,
      regularSubtotal: Number(regularSubtotal.toFixed(2)),
      subtotal: Number(subtotal.toFixed(2)),
      discountSavings,
      deliveryCharge,
      finalPayable,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        userId: user?._id || user?.id || null,
        cartCount: summary.totalQuantity,
        summary,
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
