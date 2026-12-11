import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, PackageSearch, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { EmailNotification, OrderStatus } from '../types';

interface OrderTrackingModalProps {
  open: boolean;
  mode: 'tracker' | 'emails';
  initialOrderId?: string;
  emails: EmailNotification[];
  onClose: () => void;
}

const ORDER_STEPS: OrderStatus[] = [
  'Order Confirmed',
  'Baking in Oven',
  'Decorating & Glazing',
  'Out for Delivery',
  'Delivered',
];

interface TrackResult {
  id: string;
  status: OrderStatus;
  customerName: string;
  deliveryDate: string;
  deliverySlot: string;
  total: number;
  itemCount: number;
  updatedAt: string;
}

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  open,
  mode,
  initialOrderId,
  emails,
  onClose,
}) => {
  const [queryId, setQueryId] = useState(initialOrderId || 'MD-2026-4821');
  const [result, setResult] = useState<TrackResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const performLookup = async (idToFetch: string) => {
    if (!idToFetch.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(idToFetch.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        setError(data.error || 'Order not found.');
      } else {
        setResult(data);
      }
    } catch {
      setError('Unable to check tracking status right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && mode === 'tracker') {
      const target = initialOrderId || queryId || 'MD-2026-4821';
      setQueryId(target);
      performLookup(target);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode, initialOrderId]);

  const currentIdx = result ? ORDER_STEPS.indexOf(result.status) : -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#2A180D]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#FFFBF5] rounded-2xl border border-[#E6D7C7] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6D7C7] bg-white">
              <div className="flex items-center gap-2">
                {mode === 'tracker' ? (
                  <PackageSearch className="w-5 h-5 text-[#D49B2A]" />
                ) : (
                  <Mail className="w-5 h-5 text-[#D49B2A]" />
                )}
                <h2 className="font-display text-xl font-bold text-[#2A180D]">
                  {mode === 'tracker' ? 'Live Bakery Order Tracker' : 'Email Notifications Inbox'}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-[#7A5C48] hover:bg-[#F7EFE5]"
                aria-label="Close Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {mode === 'tracker' ? (
              <div className="p-6 space-y-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    performLookup(queryId);
                  }}
                  className="flex gap-2"
                >
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#8C705D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={queryId}
                      onChange={(e) => setQueryId(e.target.value)}
                      placeholder="Order ID (e.g. MD-2026-4821)"
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#E6D7C7] bg-white font-mono text-xs uppercase focus:outline-none focus:border-[#D49B2A]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 rounded-xl bg-[#2A180D] text-[#FFFBF5] text-xs font-semibold hover:bg-[#3B2314]"
                  >
                    {loading ? 'Checking...' : 'Track'}
                  </button>
                </form>

                {error && (
                  <p className="text-xs text-[#B3261E] bg-[#FDF2F2] px-4 py-3 rounded-xl">{error}</p>
                )}

                {result && (
                  <div className="p-5 rounded-xl bg-white border border-[#E6D7C7] space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#F2E6D8]">
                      <div>
                        <p className="font-mono text-xs text-[#8C4E1F] font-semibold">{result.id}</p>
                        <h3 className="font-display text-lg font-bold text-[#2A180D]">
                          {result.customerName}
                        </h3>
                        <p className="text-xs text-[#7A5C48]">
                          Scheduled: {result.deliveryDate} · {result.deliverySlot}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-[#7A5C48]">{result.itemCount} items</p>
                        <p className="font-mono font-bold text-base tabular-nums text-[#2A180D]">
                          ${result.total.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {ORDER_STEPS.map((step, idx) => {
                        const completed = idx <= currentIdx;
                        const active = idx === currentIdx;
                        return (
                          <div key={step} className="flex items-center gap-3">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                                completed
                                  ? 'bg-[#2A180D] text-[#F2B84B]'
                                  : 'bg-[#F7EFE5] text-[#B8A191]'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </div>
                            <span
                              className={`text-xs ${
                                active
                                  ? 'font-bold text-[#2A180D]'
                                  : completed
                                  ? 'font-medium text-[#4F3727]'
                                  : 'text-[#9C8474]'
                              }`}
                            >
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 max-h-[65vh] overflow-y-auto space-y-3">
                {emails.length === 0 ? (
                  <p className="text-xs text-[#7A5C48] text-center py-8">
                    No email notifications yet. Place an order or subscribe to our newsletter to view live automated email receipts here.
                  </p>
                ) : (
                  emails.map((mail) => (
                    <div
                      key={mail.id}
                      className="p-4 rounded-xl bg-white border border-[#E6D7C7] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#7A5C48]">
                        <span>To: {mail.to}</span>
                        <span className="font-mono">{new Date(mail.sentAt).toLocaleString()}</span>
                      </div>
                      <p className="text-sm font-semibold text-[#2A180D]">{mail.subject}</p>
                      <p className="text-xs text-[#4F3727] leading-relaxed">{mail.body}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
