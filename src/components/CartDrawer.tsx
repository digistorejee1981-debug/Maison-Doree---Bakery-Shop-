import React, { useState } from 'react';
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProductMedia } from './BakeryIllustrations';
import type { CartItem, Product, SpecialOffer } from '../types';

interface CartDrawerProps {
  open: boolean;
  activeTab: 'cart' | 'wishlist';
  onTabChange: (tab: 'cart' | 'wishlist') => void;
  onClose: () => void;
  cart: CartItem[];
  wishlistProducts: Product[];
  appliedCoupon: SpecialOffer | null;
  offers: SpecialOffer[];
  onUpdateQuantity: (index: number, delta: number) => void;
  onRemoveCartItem: (index: number) => void;
  onApplyCoupon: (code: string) => { ok: boolean; message: string };
  onClearCoupon: () => void;
  onMoveWishlistToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  activeTab,
  onTabChange,
  onClose,
  cart,
  wishlistProducts,
  appliedCoupon,
  offers,
  onUpdateQuantity,
  onRemoveCartItem,
  onApplyCoupon,
  onClearCoupon,
  onMoveWishlistToCart,
  onToggleWishlist,
  onProceedToCheckout,
}) => {
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discountAmount = appliedCoupon ? Number(((subtotal * appliedCoupon.discountPercent) / 100).toFixed(2)) : 0;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const deliveryFee = cart.length === 0 ? 0 : afterDiscount >= 65 ? 0 : 8;
  const total = afterDiscount + deliveryFee;

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onApplyCoupon(couponInput);
    setCouponMsg(res.message);
    if (res.ok) setCouponInput('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#2A180D]/55 backdrop-blur-xs flex justify-end"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#FFFBF5] border-l border-[#E6D7C7] flex flex-col shadow-2xl"
          >
            {/* Header & Tab Switch */}
            <div className="p-5 border-b border-[#E6D7C7] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#2A180D]">
                  {activeTab === 'cart' ? 'Your Pastry Bag' : 'Saved Wishlist'}
                </h2>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg text-[#7A5C48] hover:bg-[#F7EFE5] hover:text-[#2A180D]"
                  aria-label="Close Drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F7EFE5] border border-[#E6D7C7]">
                <button
                  onClick={() => onTabChange('cart')}
                  className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    activeTab === 'cart' ? 'bg-white text-[#2A180D] shadow-xs' : 'text-[#7A5C48]'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Cart ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
                </button>
                <button
                  onClick={() => onTabChange('wishlist')}
                  className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    activeTab === 'wishlist' ? 'bg-white text-[#2A180D] shadow-xs' : 'text-[#7A5C48]'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5 text-[#C93B5B]" />
                  <span>Wishlist ({wishlistProducts.length})</span>
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {activeTab === 'cart' ? (
                cart.length === 0 ? (
                  <div className="py-16 text-center space-y-3">
                    <ShoppingBag className="w-10 h-10 mx-auto text-[#C4A893]" />
                    <p className="font-display text-lg text-[#2A180D]">Your pastry bag is empty</p>
                    <p className="text-xs text-[#7A5C48] max-w-xs mx-auto">
                      Add freshly baked cakes, laminated croissants, or sourdough loaves to begin your order.
                    </p>
                  </div>
                ) : (
                  cart.map((item, idx) => (
                    <div
                      key={`${item.productId}-${item.variantLabel}-${idx}`}
                      className="flex gap-3.5 p-3 rounded-xl bg-white border border-[#E6D7C7]"
                    >
                      <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F7EFE5] shrink-0">
                        <ProductMedia
                          imageUrl={item.imageUrl}
                          illustrationKey={item.illustrationKey}
                          alt={item.name}
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-[#2A180D] truncate">{item.name}</h3>
                            <button
                              onClick={() => onRemoveCartItem(idx)}
                              className="text-[#8C705D] hover:text-[#C93B5B]"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-xs text-[#7A5C48] truncate">{item.variantLabel}</p>
                          {item.customNote && (
                            <p className="mt-1 text-[11px] text-[#8C4E1F] italic truncate">
                              Note: "{item.customNote}"
                            </p>
                          )}
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center border border-[#E6D7C7] rounded-lg">
                            <button
                              onClick={() => onUpdateQuantity(idx, -1)}
                              className="p-1.5 text-[#3B2314] hover:bg-[#F7EFE5]"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-mono font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(idx, 1)}
                              className="p-1.5 text-[#3B2314] hover:bg-[#F7EFE5]"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-mono font-semibold tabular-nums text-[#2A180D]">
                            ${(item.unitPrice * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )
              ) : wishlistProducts.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <Heart className="w-10 h-10 mx-auto text-[#C4A893]" />
                  <p className="font-display text-lg text-[#2A180D]">No saved favorites yet</p>
                  <p className="text-xs text-[#7A5C48] max-w-xs mx-auto">
                    Tap the heart icon on any cake or pastry to save it for birthdays and celebrations.
                  </p>
                </div>
              ) : (
                wishlistProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex gap-3.5 p-3 rounded-xl bg-white border border-[#E6D7C7]"
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F7EFE5] shrink-0">
                      <ProductMedia
                        imageUrl={product.imageUrl}
                        illustrationKey={product.illustrationKey}
                        alt={product.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] text-[#7A5C48]">{product.category}</p>
                        <h3 className="text-sm font-semibold text-[#2A180D] truncate">{product.name}</h3>
                        <p className="text-xs font-mono font-semibold text-[#2A180D] mt-0.5">
                          ${product.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => onMoveWishlistToCart(product)}
                          disabled={product.availability === 'Sold Out'}
                          className="flex-1 px-3 py-1.5 rounded-lg bg-[#2A180D] text-[#FFFBF5] text-xs font-medium hover:bg-[#3B2314] disabled:opacity-45"
                        >
                          Move to Cart
                        </button>
                        <button
                          onClick={() => onToggleWishlist(product.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#E6D7C7] text-xs text-[#7A5C48] hover:text-[#C93B5B]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Totals & Coupon */}
            {activeTab === 'cart' && cart.length > 0 && (
              <div className="p-5 border-t border-[#E6D7C7] bg-white space-y-4">
                {/* Free delivery progress note */}
                <p className="text-xs text-[#6B4E3B]">
                  {afterDiscount >= 65 ? (
                    <span className="font-medium text-[#2C6B3F]">
                      Complimentary chilled bakery courier unlocked.
                    </span>
                  ) : (
                    <span>
                      Add <strong className="font-mono">${(65 - afterDiscount).toFixed(2)}</strong> more for complimentary chilled delivery.
                    </span>
                  )}
                </p>

                {/* Coupon Form */}
                <form onSubmit={handleCouponSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#8C705D] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder={`Coupon (${offers[0]?.code ?? 'SWEET30'})`}
                      className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#E6D7C7] text-xs uppercase font-mono focus:outline-none focus:border-[#D49B2A]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg border border-[#3B2314] text-xs font-semibold text-[#2A180D] hover:bg-[#F7EFE5]"
                  >
                    Apply
                  </button>
                </form>

                {couponMsg && <p className="text-xs text-[#8C4E1F]">{couponMsg}</p>}

                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs text-[#2C6B3F] bg-[#EEF7F0] px-3 py-2 rounded-lg">
                    <span>
                      Code <strong>{appliedCoupon.code}</strong> ({appliedCoupon.discountPercent}% off)
                    </span>
                    <button onClick={onClearCoupon} className="underline">
                      Remove
                    </button>
                  </div>
                )}

                <div className="space-y-1.5 text-xs text-[#4F3727]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#2C6B3F]">
                      <span>Coupon Discount</span>
                      <span className="font-mono tabular-nums">-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Chilled Bakery Delivery</span>
                    <span className="font-mono tabular-nums">
                      {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E6D7C7] text-sm font-semibold text-[#2A180D]">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">${total.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={onProceedToCheckout}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#2A180D] via-[#3B2314] to-[#5C341E] text-[#FFFBF5] text-sm font-semibold flex items-center justify-center gap-2 hover:brightness-110 transition-all shadow-md"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4 text-[#F2B84B]" />
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
