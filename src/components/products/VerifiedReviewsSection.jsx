import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Lock, ShieldCheck, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import UserAvatar from '../common/UserAvatar';
import { ButtonSpinner } from '../common/LoadingScreen';

export default function VerifiedReviewsSection({ productId, onSummaryChange }) {
  const { user, isAuthenticated } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    averageRating: 0,
    reviewCount: 0,
    breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  });
  const [eligibility, setEligibility] = useState({
    canReview: false,
    reason: '',
    orderNumber: '',
    existingReview: null,
  });
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadReviewsData = useCallback(async () => {
    setLoading(true);
    try {
      const requests = [api.get(`/products/${productId}/reviews`)];
      if (isAuthenticated) {
        requests.push(api.get(`/products/${productId}/reviews/eligibility`));
      }

      const [revRes, eligRes] = await Promise.all(requests);
      const revList = Array.isArray(revRes?.data?.reviews) ? revRes.data.reviews : [];
      const sum = revRes?.data?.summary || {
        averageRating: 0,
        reviewCount: 0,
        breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      };

      setReviews(revList);
      setSummary(sum);
      onSummaryChange?.(sum);

      if (eligRes?.data) {
        setEligibility(eligRes.data);
        if (eligRes.data.existingReview) {
          setRating(Number(eligRes.data.existingReview.rating || 5));
          setComment(eligRes.data.existingReview.comment || '');
        }
      }
    } catch {
      // Keep UI clean if reviews fail to fetch
    } finally {
      setLoading(false);
    }
  }, [productId, isAuthenticated, onSummaryChange]);

  useEffect(() => {
    loadReviewsData();
  }, [loadReviewsData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 5) {
      toast.error('Please write at least 5 characters for your verified review.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post(`/products/${productId}/reviews`, {
        rating,
        comment: comment.trim(),
      });
      toast.success(
        eligibility.existingReview
          ? 'Your verified review has been updated!'
          : 'Thank you! Your verified review has been published.'
      );
      await loadReviewsData();
      if (data?.averageRating !== undefined) {
        onSummaryChange?.({
          averageRating: data.averageRating,
          reviewCount: data.reviewCount,
        });
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not submit your review.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.4 }}
      className="bg-warm-card border border-sand-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-olive">
            Authentic Customer Feedback
          </p>
          <h2 className="font-heading text-2xl font-bold text-earthy mt-0.5">
            Verified Buyer Reviews
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-olive-tint text-olive border border-olive/25">
          <ShieldCheck className="w-4 h-4" />
          Only Delivered Orders Can Review
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Rating Summary & Star Breakdown */}
        <div className="lg:col-span-4 bg-cream border border-sand-border rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="text-center pr-4 border-r border-sand-border">
              <p className="font-heading text-4xl font-bold text-earthy leading-none">
                {summary.reviewCount > 0 ? Number(summary.averageRating || 0).toFixed(1) : '0.0'}
              </p>
              <div className="flex items-center justify-center gap-0.5 mt-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-3.5 h-3.5 ${
                      star <= Math.round(summary.averageRating || 0)
                        ? 'text-burnt fill-current'
                        : 'text-sand-border'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] text-muted mt-1">
                {summary.reviewCount} verified review{summary.reviewCount === 1 ? '' : 's'}
              </p>
            </div>

            <div className="flex-1 space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = summary.breakdown?.[star] || 0;
                const pct =
                  summary.reviewCount > 0
                    ? Math.round((count / summary.reviewCount) * 100)
                    : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-6 font-semibold text-earthy">{star}★</span>
                    <div className="flex-1 h-2 rounded-full bg-beige overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-burnt transition-all duration-300"
                      />
                    </div>
                    <span className="w-5 text-right text-[11px] text-muted">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Verified Review Submission Form OR Eligibility Notice */}
          {eligibility.canReview ? (
            <form onSubmit={handleSubmit} className="pt-4 border-t border-sand-border space-y-3">
              <div className="flex items-center justify-between gap-2 bg-beige/55 border border-sand-border rounded-xl px-3 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <UserAvatar
                    src={user?.photoURL}
                    name={user?.name}
                    className="w-7 h-7 rounded-lg"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink truncate">{user?.name}</p>
                    <p className="text-[10px] font-semibold text-olive">
                      Verified Buyer ({eligibility.orderNumber})
                    </p>
                  </div>
                </div>
                <Lock className="w-3.5 h-3.5 text-muted shrink-0" />
              </div>

              <div>
                <p className="text-xs font-semibold text-ink mb-1.5">Your Rating</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= (hoverRating || rating)
                            ? 'text-burnt fill-current'
                            : 'text-sand-border'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Your Review
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share freshness, packaging, and quality details..."
                  className="gb-input px-3.5 py-2.5 text-xs"
                />
              </div>

              <button type="submit" disabled={submitting} className="gb-btn-primary w-full text-xs py-2.5">
                {submitting ? (
                  <>
                    <ButtonSpinner />
                    Submitting Review...
                  </>
                ) : eligibility.existingReview ? (
                  'Update Verified Review'
                ) : (
                  'Submit Verified Review'
                )}
              </button>
            </form>
          ) : (
            <div className="pt-4 border-t border-sand-border">
              <div className="p-3.5 rounded-xl bg-beige/45 border border-sand-border text-xs text-muted leading-relaxed">
                <p className="font-semibold text-earthy mb-0.5">Verified Purchase Policy</p>
                {eligibility.reason ||
                  'Only customers with a Delivered order containing this item can write a review. Account names are verified automatically to prevent fake reviews.'}
              </div>
            </div>
          )}
        </div>

        {/* Review List */}
        <div className="lg:col-span-8 space-y-3">
          {loading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-24 rounded-2xl bg-beige/60" />
              <div className="h-24 rounded-2xl bg-beige/60" />
            </div>
          ) : reviews.length === 0 ? (
            <div className="p-8 rounded-2xl bg-cream border border-dashed border-sand-border text-center">
              <Star className="w-8 h-8 text-burnt/60 mx-auto mb-2" />
              <p className="font-heading text-base font-bold text-earthy">
                No verified reviews yet
              </p>
              <p className="text-xs text-muted mt-1 max-w-md mx-auto">
                Customers who order and receive delivery of this product can leave authentic
                star ratings and feedback here.
              </p>
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev._id}
                className="p-4 sm:p-5 rounded-2xl bg-cream border border-sand-border space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <UserAvatar
                      src={rev.customerPhoto}
                      name={rev.customerName}
                      className="w-9 h-9 rounded-xl"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-ink">{rev.customerName}</p>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-olive-tint text-olive border border-olive/25">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified Buyer
                        </span>
                      </div>
                      <p className="text-[11px] text-muted">
                        {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Number(rev.rating || 0)
                            ? 'text-burnt fill-current'
                            : 'text-sand-border'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-sm text-ink leading-relaxed">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </motion.section>
  );
}
