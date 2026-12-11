import React, { useState } from 'react';
import { Eye, Heart, ShoppingBag, Star, Zap } from 'lucide-react';
import { ProductMedia } from './BakeryIllustrations';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  onQuickView,
}) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const isSoldOut = product.availability === 'Sold Out';
  const discountPct =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 7, y: px * 7 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      className="perspective-card group flex flex-col bg-white rounded-2xl border border-[#E6D7C7] overflow-hidden transition-shadow duration-200 hover:shadow-xl hover:shadow-[#3B2314]/8"
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(0)`,
        transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 200ms ease',
      }}
    >
      {/* Image Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7EFE5]">
        <div
          onClick={() => onQuickView(product)}
          className="w-full h-full cursor-pointer transition-transform duration-500 ease-out group-hover:scale-105"
        >
          <ProductMedia
            imageUrl={product.imageUrl}
            illustrationKey={product.illustrationKey}
            alt={product.name}
          />
        </div>

        {/* Floating Quick Actions on Image */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            onClick={() => onToggleWishlist(product.id)}
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors ${
              isWishlisted
                ? 'bg-[#C93B5B] border-[#C93B5B] text-white'
                : 'bg-[#FFFBF5]/88 border-[#E6D7C7] text-[#3B2314] hover:text-[#C93B5B]'
            }`}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            title="Wishlist"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={() => onQuickView(product)}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#FFFBF5]/88 backdrop-blur-md border border-[#E6D7C7] text-[#3B2314] hover:border-[#D49B2A] transition-colors"
            aria-label={`Quick view ${product.name}`}
            title="Quick View"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Product Metadata & Actions */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          {/* Unboxed clean metadata line (Zero-Pill Discipline) */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#7A5C48]">
            <span className="truncate">{product.category} · {product.availability}</span>
            {discountPct > 0 && (
              <span className="font-mono font-semibold text-[#A85D1A] shrink-0">
                Save {discountPct}%
              </span>
            )}
          </div>

          <h3
            onClick={() => onQuickView(product)}
            className="mt-1.5 font-display text-lg font-semibold text-[#2A180D] leading-snug cursor-pointer hover:text-[#8C4E1F] transition-colors"
          >
            {product.name}
          </h3>

          <p className="mt-1.5 text-xs sm:text-sm text-[#6B4E3B] line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          {/* Rating & Reviews */}
          <div className="mt-3 flex items-center gap-1.5 text-xs text-[#4F3727]">
            <Star className="w-3.5 h-3.5 fill-[#D49B2A] text-[#D49B2A]" />
            <span className="font-semibold tabular-nums">{product.rating.toFixed(1)}</span>
            <span className="text-[#8C705D] tabular-nums">({product.reviewCount} reviews)</span>
          </div>
        </div>

        {/* Pricing & Action Buttons */}
        <div className="pt-3 border-t border-[#F2E6D8] space-y-3">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-semibold text-[#2A180D] tabular-nums font-mono">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-xs text-[#8C705D] line-through tabular-nums font-mono">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <span className="text-[11px] text-[#7A5C48]">{product.variants[0]?.label}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onAddToCart(product)}
              disabled={isSoldOut}
              className="px-3 py-2.5 rounded-xl border border-[#3B2314] text-[#2A180D] hover:bg-[#F7EFE5] disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{isSoldOut ? 'Sold Out' : 'Add to Cart'}</span>
            </button>

            <button
              onClick={() => onBuyNow(product)}
              disabled={isSoldOut}
              className="px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#3B2314] to-[#5C341E] text-[#FFFBF5] hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5 text-[#F2B84B]" />
              <span>Buy Now</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
