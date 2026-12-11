import React, { useState } from 'react';
import { Clock, Instagram, Mail, MapPin, Phone, Send, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BAKERY_CATEGORIES } from '../data/bakeryData';
import type { BakeryCategoryId } from '../types';

interface FooterAndPoliciesProps {
  onSelectCategory: (cat: BakeryCategoryId) => void;
  onOpenTracker: () => void;
  onOpenAuth: () => void;
}

type PolicyType = 'privacy' | 'terms' | 'refund' | null;

const POLICY_COPY: Record<Exclude<PolicyType, null>, { title: string; paragraphs: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    paragraphs: [
      'Maison Dorée respects your privacy. We collect only the shipping, contact, and order details necessary to bake, customize, and deliver your pastries safely.',
      'Payment card numbers are tokenized securely during checkout and never stored in plain text on our bakery servers.',
      'You may update or remove your saved account details and newsletter preferences at any time by contacting bonjour@maisondoree.com.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    paragraphs: [
      'All celebration cakes, wedding tiers, and sourdough loaves are handcrafted to order using organic dairy, wheat, eggs, and tree nuts in our shared artisan kitchen.',
      'Same-day delivery orders placed before 11:00 AM qualify for afternoon chilled courier dispatch. Multi-tier wedding cakes require 48 hours notice.',
      'Promotional codes apply to eligible cart items prior to delivery fees and cannot be stacked unless explicitly stated.',
    ],
  },
  refund: {
    title: 'Return & Refund Policy',
    paragraphs: [
      'Because every cake and pastry is freshly baked to order, perishable items cannot be returned once delivered. However, your satisfaction is guaranteed.',
      'If an order arrives damaged in transit or differs from your confirmed specification, photograph the box within 4 hours of delivery for an immediate replacement or full refund.',
      'Standard orders may be rescheduled or cancelled with full refund up to 24 hours prior to your scheduled baking window.',
    ],
  },
};

