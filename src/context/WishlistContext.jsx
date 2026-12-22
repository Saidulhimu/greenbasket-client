import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const isCustomer = !user?.role || user?.role === 'customer';

  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadWishlist = useCallback(async () => {
    if (!isAuthenticated || !isCustomer) {
      setWishlistProducts([]);
      setWishlistIds([]);
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.get('/customer/wishlist');
      setWishlistProducts(Array.isArray(data?.products) ? data.products : []);
      setWishlistIds(Array.isArray(data?.wishlistIds) ? data.wishlistIds : []);
    } catch {
      // Keep UI responsive if offline
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isCustomer]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const idSet = useMemo(() => new Set(wishlistIds.map(String)), [wishlistIds]);

  const isWishlisted = useCallback(
    (productId) => idSet.has(String(productId)),
    [idSet]
  );

  const toggleWishlist = useCallback(
    async (product) => {
      const productId = product?._id || product?.id;
      if (!productId) return false;

      if (!isAuthenticated) {
        toast.error('Please sign in to save items to your Wishlist.');
        return { requiresAuth: true };
      }

      if (!isCustomer) {
        toast.error('Only Customer accounts can save items to a Wishlist.');
        return { blockedRole: true };
      }

      const wasSaved = idSet.has(String(productId));

      // Optimistic update for snappy UI
      setWishlistIds((prev) =>
        wasSaved
          ? prev.filter((id) => String(id) !== String(productId))
          : [...prev, String(productId)]
      );
      if (wasSaved) {
        setWishlistProducts((prev) =>
          prev.filter((p) => String(p._id || p.id) !== String(productId))
        );
      } else {
        setWishlistProducts((prev) => {
          const exists = prev.some((p) => String(p._id || p.id) === String(productId));
          return exists ? prev : [product, ...prev];
        });
      }

      try {
        const { data } = await api.post(`/customer/wishlist/${productId}/toggle`);
        if (Array.isArray(data?.wishlistIds)) {
          setWishlistIds(data.wishlistIds);
        }
        toast.success(
          data?.wishlisted
            ? `Saved "${product.name}" to your Wishlist`
            : `Removed "${product.name}" from Wishlist`
        );
        return { wishlisted: Boolean(data?.wishlisted) };
      } catch (err) {
        await loadWishlist();
        toast.error(getErrorMessage(err, 'Could not update Wishlist right now.'));
        return { error: true };
      }
    },
    [idSet, isAuthenticated, isCustomer, loadWishlist]
  );

  const removeFromWishlist = useCallback(
    async (productId) => {
      setWishlistIds((prev) => prev.filter((id) => String(id) !== String(productId)));
      setWishlistProducts((prev) =>
        prev.filter((p) => String(p._id || p.id) !== String(productId))
      );
      try {
        await api.delete(`/customer/wishlist/${productId}`);
        toast.success('Removed from Wishlist');
      } catch (err) {
        await loadWishlist();
        toast.error(getErrorMessage(err, 'Failed to remove item.'));
      }
    },
    [loadWishlist]
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistProducts,
        wishlistIds,
        wishlistCount: wishlistIds.length,
        loading,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        refreshWishlist: loadWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used inside WishlistProvider');
  }
  return ctx;
}
