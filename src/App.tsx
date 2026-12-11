import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChefHat,
  Copy,
  Play,
  Search,
  Star,
  Wheat,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BAKERY_CATEGORIES,
  BLOG_ARTICLES,
  HERO_IMAGE,
  INITIAL_OFFERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_VIDEOS,
} from './data/bakeryData';
import type {
  BakeryCategoryId,
  BakeryVideo,
  BlogArticle,
  CartItem,
  CustomerReview,
  EmailNotification,
  Order,
  Product,
  SpecialOffer,
  UserAccount,
} from './types';
import { PreloaderCake } from './components/PreloaderCake';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BakeryIllustrationSVG, ProductMedia, WaveDivider } from './components/BakeryIllustrations';
import { FlourParticleCanvas } from './components/FlourParticleCanvas';
import { ProductCard } from './components/ProductCard';
import { QuickViewModal } from './components/QuickViewModal';
import { VideoGalleryModal } from './components/VideoGalleryModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { AuthModal } from './components/AuthModal';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { OfferCountdown } from './components/OfferCountdown';
import { FooterAndPolicies } from './components/FooterAndPolicies';

export default function App() {
  const [preloaderVisible, setPreloaderVisible] = useState(true);

  // Server-backed Catalog & Content State
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [videos, setVideos] = useState<BakeryVideo[]>(INITIAL_VIDEOS);
  const [offers, setOffers] = useState<SpecialOffer[]>(INITIAL_OFFERS);
  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [emails, setEmails] = useState<EmailNotification[]>([]);

  // Auth & Persistent User State
  const [authToken, setAuthToken] = useState<string | null>(() => localStorage.getItem('md_auth_token'));
  const [user, setUser] = useState<UserAccount | null>(null);

  // Cart & Wishlist State (Persisted locally)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('md_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('md_wishlist');
      return saved ? JSON.parse(saved) : ['prod-royal-truffle', 'prod-croissant-coffret'];
    } catch {
      return [];
    }
  });
  const [appliedCoupon, setAppliedCoupon] = useState<SpecialOffer | null>(null);

  // Filters & Shop Controls
  const [selectedCategory, setSelectedCategory] = useState<BakeryCategoryId | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<'All' | 'In Stock'>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  // Interactive Modals / Drawers
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'cart' | 'wishlist'>('cart');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [activeVideo, setActiveVideo] = useState<BakeryVideo | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [trackerState, setTrackerState] = useState<{ open: boolean; mode: 'tracker' | 'emails'; orderId?: string }>({
    open: false,
    mode: 'tracker',
  });
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

  // Reviews Carousel & Submission
  const [reviewSlide, setReviewSlide] = useState(0);
  const [reviewForm, setReviewForm] = useState({ name: '', role: '', productName: 'Royal Belgian Truffle Gateau', rating: 5, comment: '' });
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Toast Notification
  const [toast, setToast] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => setPreloaderVisible(false), 750);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('md_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('md_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const fetchBootstrap = useCallback(async (tokenOverride?: string | null) => {
    const tok = tokenOverride !== undefined ? tokenOverride : authToken;
    try {
      const res = await fetch('/api/bootstrap', {
        headers: tok ? { Authorization: `Bearer ${tok}` } : {},
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.products) setProducts(data.products);
      if (data.videos) setVideos(data.videos);
      if (data.offers) setOffers(data.offers);
      if (data.reviews) setReviews(data.reviews);
      setUser(data.user ?? null);
      setOrders(data.orders ?? []);
      setEmails(data.emails ?? []);
    } catch {
      // Fallback to initial seeded data seamlessly
    }
  }, [authToken]);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (availabilityFilter === 'In Stock' && p.availability === 'Sold Out') return false;
      if (q && !`${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, selectedCategory, availabilityFilter, searchQuery, sortBy]);

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist],
  );

  // Commerce Handlers
  const handleAddToCart = (
    product: Product,
    variantIdx = 0,
    quantity = 1,
    customNote = '',
  ) => {
    if (product.availability === 'Sold Out') return;
    const variant = product.variants[variantIdx] ?? product.variants[0];
    const unitPrice = product.price + (variant?.priceDelta ?? 0);
    const variantLabel = variant?.label ?? 'Standard';

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.variantLabel === variantLabel &&
          (item.customNote || '') === customNote,
      );
      if (existingIdx !== -1) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: next[existingIdx].quantity + quantity,
        };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          variantLabel,
          unitPrice,
          quantity,
          imageUrl: product.imageUrl,
          illustrationKey: product.illustrationKey,
          customNote: customNote || undefined,
        },
      ];
    });
    showToast(`Added ${product.name} to your pastry bag`);
  };

  const handleBuyNow = (
    product: Product,
    variantIdx = 0,
    quantity = 1,
    customNote = '',
  ) => {
    handleAddToCart(product, variantIdx, quantity, customNote);
    setDrawerOpen(false);
    setCheckoutOpen(true);
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return next;
    });
  };

  const handleApplyCoupon = (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    const match = offers.find((o) => o.active && o.code.toUpperCase() === clean);
    if (!match) {
      return { ok: false, message: 'Invalid or expired bakery coupon code.' };
    }
    setAppliedCoupon(match);
    return { ok: true, message: `Coupon ${match.code} applied (${match.discountPercent}% off)!` };
  };

  const handleApplyOfferAndOpenCart = (offer: SpecialOffer) => {
    setAppliedCoupon(offer);
    setCopiedCode(offer.code);
    window.setTimeout(() => setCopiedCode(null), 2000);
    if (cart.length > 0) {
      setDrawerTab('cart');
      setDrawerOpen(true);
    } else {
      document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
      showToast(`Offer ${offer.code} activated — add treats to your bag!`);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewForm),
    });
    if (res.ok) {
      const data = await res.json();
      setReviews((prev) => [data.review, ...prev]);
      setReviewSlide(0);
      setReviewSubmitted(true);
      setReviewForm({ name: '', role: '', productName: 'Royal Belgian Truffle Gateau', rating: 5, comment: '' });
    }
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF5] text-[#2A180D]">
      <PreloaderCake visible={preloaderVisible} />

      <Navbar
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        unreadEmailCount={emails.length}
        user={user}
        onOpenCart={() => {
          setDrawerTab('cart');
          setDrawerOpen(true);
        }}
        onOpenWishlist={() => {
          setDrawerTab('wishlist');
          setDrawerOpen(true);
        }}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenTracker={() => setTrackerState({ open: true, mode: 'tracker' })}
        onOpenEmails={() => setTrackerState({ open: true, mode: 'emails' })}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
        onSearchQuery={(q) => setSearchQuery(q)}
      />

      {/* Toast Feedback Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#2A180D] text-[#FFFBF5] border border-[#D49B2A]/40 shadow-xl text-xs font-medium flex items-center gap-2.5"
          >
            <Check className="w-4 h-4 text-[#F2B84B]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1">
        {/* 1. Hero Section */}
        <HeroSection
          onShopNow={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}
          onExploreBakery={() => document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' })}
        />

        {/* 2. Bakery Product Categories (All 12 Categories) */}
        <section id="categories" className="py-16 sm:py-20 bg-[#FFFBF5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C4E1F] font-semibold">
                  12 Artisanal Collections
                </p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#2A180D] text-balance">
                  Crafted by Category
                </h2>
              </div>
              <p className="text-sm text-[#6B4E3B] max-w-md">
                Select any specialty to filter our freshly baked menu—from multi-tier wedding cakes to warm hearth sourdough.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {BAKERY_CATEGORIES.map((cat, idx) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <motion.button
                    key={cat.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.25) }}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`group text-left rounded-2xl overflow-hidden border transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
                      isSelected
                        ? 'bg-[#2A180D] text-[#FFFBF5] border-[#2A180D] shadow-md'
                        : 'bg-white text-[#2A180D] border-[#E6D7C7] hover:border-[#D49B2A]'
                    }`}
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#F7EFE5]">
                      <div className="w-full h-full transition-transform duration-500 group-hover:scale-105">
                        <ProductMedia
                          imageUrl={cat.imageUrl}
                          illustrationKey={cat.illustrationKey}
                          alt={cat.id}
                        />
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-semibold truncate">{cat.id}</h3>
                        <span
                          className={`text-[11px] font-mono tabular-nums ${
                            isSelected ? 'text-[#F2B84B]' : 'text-[#8C705D]'
                          }`}
                        >
                          {cat.itemCount}
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-xs line-clamp-1 ${
                          isSelected ? 'text-[#F7EFE5]/80' : 'text-[#7A5C48]'
                        }`}
                      >
                        {cat.tagline}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Featured Products & Interactive Shop */}
        <section id="shop" className="py-16 sm:py-24 bg-[#F7EFE5] border-y border-[#E6D7C7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C4E1F] font-semibold">
                  Patisserie Boutique
                </p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#2A180D] text-balance">
                  Featured &amp; Freshly Baked Menu
                </h2>
              </div>

              {/* Search, Availability & Sort Bar */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-[#8C705D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search cakes, bread, cookies..."
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#E6D7C7] bg-white text-xs text-[#2A180D] focus:outline-none focus:border-[#D49B2A]"
                  />
                </div>

                <select
                  value={availabilityFilter}
                  onChange={(e) => setAvailabilityFilter(e.target.value as 'All' | 'In Stock')}
                  className="px-3.5 py-2.5 rounded-xl border border-[#E6D7C7] bg-white text-xs font-medium text-[#3B2314] focus:outline-none focus:border-[#D49B2A]"
                >
                  <option value="All">All Availability</option>
                  <option value="In Stock">Available Now</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-3.5 py-2.5 rounded-xl border border-[#E6D7C7] bg-white text-xs font-medium text-[#3B2314] focus:outline-none focus:border-[#D49B2A]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {/* Interactive Category Filter Strip */}
            <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6">
              <button
                onClick={() => setSelectedCategory('All')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  selectedCategory === 'All'
                    ? 'bg-[#2A180D] text-[#FFFBF5]'
                    : 'bg-white text-[#4F3727] border border-[#E6D7C7] hover:border-[#D49B2A]'
                }`}
              >
                All Creations ({products.length})
              </button>
              {BAKERY_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-[#2A180D] text-[#FFFBF5]'
                      : 'bg-white text-[#4F3727] border border-[#E6D7C7] hover:border-[#D49B2A]'
                  }`}
                >
                  {cat.id}
                </button>
              ))}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-2xl border border-[#E6D7C7] space-y-3">
                <p className="font-display text-xl text-[#2A180D]">No pastries match your current filter</p>
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                    setAvailabilityFilter('All');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#2A180D] text-[#FFFBF5] text-xs font-semibold"
                >
                  Reset Shop Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlist.includes(product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    onAddToCart={(p) => handleAddToCart(p)}
                    onBuyNow={(p) => handleBuyNow(p)}
                    onQuickView={(p) => setQuickViewProduct(p)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 4. Bakery Video Gallery */}
        <section id="gallery" className="py-16 sm:py-24 bg-[#2A180D] text-[#FFFBF5] relative overflow-hidden">
          <FlourParticleCanvas density={26} className="absolute inset-0 pointer-events-none opacity-65" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#F2B84B] font-semibold">
                  Behind the Glass Kitchen
                </p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#FFFBF5] text-balance">
                  Bakery Video Gallery
                </h2>
              </div>
              <p className="text-sm text-[#F7EFE5]/80 max-w-md">
                Explore live cake glazing, stone-hearth bread scoring, chocolate tempering, and 4:30 AM lamination reels.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((vid) => (
                <article
                  key={vid.id}
                  onClick={() => setActiveVideo(vid)}
                  className="group cursor-pointer rounded-2xl overflow-hidden bg-[#3B2314]/80 border border-[#FFFBF5]/15 hover:border-[#F2B84B]/60 transition-all hover:-translate-y-1"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[#1D0F07]">
                    <img
                      src={vid.thumbnailUrl}
                      alt={vid.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1D0F07]/80 via-[#1D0F07]/20 to-transparent" />
                    <button
                      type="button"
                      aria-label={`Play ${vid.title}`}
                      className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-[#FFFBF5]/90 text-[#2A180D] flex items-center justify-center shadow-xl transition-transform duration-200 group-hover:scale-110"
                    >
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </button>
                    <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded bg-[#1D0F07]/85 font-mono text-[11px] tabular-nums text-[#F2B84B]">
                      {vid.duration}
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-[#F2B84B]">{vid.category} · {vid.chef}</p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#FFFBF5] group-hover:text-[#F2B84B] transition-colors">
                      {vid.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#F7EFE5]/75 line-clamp-2 leading-relaxed">
                      {vid.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Wave Transition */}
        <WaveDivider topColor="#2A180D" bottomColor="#FFFBF5" />

        {/* 5. Special Offers Section */}
        <section id="offers" className="py-16 sm:py-24 bg-[#FFFBF5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C4E1F] font-semibold">
                  Seasonal Atelier Privileges
                </p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#2A180D] text-balance">
                  Special Bakery Offers
                </h2>
              </div>
              <p className="text-sm text-[#6B4E3B] max-w-md">
                Click any promotional offer to apply its code straight to your shopping bag before the timer closes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {offers.filter((o) => o.active).map((offer, idx) => (
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="rounded-2xl p-6 sm:p-7 bg-gradient-to-br from-[#2A180D] via-[#3B2314] to-[#4E2F1B] text-[#FFFBF5] border border-[#D49B2A]/35 shadow-lg flex flex-col justify-between gap-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#F9D5DF]">
                      {offer.badgeText}
                    </span>
                    <OfferCountdown expiresAt={offer.expiresAt} />
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#FFFBF5]">{offer.title}</h3>
                    <p className="mt-2 text-xs sm:text-sm text-[#F7EFE5]/85 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#FFFBF5]/15 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="text-[#F7EFE5]/70">Code:</span>
                      <span className="px-2.5 py-1 rounded bg-[#1D0F07] border border-[#F2B84B]/40 text-[#F2B84B] font-semibold">
                        {offer.code}
                      </span>
                    </div>

                    <button
                      onClick={() => handleApplyOfferAndOpenCart(offer)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#D49B2A] to-[#F2B84B] text-[#2A180D] text-xs font-semibold hover:brightness-105 transition-all"
                    >
                      {copiedCode === offer.code ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Applied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Apply Offer</span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. About Our Bakery */}
        <section id="about" className="py-16 sm:py-24 bg-[#F7EFE5] border-y border-[#E6D7C7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden min-h-[340px] border border-[#E6D7C7] shadow-md">
              <img
                src={HERO_IMAGE}
                alt="Maison Dorée pastry chefs preparing morning viennoiserie and chocolate cake"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2A180D]/80 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-[#FFFBF5]">
                <p className="text-xs uppercase tracking-widest text-[#F2B84B]">Est. 1998 · Handcrafted Daily</p>
                <p className="mt-1 font-display text-xl font-semibold">
                  27 Years of Slow Fermentation &amp; French Patisserie
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C4E1F] font-semibold">
                  About Our Bakery
                </p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#2A180D] text-balance">
                  Honest Ingredients, Timeless Craft
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[#4F3727] leading-relaxed">
                  Born in 1998 around a single wood-fired stone hearth, Maison Dorée pairs classical Viennese lamination and single-origin Belgian chocolatiering with warm neighborhood hospitality.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-white border border-[#E6D7C7]">
                  <Wheat className="w-5 h-5 text-[#D49B2A] mb-2" />
                  <h3 className="font-display text-sm font-bold text-[#2A180D]">Stone-Milled Grain</h3>
                  <p className="mt-1 text-xs text-[#6B4E3B]">100% organic wheat fermented 36 hours on wild levain.</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-[#E6D7C7]">
                  <ChefHat className="w-5 h-5 text-[#D49B2A] mb-2" />
                  <h3 className="font-display text-sm font-bold text-[#2A180D]">Master Pâtissiers</h3>
                  <p className="mt-1 text-xs text-[#6B4E3B]">Normandy AOP butter &amp; 70% dark Belgian couverture.</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-[#E6D7C7]">
                  <Award className="w-5 h-5 text-[#D49B2A] mb-2" />
                  <h3 className="font-display text-sm font-bold text-[#2A180D]">99.4% Delight</h3>
                  <p className="mt-1 text-xs text-[#6B4E3B]">Over 18,400 celebration cakes delivered chilled on time.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Customer Reviews & Feedback */}
        <section id="reviews" className="py-16 sm:py-24 bg-[#FFFBF5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Animated Testimonial Slider */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#8C4E1F] font-semibold">
                    Guest Praise
                  </p>
                  <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#2A180D]">
                    Words From Our Table
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setReviewSlide((s) => (s - 1 + reviews.length) % reviews.length)}
                    className="p-2.5 rounded-xl border border-[#E6D7C7] bg-white hover:border-[#D49B2A]"
                    aria-label="Previous Review"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setReviewSlide((s) => (s + 1) % reviews.length)}
                    className="p-2.5 rounded-xl border border-[#E6D7C7] bg-white hover:border-[#D49B2A]"
                    aria-label="Next Review"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {reviews.length > 0 && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={reviews[reviewSlide % reviews.length].id}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.25 }}
                    className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E6D7C7] shadow-sm space-y-5"
                  >
                    <div className="flex items-center gap-1">
                      {Array.from({ length: reviews[reviewSlide % reviews.length].rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-[#D49B2A] text-[#D49B2A]" />
                      ))}
                      <span className="ml-2 text-xs text-[#7A5C48]">
                        {reviews[reviewSlide % reviews.length].productName} · {reviews[reviewSlide % reviews.length].date}
                      </span>
                    </div>

                    <p className="font-display text-xl sm:text-2xl text-[#2A180D] leading-relaxed italic">
                      "{reviews[reviewSlide % reviews.length].comment}"
                    </p>

                    <div className="flex items-center gap-3.5 pt-2">
                      <div className="w-11 h-11 rounded-full bg-[#2A180D] text-[#F2B84B] flex items-center justify-center font-display font-bold text-sm">
                        {reviews[reviewSlide % reviews.length].initials}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#2A180D]">
                          {reviews[reviewSlide % reviews.length].name}
                        </p>
                        <p className="text-xs text-[#7A5C48]">
                          {reviews[reviewSlide % reviews.length].role}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* Customer Feedback Form */}
            <form
              onSubmit={handleSubmitReview}
              className="lg:col-span-5 p-6 rounded-2xl bg-[#F7EFE5] border border-[#E6D7C7] space-y-3.5"
            >
              <h3 className="font-display text-xl font-bold text-[#2A180D]">Share Your Tasting Review</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  required
                  value={reviewForm.name}
                  onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                  placeholder="Your Name *"
                  className="px-3.5 py-2.5 rounded-xl border border-[#E6D7C7] bg-white"
                />
                <input
                  type="text"
                  value={reviewForm.role}
                  onChange={(e) => setReviewForm({ ...reviewForm, role: e.target.value })}
                  placeholder="Role or Occasion"
                  className="px-3.5 py-2.5 rounded-xl border border-[#E6D7C7] bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <select
                  value={reviewForm.productName}
                  onChange={(e) => setReviewForm({ ...reviewForm, productName: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-[#E6D7C7] bg-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                </select>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  className="px-3.5 py-2.5 rounded-xl border border-[#E6D7C7] bg-white"
                >
                  {[5, 4, 3].map((r) => (
                    <option key={r} value={r}>{r} Stars</option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={3}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="How did our pastries taste?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6D7C7] bg-white text-xs"
              />
              <div className="flex items-center justify-between gap-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2A180D] text-[#FFFBF5] text-xs font-semibold hover:bg-[#3B2314]"
                >
                  Publish Review
                </button>
                {reviewSubmitted && (
                  <span className="text-xs text-[#2C6B3F] font-medium">Thank you for sharing!</span>
                )}
              </div>
            </form>
          </div>
        </section>

        {/* 8. Bakery Journal / Blog */}
        <section id="blog" className="py-16 sm:py-24 bg-white border-t border-[#E6D7C7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C4E1F] font-semibold">
                  Patisserie Notes
                </p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#2A180D]">
                  From the Baking Journal
                </h2>
              </div>
              <div className="hidden sm:flex items-center gap-3 text-xs text-[#7A5C48]">
                <BakeryIllustrationSVG type="croissant" className="w-8 h-8" />
                <span>Techniques, seasonal harvests &amp; pairing guides</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {BLOG_ARTICLES.map((art) => (
                <article
                  key={art.id}
                  onClick={() => setActiveArticle(art)}
                  className="group cursor-pointer rounded-2xl overflow-hidden bg-[#FFFBF5] border border-[#E6D7C7] hover:border-[#D49B2A] transition-all hover:-translate-y-1 flex flex-col"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#F7EFE5]">
                    <img
                      src={art.imageUrl}
                      alt={art.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#7A5C48]">
                        {art.category} · {art.readTime} · {art.date}
                      </p>
                      <h3 className="mt-1.5 font-display text-lg font-bold text-[#2A180D] group-hover:text-[#8C4E1F] transition-colors">
                        {art.title}
                      </h3>
                      <p className="mt-2 text-xs text-[#6B4E3B] leading-relaxed line-clamp-3">
                        {art.excerpt}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2A180D]">
                      <BookOpen className="w-3.5 h-3.5 text-[#D49B2A]" />
                      <span>Read Article</span>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Contact & Multi-Column Footer */}
      <FooterAndPolicies
        onSelectCategory={(cat) => setSelectedCategory(cat)}
        onOpenTracker={() => setTrackerState({ open: true, mode: 'tracker' })}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      {/* All Functional E-Commerce & Admin Modals */}
      <QuickViewModal
        product={quickViewProduct}
        isWishlisted={quickViewProduct ? wishlist.includes(quickViewProduct.id) : false}
        onClose={() => setQuickViewProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      <VideoGalleryModal video={activeVideo} onClose={() => setActiveVideo(null)} />

      <CartDrawer
        open={drawerOpen}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        onClose={() => setDrawerOpen(false)}
        cart={cart}
        wishlistProducts={wishlistProducts}
        appliedCoupon={appliedCoupon}
        offers={offers}
        onUpdateQuantity={(idx, delta) => {
          setCart((prev) =>
            prev
              .map((item, i) => (i === idx ? { ...item, quantity: item.quantity + delta } : item))
              .filter((item) => item.quantity > 0),
          );
        }}
        onRemoveCartItem={(idx) => setCart((prev) => prev.filter((_, i) => i !== idx))}
        onApplyCoupon={handleApplyCoupon}
        onClearCoupon={() => setAppliedCoupon(null)}
        onMoveWishlistToCart={(p) => handleAddToCart(p)}
        onToggleWishlist={handleToggleWishlist}
        onProceedToCheckout={() => {
          setDrawerOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cart={cart}
        appliedCoupon={appliedCoupon}
        user={user}
        authToken={authToken}
        onOrderSuccess={async (newOrder) => {
          setCart([]);
          setAppliedCoupon(null);
          setOrders((prev) => [newOrder, ...prev]);
          await fetchBootstrap();
        }}
        onOpenTracker={(orderId) =>
          setTrackerState({ open: true, mode: 'tracker', orderId })
        }
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        user={user}
        orders={orders}
        onAuthSuccess={async (token, account) => {
          localStorage.setItem('md_auth_token', token);
          setAuthToken(token);
          setUser(account);
          await fetchBootstrap(token);
          showToast(`Signed in as ${account.name}`);
        }}
        onLogout={() => {
          localStorage.removeItem('md_auth_token');
          setAuthToken(null);
          setUser(null);
          setOrders([]);
          showToast('Signed out');
        }}
        onOpenAdmin={() => setAdminOpen(true)}
        onTrackOrder={(orderId) =>
          setTrackerState({ open: true, mode: 'tracker', orderId })
        }
      />

      <OrderTrackingModal
        open={trackerState.open}
        mode={trackerState.mode}
        initialOrderId={trackerState.orderId}
        emails={emails}
        onClose={() => setTrackerState((prev) => ({ ...prev, open: false }))}
      />

      <AdminDashboardModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        authToken={authToken}
        products={products}
        offers={offers}
        videos={videos}
        onRefreshBootstrap={() => fetchBootstrap()}
      />

      {/* Blog Article Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#2A180D]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setActiveArticle(null)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-[#FFFBF5] rounded-2xl border border-[#E6D7C7] shadow-2xl overflow-hidden my-6"
            >
              <div className="relative h-56 bg-[#F7EFE5]">
                <img
                  src={activeArticle.imageUrl}
                  alt={activeArticle.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setActiveArticle(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-[#FFFBF5]/90 text-[#2A180D]"
                  aria-label="Close Article"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 sm:p-8 space-y-4">
                <p className="text-xs text-[#7A5C48]">
                  {activeArticle.category} · {activeArticle.author} · {activeArticle.date}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#2A180D]">
                  {activeArticle.title}
                </h3>
                <div className="space-y-3 text-sm text-[#4F3727] leading-relaxed">
                  {activeArticle.content.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
