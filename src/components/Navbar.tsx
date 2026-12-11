import React, { useState } from 'react';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  ShieldCheck,
  User,
  X,
  Mail,
  PackageSearch,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { BakeryCategoryId, UserAccount } from '../types';

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  unreadEmailCount: number;
  user: UserAccount | null;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onOpenTracker: () => void;
  onOpenEmails: () => void;
  onSelectCategory: (cat: BakeryCategoryId | 'All') => void;
  onSearchQuery: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  wishlistCount,
  unreadEmailCount,
  user,
  onOpenCart,
  onOpenWishlist,
  onOpenAuth,
  onOpenAdmin,
  onOpenTracker,
  onOpenEmails,
  onSelectCategory,
  onSearchQuery,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  const scrollToSection = (id: string, category?: BakeryCategoryId | 'All') => {
    setMobileOpen(false);
    if (category) {
      onSelectCategory(category);
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchQuery(searchInput);
    setSearchOpen(false);
    scrollToSection('shop');
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-16 glass-cream border-b border-[#E6D7C7]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#2A180D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D49B2A]"
          >
            Maison Dorée
          </a>

          {/* Zone 2: Primary Desktop Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#4F3727]"
            aria-label="Primary Navigation"
          >
            <button
              onClick={() => scrollToSection('home')}
              className="hover:text-[#2A180D] transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 hover:after:w-full after:bg-[#D49B2A] after:transition-all whitespace-nowrap shrink-0"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('shop', 'All')}
              className="hover:text-[#2A180D] transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 hover:after:w-full after:bg-[#D49B2A] after:transition-all whitespace-nowrap shrink-0"
            >
              Shop
            </button>
            <button
              onClick={() => scrollToSection('shop', 'Birthday Cakes')}
              className="hover:text-[#2A180D] transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 hover:after:w-full after:bg-[#D49B2A] after:transition-all whitespace-nowrap shrink-0"
            >
              Cakes
            </button>
            <button
              onClick={() => scrollToSection('gallery')}
              className="hover:text-[#2A180D] transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 hover:after:w-full after:bg-[#D49B2A] after:transition-all whitespace-nowrap shrink-0"
            >
              Gallery
            </button>
            <button
              onClick={() => scrollToSection('offers')}
              className="hover:text-[#2A180D] transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 hover:after:w-full after:bg-[#D49B2A] after:transition-all whitespace-nowrap shrink-0"
            >
              Offers
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className="hover:text-[#2A180D] transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 hover:after:w-full after:bg-[#D49B2A] after:transition-all whitespace-nowrap shrink-0"
            >
              About Us
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="hover:text-[#2A180D] transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 hover:after:w-full after:bg-[#D49B2A] after:transition-all whitespace-nowrap shrink-0"
            >
              Contact
            </button>
          </nav>

          {/* Zone 3: Commerce & Account Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={() => setSearchOpen((prev) => !prev)}
              className="p-2 rounded-lg text-[#3B2314] hover:bg-[#F7EFE5] transition-colors"
              aria-label="Search Bakery Products"
              title="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenTracker}
              className="hidden sm:inline-flex p-2 rounded-lg text-[#3B2314] hover:bg-[#F7EFE5] transition-colors"
              aria-label="Track Order"
              title="Track Order"
            >
              <PackageSearch className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenEmails}
              className="hidden sm:inline-flex relative p-2 rounded-lg text-[#3B2314] hover:bg-[#F7EFE5] transition-colors"
              aria-label="Order Email Notifications"
              title="Email Notifications"
            >
              <Mail className="w-4 h-4" />
              {unreadEmailCount > 0 && (
                <span className="absolute top-1 right-1 text-[10px] font-mono font-semibold text-[#D49B2A]">
                  {unreadEmailCount}
                </span>
              )}
            </button>

            <button
              onClick={onOpenWishlist}
              className="relative p-2 rounded-lg text-[#3B2314] hover:bg-[#F7EFE5] transition-colors"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="ml-0.5 text-xs font-mono font-semibold tabular-nums text-[#C93B5B]">
                  {wishlistCount}
                </span>
              )}
            </button>

            {user?.role === 'admin' && (
              <button
                onClick={onOpenAdmin}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F7EFE5] text-[#2A180D] border border-[#E6D7C7] hover:border-[#D49B2A] transition-colors whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#D49B2A]" />
                Admin
              </button>
            )}

            <button
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#2A180D] hover:bg-[#F7EFE5] transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5" />
              <span className="max-w-[96px] truncate">{user ? user.name.split(' ')[0] : 'Login / Register'}</span>
            </button>

            <button
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#2A180D] text-[#FFFBF5] hover:bg-[#3B2314] transition-colors text-xs font-medium whitespace-nowrap shrink-0 shadow-sm"
              aria-label="Open Shopping Cart"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#F2B84B]" />
              <span>Cart</span>
              <span className="font-mono tabular-nums text-[#F2B84B]">({cartCount})</span>
            </button>

            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#2A180D] hover:bg-[#F7EFE5] transition-colors"
              aria-label="Open Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Expandable Quick Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.form
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              onSubmit={handleSearchSubmit}
              className="border-b border-[#E6D7C7] bg-[#FFFBF5] px-4 py-3 shadow-md"
            >
              <div className="max-w-3xl mx-auto flex items-center gap-3">
                <Search className="w-4 h-4 text-[#7A5C48]" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    onSearchQuery(e.target.value);
                  }}
                  placeholder="Search chocolate cakes, sourdough, croissants, wedding tiers..."
                  className="flex-1 bg-transparent text-sm text-[#2A180D] placeholder-[#8C705D] focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#2A180D] text-[#FFFBF5] text-xs font-medium hover:bg-[#3B2314] whitespace-nowrap"
                >
                  Search Shop
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-1.5 text-[#7A5C48] hover:text-[#2A180D]"
                  aria-label="Close Search"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Full Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#2A180D]/50 backdrop-blur-xs lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto h-full w-80 max-w-[85vw] bg-[#FFFBF5] border-l border-[#E6D7C7] p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#E6D7C7]">
                  <span className="font-display text-xl font-bold text-[#2A180D]">Maison Dorée</span>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-2 rounded-lg text-[#3B2314] hover:bg-[#F7EFE5]"
                    aria-label="Close Menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-5 space-y-1 text-sm font-medium text-[#3B2314]">
                  {[
                    { label: 'Home', target: 'home' },
                    { label: 'About Us', target: 'about' },
                    { label: 'Shop', target: 'shop', cat: 'All' as const },
                    { label: 'Cakes', target: 'shop', cat: 'Birthday Cakes' as const },
                    { label: 'Bakery Products', target: 'categories' },
                    { label: 'Gallery', target: 'gallery' },
                    { label: 'Offers', target: 'offers' },
                    { label: 'Blog', target: 'blog' },
                    { label: 'Contact Us', target: 'contact' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => scrollToSection(item.target, item.cat)}
                      className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-[#F7EFE5] transition-colors flex items-center justify-between"
                    >
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-6 pt-5 border-t border-[#E6D7C7] space-y-2">
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAuth();
                    }}
                    className="w-full px-4 py-2.5 rounded-lg bg-[#2A180D] text-[#FFFBF5] text-sm font-medium flex items-center justify-center gap-2"
                  >
                    <User className="w-4 h-4 text-[#F2B84B]" />
                    <span>{user ? `${user.name.split(' ')[0]} · Account` : 'Login / Register'}</span>
                  </button>

                  {user?.role === 'admin' && (
                    <button
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAdmin();
                      }}
                      className="w-full px-4 py-2.5 rounded-lg border border-[#D49B2A] bg-[#F7EFE5] text-[#2A180D] text-sm font-medium flex items-center justify-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#D49B2A]" />
                      <span>Admin Dashboard</span>
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenWishlist();
                      }}
                      className="px-3 py-2 rounded-lg border border-[#E6D7C7] text-xs font-medium text-[#3B2314] flex items-center justify-center gap-1.5"
                    >
                      <Heart className="w-3.5 h-3.5 text-[#C93B5B]" />
                      Wishlist ({wishlistCount})
                    </button>
                    <button
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenTracker();
                      }}
                      className="px-3 py-2 rounded-lg border border-[#E6D7C7] text-xs font-medium text-[#3B2314] flex items-center justify-center gap-1.5"
                    >
                      <PackageSearch className="w-3.5 h-3.5 text-[#D49B2A]" />
                      Track Order
                    </button>
                  </div>
                </div>
              </div>

              <p className="mt-8 text-xs text-[#7A5C48]">
                Artisanal Patisserie &amp; Hearth Bakery · Open Daily 7 AM – 9 PM
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
