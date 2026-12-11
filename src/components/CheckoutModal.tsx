import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Lock, Mail, PackageSearch, Smartphone, Truck, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { CartItem, Order, ShippingAddress, SpecialOffer, UserAccount } from '../types';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  appliedCoupon: SpecialOffer | null;
  user: UserAccount | null;
  authToken: string | null;
  onOrderSuccess: (order: Order) => void;
  onOpenTracker: (orderId: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  onClose,
  cart,
  appliedCoupon,
  user,
  authToken,
  onOrderSuccess,
  onOpenTracker,
}) => {
  const [address, setAddress] = useState<ShippingAddress>({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    street: '',
    city: '',
    postalCode: '',
    deliveryDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    deliverySlot: '09:00 AM – 12:00 PM',
  });
  const [paymentMethod, setPaymentMethod] = useState<'Card' | 'UPI / Wallet' | 'Cash on Delivery'>('Card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [upiId, setUpiId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const subtotal = cart.reduce((s, item) => s + item.unitPrice * item.quantity, 0);
  const discountAmount = appliedCoupon ? Number(((subtotal * appliedCoupon.discountPercent) / 100).toFixed(2)) : 0;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const deliveryFee = afterDiscount >= 65 ? 0 : 8;
  const total = afterDiscount + deliveryFee;

  const formatCardNumber = (val: string) =>
    val
      .replace(/\D/g, '')
      .slice(0, 16)
      .replace(/(.{4})/g, '$1 ')
      .trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!address.fullName || !address.email || !address.phone || !address.street || !address.city || !address.postalCode) {
      setError('Please complete all shipping address fields.');
      return;
    }
    if (paymentMethod === 'Card' && cardNumber.replace(/\s/g, '').length < 12) {
      setError('Please enter a valid 16-digit card number.');
      return;
    }
    if (paymentMethod === 'UPI / Wallet' && !upiId.includes('@')) {
      setError('Please enter a valid UPI / Wallet handle (e.g. name@bank).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          items: cart,
          couponCode: appliedCoupon?.code || null,
          paymentMethod,
          paymentLast4: paymentMethod === 'Card' ? cardNumber.replace(/\s/g, '').slice(-4) : undefined,
          shippingAddress: address,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to process checkout.');
        setSubmitting(false);
        return;
      }
      setConfirmedOrder(data.order);
      onOrderSuccess(data.order);
    } catch {
      setError('Network error while confirming order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setError(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#2A180D]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl bg-[#FFFBF5] rounded-2xl border border-[#E6D7C7] shadow-2xl overflow-hidden my-6"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6D7C7] bg-white">
              <div>
                <h2 className="font-display text-xl font-bold text-[#2A180D]">
                  {confirmedOrder ? 'Order Confirmation' : 'Secure Bakery Checkout'}
                </h2>
                <p className="text-xs text-[#7A5C48]">
                  {confirmedOrder
                    ? 'Freshly queued for our pastry chefs'
                    : 'Chilled courier delivery · Encrypted payment processing'}
                </p>
              </div>
              <button
                onClick={handleClose}
                className="p-2 rounded-lg text-[#7A5C48] hover:bg-[#F7EFE5]"
                aria-label="Close Checkout"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {confirmedOrder ? (
              <div className="p-6 sm:p-10 text-center space-y-6">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#EEF7F0] flex items-center justify-center text-[#2C6B3F]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-[#8C4E1F]">
                    Order #{confirmedOrder.id}
                  </p>
                  <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#2A180D]">
                    Merci, {confirmedOrder.customerName}!
                  </h3>
                  <p className="mt-2 text-sm text-[#4F3727] max-w-md mx-auto">
                    Your order is confirmed for <strong>{confirmedOrder.shippingAddress.deliveryDate}</strong> ({confirmedOrder.shippingAddress.deliverySlot}). A confirmation receipt has been sent to <strong>{confirmedOrder.customerEmail}</strong>.
                  </p>
                </div>

                <div className="max-w-lg mx-auto rounded-xl bg-white border border-[#E6D7C7] p-5 text-left space-y-3 text-xs">
                  <div className="flex justify-between font-semibold text-[#2A180D]">
                    <span>Items ({confirmedOrder.items.reduce((s, i) => s + i.quantity, 0)})</span>
                    <span className="font-mono tabular-nums">${confirmedOrder.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#6B4E3B]">
                    <span>Payment Method</span>
                    <span>
                      {confirmedOrder.paymentMethod}
                      {confirmedOrder.paymentLast4 ? ` ending •••• ${confirmedOrder.paymentLast4}` : ''}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#6B4E3B]">
                    <span>Delivery Address</span>
                    <span className="text-right">
                      {confirmedOrder.shippingAddress.street}, {confirmedOrder.shippingAddress.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-[#F2E6D8] text-[#2C6B3F]">
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email notification dispatched to {confirmedOrder.customerEmail}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      const id = confirmedOrder.id;
                      handleClose();
                      onOpenTracker(id);
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2A180D] text-[#FFFBF5] text-sm font-semibold hover:bg-[#3B2314]"
                  >
                    <PackageSearch className="w-4 h-4 text-[#F2B84B]" />
                    <span>Track Live Order</span>
                  </button>
                  <button
                    onClick={handleClose}
                    className="px-6 py-3 rounded-xl border border-[#E6D7C7] text-sm font-medium text-[#2A180D] hover:bg-[#F7EFE5]"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left: Shipping & Payment */}
                <div className="lg:col-span-7 p-6 space-y-6">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#2A180D] mb-3">
                      01. Shipping &amp; Delivery Schedule
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <input
                        type="text"
                        required
                        value={address.fullName}
                        onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                        placeholder="Full Name *"
                        className="px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] bg-white focus:outline-none focus:border-[#D49B2A]"
                      />
                      <input
                        type="email"
                        required
                        value={address.email}
                        onChange={(e) => setAddress({ ...address, email: e.target.value })}
                        placeholder="Email for Receipt & Tracking *"
                        className="px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] bg-white focus:outline-none focus:border-[#D49B2A]"
                      />
                      <input
                        type="tel"
                        required
                        value={address.phone}
                        onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                        placeholder="Phone Number *"
                        className="px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] bg-white focus:outline-none focus:border-[#D49B2A]"
                      />
                      <input
                        type="text"
                        required
                        value={address.postalCode}
                        onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                        placeholder="Postal / ZIP Code *"
                        className="px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] bg-white focus:outline-none focus:border-[#D49B2A]"
                      />
                      <input
                        type="text"
                        required
                        value={address.street}
                        onChange={(e) => setAddress({ ...address, street: e.target.value })}
                        placeholder="Street Address & Apt *"
                        className="sm:col-span-2 px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] bg-white focus:outline-none focus:border-[#D49B2A]"
                      />
                      <input
                        type="text"
                        required
                        value={address.city}
                        onChange={(e) => setAddress({ ...address, city: e.target.value })}
                        placeholder="City & State *"
                        className="px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] bg-white focus:outline-none focus:border-[#D49B2A]"
                      />
                      <input
                        type="date"
                        required
                        value={address.deliveryDate}
                        onChange={(e) => setAddress({ ...address, deliveryDate: e.target.value })}
                        className="px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] bg-white focus:outline-none focus:border-[#D49B2A]"
                      />
                      <select
                        value={address.deliverySlot}
                        onChange={(e) => setAddress({ ...address, deliverySlot: e.target.value })}
                        className="sm:col-span-2 px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] bg-white focus:outline-none focus:border-[#D49B2A]"
                      >
                        <option>09:00 AM – 12:00 PM</option>
                        <option>12:00 PM – 03:00 PM</option>
                        <option>04:00 PM – 07:00 PM</option>
                      </select>
                    </div>
                  </div>

                  {/* Payment Gateway */}
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#2A180D] mb-3">
                      02. Payment Gateway
                    </h3>
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      {[
                        { id: 'Card' as const, label: 'Card', icon: CreditCard },
                        { id: 'UPI / Wallet' as const, label: 'UPI / Wallet', icon: Smartphone },
                        { id: 'Cash on Delivery' as const, label: 'Cash on Delivery', icon: Truck },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPaymentMethod(opt.id)}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                            paymentMethod === opt.id
                              ? 'bg-[#2A180D] text-[#FFFBF5] border-[#2A180D]'
                              : 'bg-white text-[#3B2314] border-[#E6D7C7] hover:border-[#D49B2A]'
                          }`}
                        >
                          <opt.icon className="w-3.5 h-3.5" />
                          <span className="truncate">{opt.label}</span>
                        </button>
                      ))}
                    </div>

                    {paymentMethod === 'Card' && (
                      <div className="p-4 rounded-xl bg-white border border-[#E6D7C7] space-y-3 text-xs">
                        <div className="flex items-center justify-between text-[#7A5C48]">
                          <span>Visa / Mastercard / Amex</span>
                          <span className="inline-flex items-center gap-1 text-[#2C6B3F]">
                            <Lock className="w-3 h-3" /> TLS Tokenized
                          </span>
                        </div>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                          placeholder="4242 4242 4242 4242"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] font-mono focus:outline-none focus:border-[#D49B2A]"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM/YY"
                            className="px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] font-mono focus:outline-none focus:border-[#D49B2A]"
                          />
                          <input
                            type="password"
                            maxLength={4}
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ''))}
                            placeholder="CVC"
                            className="px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] font-mono focus:outline-none focus:border-[#D49B2A]"
                          />
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'UPI / Wallet' && (
                      <div className="p-4 rounded-xl bg-white border border-[#E6D7C7] space-y-2 text-xs">
                        <label className="block font-medium text-[#3B2314]">Enter UPI / Digital Wallet ID</label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="name@okbakery"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] font-mono focus:outline-none focus:border-[#D49B2A]"
                        />
                      </div>
                    )}

                    {paymentMethod === 'Cash on Delivery' && (
                      <div className="p-4 rounded-xl bg-white border border-[#E6D7C7] text-xs text-[#4F3727]">
                        Pay <strong className="font-mono">${total.toFixed(2)}</strong> upon chilled courier delivery at your doorstep. Complimentary delivery on orders $65+.
                      </div>
                    )}
                  </div>

                  {error && (
                    <p className="text-xs font-medium text-[#B3261E] bg-[#FDF2F2] px-3.5 py-2.5 rounded-lg border border-[#F5C2C0]">
                      {error}
                    </p>
                  )}
                </div>

                {/* Right: Order Summary */}
                <div className="lg:col-span-5 bg-[#F7EFE5] p-6 border-t lg:border-t-0 lg:border-l border-[#E6D7C7] flex flex-col justify-between gap-6">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#2A180D] mb-4">
                      Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)} items)
                    </h3>
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                      {cart.map((item, idx) => (
                        <div key={idx} className="flex justify-between gap-3 text-xs">
                          <div>
                            <p className="font-semibold text-[#2A180D]">
                              {item.quantity} × {item.name}
                            </p>
                            <p className="text-[#7A5C48]">{item.variantLabel}</p>
                          </div>
                          <span className="font-mono tabular-nums font-medium text-[#2A180D]">
                            ${(item.unitPrice * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E6D7C7] space-y-2 text-xs text-[#4F3727]">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-[#2C6B3F]">
                        <span>Discount ({appliedCoupon?.code})</span>
                        <span className="font-mono tabular-nums">-${discountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Chilled Delivery</span>
                      <span className="font-mono tabular-nums">{deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#D8C4B0] text-base font-bold text-[#2A180D]">
                      <span>Total Due</span>
                      <span className="font-mono tabular-nums">${total.toFixed(2)}</span>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="mt-4 w-full py-3.5 rounded-xl bg-gradient-to-r from-[#D49B2A] to-[#F2B84B] text-[#2A180D] font-semibold text-sm shadow-md hover:brightness-105 disabled:opacity-50 transition-all"
                    >
                      {submitting ? 'Confirming Order...' : `Confirm & Pay $${total.toFixed(2)}`}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