export const FooterAndPolicies: React.FC<FooterAndPoliciesProps> = ({
  onSelectCategory,
  onOpenTracker,
  onOpenAuth,
}) => {
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState<string | null>(null);
  const [activePolicy, setActivePolicy] = useState<PolicyType>(null);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contactForm),
    });
    if (res.ok) {
      setContactSent(true);
      setContactForm({ name: '', email: '', subject: '', message: '' });
    }
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newsletterEmail }),
    });
    const data = await res.json();
    if (res.ok) {
      setNewsletterMsg('Subscribed! A welcome note has been sent to your inbox.');
      setNewsletterEmail('');
    } else {
      setNewsletterMsg(data.error || 'Unable to subscribe.');
    }
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Contact Us Section */}
      <section id="contact" className="py-16 sm:py-24 bg-[#F7EFE5] border-t border-[#E6D7C7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#8C4E1F] font-semibold">
              Contact Our Atelier
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2A180D] text-balance">
              Bespoke Cake Consultations &amp; Inquiries
            </h2>
            <p className="text-sm text-[#4F3727] leading-relaxed">
              Planning a multi-tier wedding cake, corporate brunch coffret, or custom birthday design? Write directly to our pastry chefs or visit our sunlit flagship bakery.
            </p>

            <div className="space-y-3 pt-2 text-xs sm:text-sm text-[#3B2314]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#D49B2A] mt-0.5 shrink-0" />
                <span>245 Rue Dorée, Union Square District, San Francisco, CA 94108</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#D49B2A] shrink-0" />
                <span className="font-mono">+1 (415) 890-4210</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#D49B2A] shrink-0" />
                <span>bonjour@maisondoree.com</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#D49B2A] mt-0.5 shrink-0" />
                <span>Mon–Fri: 7:00 AM – 8:30 PM · Sat–Sun: 7:30 AM – 9:00 PM</span>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-white border border-[#E6D7C7] shadow-sm space-y-4"
          >
            <h3 className="font-display text-xl font-bold text-[#2A180D]">Send Us a Note</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <input
                type="text"
                required
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                placeholder="Your Full Name *"
                className="px-4 py-3 rounded-xl border border-[#E6D7C7] bg-[#FFFBF5] focus:outline-none focus:border-[#D49B2A]"
              />
              <input
                type="email"
                required
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                placeholder="Your Email Address *"
                className="px-4 py-3 rounded-xl border border-[#E6D7C7] bg-[#FFFBF5] focus:outline-none focus:border-[#D49B2A]"
              />
            </div>
            <input
              type="text"
              value={contactForm.subject}
              onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
              placeholder="Occasion or Subject (e.g. Custom Wedding Tasting)"
              className="w-full px-4 py-3 rounded-xl border border-[#E6D7C7] bg-[#FFFBF5] text-xs focus:outline-none focus:border-[#D49B2A]"
            />
            <textarea
              required
              rows={4}
              value={contactForm.message}
              onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              placeholder="Tell us about your event date, guest count, or flavor wishes..."
              className="w-full px-4 py-3 rounded-xl border border-[#E6D7C7] bg-[#FFFBF5] text-xs focus:outline-none focus:border-[#D49B2A]"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2A180D] text-[#FFFBF5] text-xs font-semibold hover:bg-[#3B2314] transition-colors"
              >
                <Send className="w-3.5 h-3.5 text-[#F2B84B]" />
                <span>Send Message</span>
              </button>
              {contactSent && (
                <span className="text-xs font-medium text-[#2C6B3F]">
                  Merci! Our pastry concierge will reply shortly.
                </span>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* Multi-Column Luxury Footer */}
      <footer className="bg-[#2A180D] text-[#F7EFE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand & About */}
          <div className="lg:col-span-4 space-y-4">
            <span className="font-display text-2xl font-bold text-[#FFFBF5]">Maison Dorée</span>
            <p className="text-xs text-[#E6D7C7]/85 leading-relaxed max-w-sm">
              Handcrafted French patisserie &amp; stone-hearth bakery dedicated to organic Normandy butter, single-origin Belgian couverture, and warm daily hospitality since 1998.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[
                { label: 'Instagram', href: '#contact' },
                { label: 'Pinterest', href: '#gallery' },
                { label: 'Journal', href: '#blog' },
              ].map((soc) => (
                <a
                  key={soc.label}
                  href={soc.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(soc.href.slice(1));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#FFFBF5]/15 text-xs text-[#F7EFE5] hover:border-[#F2B84B] hover:text-[#F2B84B] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>{soc.label}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F2B84B]">
              Quick Links
            </h3>
            <ul className="space-y-2 text-xs text-[#E6D7C7]/85">
              <li><button onClick={() => scrollTo('home')} className="hover:text-white">Home</button></li>
              <li><button onClick={() => scrollTo('about')} className="hover:text-white">About Us</button></li>
              <li><button onClick={() => scrollTo('shop')} className="hover:text-white">Shop All</button></li>
              <li><button onClick={() => scrollTo('gallery')} className="hover:text-white">Video Gallery</button></li>
              <li><button onClick={() => scrollTo('offers')} className="hover:text-white">Special Offers</button></li>
              <li><button onClick={() => scrollTo('blog')} className="hover:text-white">Baking Journal</button></li>
              <li><button onClick={onOpenTracker} className="hover:text-white">Track Order</button></li>
              <li><button onClick={onOpenAuth} className="hover:text-white">My Account</button></li>
            </ul>
          </div>

          {/* Column 3: Product Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F2B84B]">
              Bakery Categories
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#E6D7C7]/85">
              {BAKERY_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    onSelectCategory(cat.id);
                    scrollTo('shop');
                  }}
                  className="text-left hover:text-white truncate"
                >
                  {cat.id}
                </button>
              ))}
            </div>
          </div>

          {/* Column 4: Hours & Newsletter */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F2B84B]">
              Tasting Club Newsletter
            </h3>
            <p className="text-xs text-[#E6D7C7]/85 leading-relaxed">
              Receive seasonal menu previews, festival cake invitations, and private weekend offers.
            </p>
            <form onSubmit={handleNewsletter} className="flex gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Email address"
                className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#1D0F07] border border-[#FFFBF5]/20 text-xs text-white placeholder-[#E6D7C7]/50 focus:outline-none focus:border-[#F2B84B]"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-[#D49B2A] text-[#2A180D] text-xs font-semibold hover:brightness-105 shrink-0"
              >
                Join
              </button>
            </form>
            {newsletterMsg && <p className="text-[11px] text-[#F2B84B]">{newsletterMsg}</p>}
            <div className="pt-1 text-[11px] text-[#E6D7C7]/75 space-y-1">
              <p>Mon–Fri: 7:00 AM – 8:30 PM</p>
              <p>Sat–Sun: 7:30 AM – 9:00 PM</p>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="border-t border-[#FFFBF5]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-[11px] text-[#E6D7C7]/75">
            <p>© 2026 Maison Dorée Patisserie &amp; Hearth Bakery. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              <button onClick={() => setActivePolicy('privacy')} className="hover:text-white">
                Privacy Policy
              </button>
              <button onClick={() => setActivePolicy('terms')} className="hover:text-white">
                Terms &amp; Conditions
              </button>
              <button onClick={() => setActivePolicy('refund')} className="hover:text-white">
                Return &amp; Refund Policy
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Policy Modal */}
      <AnimatePresence>
        {activePolicy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#1D0F07]/70 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setActivePolicy(null)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-[#FFFBF5] rounded-2xl border border-[#E6D7C7] p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#E6D7C7]">
                <h3 className="font-display text-xl font-bold text-[#2A180D]">
                  {POLICY_COPY[activePolicy].title}
                </h3>
                <button
                  onClick={() => setActivePolicy(null)}
                  className="p-1.5 rounded-lg text-[#7A5C48] hover:bg-[#F7EFE5]"
                  aria-label="Close Policy Modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-3 text-xs sm:text-sm text-[#4F3727] leading-relaxed">
                {POLICY_COPY[activePolicy].paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
