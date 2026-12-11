import React, { useEffect, useState } from 'react';
import { Heart, Minus, Plus, ShoppingBag, Star, X, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProductMedia } from './BakeryIllustrations';
import type { Product } from '../types';

interface QuickViewModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantIdx: number, quantity: number, customNote: string) => void;
  onBuyNow: (product: Product, variantIdx: number, quantity: number, customNote: string) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}) => {
  const [variantIdx, setVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState('');

  useEffect(() => {
    setVariantIdx(0);
    setQuantity(1);
    setCustomNote('');
  }, [product]);

  if (!product) return null;

  const selectedVariant = product.variants[variantIdx] ?? product.variants[0];
  const unitPrice = product.price + (selectedVariant?.priceDelta ?? 0);
  const isSoldOut = product.availability === 'Sold Out';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-[#2A180D]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.96, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl bg-[#FFFBF5] rounded-2xl border border-[#E6D7C7] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2"
        >
          {/* Left Visual Column */}
          <div className="relative bg-[#F7EFE5] min-h-[300px] md:min-h-[480px]">
            <ProductMedia
              imageUrl={product.imageUrl}
              illustrationKey={product.illustrationKey}
              alt={product.name}
            />
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#7A5C48]">{product.category} · {product.availability}</p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#2A180D]">{product.name}</h2>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg text-[#7A5C48] hover:bg-[#F7EFE5] hover:text-[#2A180D]"
                  aria-label="Close Quick View"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-2 flex items-center gap-2 text-xs text-[#4F3727]">
                <Star className="w-3.5 h-3.5 fill-[#D49B2A] text-[#D49B2A]" />
                <span className="font-semibold tabular-nums">{product.rating.toFixed(1)}</span>
                <span className="text-[#8C705D]">({product.reviewCount} customer reviews) · {product.prepTime}</span>
              </div>

              <p className="mt-4 text-sm text-[#4F3727] leading-relaxed">{product.description}</p>

              {/* Ingredients */}
              <p className="mt-3 text-xs text-[#7A5C48]">
                <strong className="font-semibold text-[#3B2314]">Artisanal Ingredients:</strong>{' '}
                {product.ingredients.join(' · ')}
              </p>

              {/* Variant Selector */}
              <div className="mt-5">
                <label className="block text-xs font-semibold text-[#3B2314] mb-2">
                  Select Size / Box Option
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v.label}
                      onClick={() => setVariantIdx(idx)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                        variantIdx === idx
                          ? 'bg-[#2A180D] text-[#FFFBF5] border-[#2A180D]'
                          : 'bg-white text-[#3B2314] border-[#E6D7C7] hover:border-[#D49B2A]'
                      }`}
                    >
                      {v.label} {v.priceDelta > 0 ? `(+$${v.priceDelta})` : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Cake Message / Gift Note */}
              <div className="mt-4">
                <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                  Cake Calligraphy / Gift Ribbon Note (Optional)
                </label>
                <input
                  type="text"
                  maxLength={70}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="e.g., Happy Birthday Elena! or Warm wishes"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E6D7C7] bg-white text-xs text-[#2A180D] focus:outline-none focus:border-[#D49B2A]"
                />
              </div>
            </div>

            {/* Pricing + Quantity + CTAs */}
            <div className="pt-4 border-t border-[#E6D7C7] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold font-mono tabular-nums text-[#2A180D]">
                    ${(unitPrice * quantity).toFixed(2)}
                  </span>
                  {product.originalPrice > product.price && (
                    <span className="ml-2 text-xs font-mono line-through text-[#8C705D]">
                      ${((product.originalPrice + (selectedVariant?.priceDelta ?? 0)) * quantity).toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="flex items-center border border-[#E6D7C7] rounded-lg bg-white">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-[#3B2314] hover:bg-[#F7EFE5]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-mono font-semibold tabular-nums">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2 text-[#3B2314] hover:bg-[#F7EFE5]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onToggleWishlist(product.id)}
                  className={`p-3 rounded-xl border transition-colors ${
                    isWishlisted
                      ? 'bg-[#C93B5B] border-[#C93B5B] text-white'
                      : 'border-[#E6D7C7] text-[#3B2314] hover:border-[#C93B5B]'
                  }`}
                  aria-label="Toggle Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>

                <button
                  onClick={() => {
                    onAddToCart(product, variantIdx, quantity, customNote);
                    onClose();
                  }}
                  disabled={isSoldOut}
                  className="flex-1 px-4 py-3 rounded-xl border border-[#2A180D] text-[#2A180D] hover:bg-[#F7EFE5] text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-45"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  onClick={() => {
                    onBuyNow(product, variantIdx, quantity, customNote);
                    onClose();
                  }}
                  disabled={isSoldOut}
                  className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-[#2A180D] to-[#5C341E] text-[#FFFBF5] hover:brightness-110 text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-45"
                >
                  <Zap className="w-4 h-4 text-[#F2B84B]" />
                  <span>Buy Now</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
