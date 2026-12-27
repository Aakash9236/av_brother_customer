'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Camera, CheckCircle2, Star, ThumbsUp, X } from 'lucide-react';
import { api } from '@/lib/api';
import { useToastStore } from '@/store/toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export interface PdpReviewItem {
  id: string;
  rating: number;
  title?: string | null;
  body?: string | null;
  mediaUrls?: string[];
  helpfulCount?: number;
  viewerFoundHelpful?: boolean;
  isVerifiedPurchase?: boolean;
  adminReply?: string | null;
  createdAt: string;
  user?: { name?: string | null } | null;
}

export function PdpReviewsSection({
  productId,
  slug,
  initialReviews = [],
  averageRating = 0,
}: {
  productId: string;
  slug: string;
  initialReviews?: PdpReviewItem[];
  averageRating?: number;
}) {
  const qc = useQueryClient();
  const showToast = useToastStore((s) => s.show);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [photoInput, setPhotoInput] = useState('');
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);

  const { data: liveReviews } = useQuery({
    queryKey: ['product-reviews', productId],
    queryFn: async () => {
      const res = await api.get<{ data: PdpReviewItem[] }>(`/products/${productId}/reviews`);
      return res.data.data;
    },
    initialData: initialReviews,
  });

  const submitReview = useMutation({
    mutationFn: async () => {
      const res = await api.post(`/products/${productId}/reviews`, {
        rating: reviewRating,
        title: reviewTitle.trim() || undefined,
        body: reviewBody.trim() || undefined,
        mediaUrls,
      });
      return res.data;
    },
    onSuccess: () => {
      setReviewTitle('');
      setReviewBody('');
      setMediaUrls([]);
      setPhotoInput('');
      setNeedsLogin(false);
      qc.invalidateQueries({ queryKey: ['product-reviews', productId] });
      showToast('Review submitted for moderation. Thank you!', 'success');
    },
    onError: (err: unknown) => {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 401) {
        setNeedsLogin(true);
        showToast('Please sign in to post a verified buyer review', 'info');
        return;
      }
      const msg = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
      showToast(msg || 'Only verified delivered buyers can submit a review.', 'error');
    },
  });

  const helpfulMutation = useMutation({
    mutationFn: async (reviewId: string) => {
      const res = await api.post<{ data: { reviewId: string; helpfulCount: number; isHelpful: boolean } }>(
        `/products/${productId}/reviews/${reviewId}/helpful`,
      );
      return res.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['product-reviews', productId] });
    },
    onError: (err: unknown) => {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 401) {
        showToast('Sign in to mark customer reviews helpful', 'info');
      } else {
        showToast('Unable to record vote right now', 'error');
      }
    },
  });

  const handleAddPhotoUrl = () => {
    const clean = photoInput.trim();
    if (!clean) return;
    if (!/^https?:\/\//i.test(clean) && !clean.startsWith('/')) {
      showToast('Enter a valid image URL starting with https:// or /', 'error');
      return;
    }
    if (mediaUrls.length >= 3) {
      showToast('Maximum 3 photos per review', 'info');
      return;
    }
    if (!mediaUrls.includes(clean)) {
      setMediaUrls([...mediaUrls, clean]);
    }
    setPhotoInput('');
  };

  const reviews = liveReviews ?? initialReviews;
  const computedAvg =
    reviews.length > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
      : averageRating;

  return (
    <section
      id="customer-reviews"
      className="mt-14 rounded-2xl border border-line-subtle bg-surface-card p-6 shadow-xs sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line-subtle pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600">
            Verified Craft Feedback
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink-primary">
            Customer Reviews &amp; Fit Photos
          </h2>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-line-subtle bg-surface-primary px-4 py-2.5">
          <span className="font-mono text-2xl font-bold text-ink-primary">
            {computedAvg > 0 ? computedAvg.toFixed(1) : 'New'}
          </span>
          <div>
            <div className="flex items-center gap-0.5 text-amber-500">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`h-3.5 w-3.5 ${
                    n <= Math.round(computedAvg) ? 'fill-amber-400 text-amber-500' : 'text-line-strong'
                  }`}
                />
              ))}
            </div>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              {reviews.length} verified {reviews.length === 1 ? 'review' : 'reviews'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Review List */}
        <div className="space-y-4 lg:col-span-7">
          {reviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line-default bg-surface-primary/60 p-6 text-sm text-ink-secondary">
              No reviews published yet. Delivered customers can share fabric feedback &amp; fit photos on the right.
            </div>
          ) : (
            reviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-xl border border-line-subtle bg-surface-primary/45 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                      {rev.rating}.0 ★
                    </span>
                    {rev.title && (
                      <h3 className="text-sm font-semibold text-ink-primary">{rev.title}</h3>
                    )}
                  </div>
                  {rev.isVerifiedPurchase !== false && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified Buyer
                    </span>
                  )}
                </div>

                {rev.body && (
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">{rev.body}</p>
                )}

                {Array.isArray(rev.mediaUrls) && rev.mediaUrls.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {rev.mediaUrls.map((url, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setLightboxUrl(url)}
                        className="group relative h-16 w-16 overflow-hidden rounded-lg border border-line-subtle bg-surface-secondary"
                        aria-label="Inspect buyer review photo"
                      >
                        <img
                          src={url}
                          alt={`Buyer fit photo ${idx + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform group-hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {rev.adminReply && (
                  <div className="mt-3 rounded-lg border-l-2 border-brand-600 bg-brand-50/50 px-3.5 py-2 text-xs text-ink-secondary">
                    <strong className="text-brand-800">AV Brothers Concierge:</strong> {rev.adminReply}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                  <span>
                    {rev.user?.name || 'Verified Customer'} ·{' '}
                    {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>

                  <button
                    type="button"
                    onClick={() => helpfulMutation.mutate(rev.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                      rev.viewerFoundHelpful
                        ? 'border-brand-500 bg-brand-50 text-brand-800'
                        : 'border-line-subtle hover:border-brand-300 hover:text-ink-primary'
                    }`}
                  >
                    <ThumbsUp className="h-3 w-3" />
                    Helpful ({rev.helpfulCount ?? 0})
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Review Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitReview.mutate();
          }}
          className="h-fit rounded-xl border border-line-subtle bg-surface-primary/65 p-5 lg:col-span-5"
        >
          <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-ink-primary">
            Write a Verified Review
          </h3>
          <p className="mt-1 text-xs text-ink-muted">
            Rate fabric feel, stitching accuracy, and fit after delivery.
          </p>

          <div className="mt-4 flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setReviewRating(star)}
                aria-label={`Rate ${star} stars`}
                className="rounded-md p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={`h-5 w-5 ${
                    star <= reviewRating ? 'fill-amber-400 text-amber-500' : 'text-line-strong'
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            <Input
              label="Headline"
              placeholder="e.g. Tailored shoulder fit & breathable weave"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
            />
            <div>
              <label
                htmlFor="pdp-review-body"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary"
              >
                Your Experience
              </label>
              <textarea
                id="pdp-review-body"
                rows={3}
                value={reviewBody}
                onChange={(e) => setReviewBody(e.target.value)}
                placeholder="Share your height/size ordered and how the garment draped..."
                className="w-full rounded-xl border border-line-default bg-surface-card px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-brand-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pdp-review-photo-url"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary"
              >
                <Camera className="h-3.5 w-3.5" />
                Add Fit Photo URL (Optional, up to 3)
              </label>
              <div className="flex gap-2">
                <input
                  id="pdp-review-photo-url"
                  type="url"
                  value={photoInput}
                  onChange={(e) => setPhotoInput(e.target.value)}
                  placeholder="https://... photo URL"
                  className="h-9 flex-1 rounded-lg border border-line-default bg-surface-card px-3 text-xs text-ink-primary focus:border-brand-600 focus:outline-none"
                />
                <Button type="button" size="sm" variant="outline" onClick={handleAddPhotoUrl}>
                  Attach
                </Button>
              </div>
              {mediaUrls.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {mediaUrls.map((url) => (
                    <span
                      key={url}
                      className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] text-brand-800"
                    >
                      Photo attached
                      <button
                        type="button"
                        onClick={() => setMediaUrls(mediaUrls.filter((u) => u !== url))}
                        aria-label="Remove attached photo"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {needsLogin && (
            <Link
              href={`/auth/login?next=${encodeURIComponent(`/products/${slug}#customer-reviews`)}`}
              className="mt-3 inline-block text-xs font-semibold text-brand-700 underline"
            >
              Sign in with your buyer account →
            </Link>
          )}

          <Button type="submit" className="mt-4 w-full" loading={submitReview.isPending}>
            Submit Verified Review
          </Button>
        </form>
      </div>

      {/* Photo Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setLightboxUrl(null)}
        >
          <div
            className="relative max-h-[85vh] max-w-xl overflow-hidden rounded-2xl border border-white/20 bg-surface-card p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white"
              aria-label="Close photo zoom"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightboxUrl}
              alt="Buyer photo zoom"
              className="max-h-[80vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
