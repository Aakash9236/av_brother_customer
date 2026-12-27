'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { HelpCircle, MessageSquarePlus, Search, ThumbsUp } from 'lucide-react';
import { api } from '@/lib/api';
import { useToastStore } from '@/store/toast';
import { Button } from '@/components/ui/Button';

interface ProductQuestionItem {
  id: string;
  question: string;
  answer: string | null;
  answeredBy: string;
  helpfulCount: number;
  askedBy: string;
  createdAt: string;
  answeredAt: string | null;
}

export function PdpQnASection({
  productId,
  slug,
}: {
  productId: string;
  slug: string;
}) {
  const qc = useQueryClient();
  const showToast = useToastStore((s) => s.show);
  const [searchQ, setSearchQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [showAsk, setShowAsk] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const [helpfulClicked, setHelpfulClicked] = useState<Record<string, boolean>>({});
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(searchQ.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQ]);

  const { data, isLoading } = useQuery({
    queryKey: ['product-questions', productId, debouncedQ],
    queryFn: async () => {
      const qs = debouncedQ ? `&q=${encodeURIComponent(debouncedQ)}` : '';
      const res = await api.get<{
        data: ProductQuestionItem[];
        meta?: { total: number };
      }>(`/products/${productId}/questions?limit=6${qs}`);
      return { items: res.data.data ?? [], meta: res.data.meta };
    },
  });

  const askMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(`/products/${productId}/questions`, {
        question: questionText.trim(),
      });
      return res.data;
    },
    onSuccess: () => {
      setQuestionText('');
      setShowAsk(false);
      setNeedsLogin(false);
      qc.invalidateQueries({ queryKey: ['product-questions', productId] });
      showToast('Question submitted — our atelier stylist desk replies within 24 hours', 'success');
    },
    onError: (err: unknown) => {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 401) {
        setNeedsLogin(true);
        showToast('Please sign in to post a product question', 'info');
        return;
      }
      const msg = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
      showToast(msg || 'Question must be at least 8 characters', 'error');
    },
  });

  const helpfulMutation = useMutation({
    mutationFn: async (questionId: string) => {
      const res = await api.post<{ data: { id: string; helpfulCount: number } }>(
        `/products/${productId}/questions/${questionId}/helpful`,
      );
      return res.data.data;
    },
    onSuccess: (updated) => {
      setHelpfulClicked((prev) => ({ ...prev, [updated.id]: true }));
      qc.invalidateQueries({ queryKey: ['product-questions', productId] });
    },
  });

  const items = data?.items ?? [];

  return (
    <section
      id="customer-qa"
      className="mt-14 rounded-2xl border border-line-subtle bg-surface-card p-6 shadow-xs sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line-subtle pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600">
            Stylist &amp; Fit Desk
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink-primary">
            Customer Questions &amp; Answers
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Ask about fabric weight, drape, shrinkage, or Indian sizing before you buy.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAsk((prev) => !prev)}
          className="gap-1.5"
        >
          <MessageSquarePlus className="h-4 w-4" />
          {showAsk ? 'Close Question Box' : 'Ask a Question'}
        </Button>
      </div>

      {showAsk && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askMutation.mutate();
          }}
          className="mt-5 rounded-xl border border-brand-200 bg-brand-50/40 p-4"
        >
          <label
            htmlFor="pdp-question-input"
            className="block text-xs font-semibold uppercase tracking-[0.14em] text-brand-900"
          >
            Your Question about this Garment
          </label>
          <textarea
            id="pdp-question-input"
            rows={2}
            required
            minLength={8}
            maxLength={500}
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="e.g. Does this shrink after washing or fit true to size at the shoulders?"
            className="mt-2 w-full rounded-xl border border-line-default bg-surface-card px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-brand-600 focus:outline-none"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            {needsLogin ? (
              <Link
                href={`/auth/login?next=${encodeURIComponent(`/products/${slug}#customer-qa`)}`}
                className="text-xs font-semibold text-brand-700 underline"
              >
                Sign in to submit your question →
              </Link>
            ) : (
              <span className="text-[11px] text-ink-muted">
                Answered publicly by our Ludhiana tailoring &amp; fabric team
              </span>
            )}
            <Button type="submit" size="sm" loading={askMutation.isPending}>
              Submit Question
            </Button>
          </div>
        </form>
      )}

      <div className="mt-5 relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="text"
          value={searchQ}
          onChange={(e) => setSearchQ(e.target.value)}
          placeholder="Search questions (e.g. shrinkage, fit, wash)..."
          aria-label="Search customer questions"
          className="h-10 w-full rounded-full border border-line-subtle bg-surface-primary pl-10 pr-4 text-xs text-ink-primary placeholder:text-ink-muted focus:border-brand-500 focus:outline-none"
        />
      </div>

      {isLoading ? (
        <div className="mt-5 space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-xl bg-surface-secondary" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-dashed border-line-default bg-surface-primary/60 p-5 text-sm text-ink-secondary">
          <HelpCircle className="h-5 w-5 shrink-0 text-brand-600" />
          <span>
            {debouncedQ
              ? `No questions matched "${debouncedQ}". Try asking our stylist desk above.`
              : 'No questions yet — be the first to ask about fit, GSM weight, or care.'}
          </span>
        </div>
      ) : (
        <div className="mt-6 divide-y divide-line-subtle">
          {items.map((item) => (
            <div key={item.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-800">
                  Q
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-ink-primary">{item.question}</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">Asked by {item.askedBy}</p>
                </div>
              </div>

              {item.answer ? (
                <div className="mt-2.5 flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-peach-200 text-[11px] font-bold text-brand-900">
                    A
                  </span>
                  <div className="flex-1">
                    <p className="text-sm leading-relaxed text-ink-secondary">{item.answer}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] text-ink-muted">
                      <span>{item.answeredBy}</span>
                      <button
                        type="button"
                        disabled={helpfulClicked[item.id] || helpfulMutation.isPending}
                        onClick={() => helpfulMutation.mutate(item.id)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 transition-colors ${
                          helpfulClicked[item.id]
                            ? 'border-brand-300 bg-brand-50 text-brand-800'
                            : 'border-line-subtle hover:border-brand-300 hover:text-ink-primary'
                        }`}
                      >
                        <ThumbsUp className="h-3 w-3" />
                        Helpful ({item.helpfulCount})
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-2 pl-7 text-xs italic text-ink-muted">
                  Awaiting response from AV Brothers Stylist Desk
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
