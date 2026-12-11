import React, { useEffect, useState } from 'react';
import { Film, Package, Plus, ShieldCheck, Tag, Trash2, Users, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BAKERY_CATEGORIES, IMG_CHOCO_CAKE, IMG_CUPCAKES, IMG_PASTRIES, IMG_WEDDING_CAKE } from '../data/bakeryData';
import type {
  BakeryCategoryId,
  BakeryVideo,
  Order,
  OrderStatus,
  Product,
  SpecialOffer,
  UserAccount,
} from '../types';

interface AdminDashboardModalProps {
  open: boolean;
  onClose: () => void;
  authToken: string | null;
  products: Product[];
  offers: SpecialOffer[];
  videos: BakeryVideo[];
  onRefreshBootstrap: () => Promise<void>;
}

const STATUS_OPTIONS: OrderStatus[] = [
  'Order Confirmed',
  'Baking in Oven',
  'Decorating & Glazing',
  'Out for Delivery',
  'Delivered',
];

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  open,
  onClose,
  authToken,
  products,
  offers,
  videos,
  onRefreshBootstrap,
}) => {
  const [tab, setTab] = useState<'products' | 'orders' | 'offers' | 'videos' | 'customers'>('products');
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<UserAccount[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Add Product Form State
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<BakeryCategoryId>('Birthday Cakes');
  const [newPrice, setNewPrice] = useState('48');
  const [newOrigPrice, setNewOrigPrice] = useState('58');
  const [newImage, setNewImage] = useState(IMG_CHOCO_CAKE);
  const [newDesc, setNewDesc] = useState('');

  // Add Offer Form State
  const [offerTitle, setOfferTitle] = useState('');
  const [offerCode, setOfferCode] = useState('');
  const [offerPct, setOfferPct] = useState('20');

  // Add Video Form State
  const [vidTitle, setVidTitle] = useState('');
  const [vidCat, setVidCat] = useState('Cake Decoration');
  const [vidChef, setVidChef] = useState('Chef Camille Laurent');

  const loadAdminOverview = async () => {
    if (!authToken) return;
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        setCustomers(data.customers || []);
      }
    } catch {
      // ignore transient error
    }
  };

  useEffect(() => {
    if (open) {
      loadAdminOverview();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !newName.trim()) return;
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        name: newName,
        category: newCategory,
        price: Number(newPrice),
        originalPrice: Number(newOrigPrice),
        imageUrl: newImage,
        description: newDesc || 'Handcrafted daily in our patisserie atelier.',
        featured: true,
      }),
    });
    if (res.ok) {
      setNewName('');
      setNewDesc('');
      setFeedback('Product added to live catalog.');
      await onRefreshBootstrap();
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      setFeedback('Product removed from catalog.');
      await onRefreshBootstrap();
    }
  };

  const handleToggleStock = async (product: Product) => {
    if (!authToken) return;
    const nextStatus = product.availability === 'Sold Out' ? 'In Stock' : 'Sold Out';
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ availability: nextStatus }),
    });
    if (res.ok) {
      await onRefreshBootstrap();
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!authToken) return;
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setFeedback(`Order ${orderId} updated to "${status}" and customer email dispatched.`);
      await loadAdminOverview();
      await onRefreshBootstrap();
    }
  };

  const handleAddOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !offerTitle.trim() || !offerCode.trim()) return;
    const res = await fetch('/api/admin/offers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        title: offerTitle,
        code: offerCode,
        discountPercent: Number(offerPct),
        badgeText: `${offerPct}% OFF`,
      }),
    });
    if (res.ok) {
      setOfferTitle('');
      setOfferCode('');
      setFeedback('Promotional offer published.');
      await onRefreshBootstrap();
    }
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !vidTitle.trim()) return;
    const res = await fetch('/api/admin/videos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        title: vidTitle,
        category: vidCat,
        chef: vidChef,
        thumbnailUrl: IMG_PASTRIES,
      }),
    });
    if (res.ok) {
      setVidTitle('');
      setFeedback('Bakery reel added to Video Gallery.');
      await onRefreshBootstrap();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#2A180D]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl bg-[#FFFBF5] rounded-2xl border border-[#E6D7C7] shadow-2xl overflow-hidden my-6 flex flex-col max-h-[88vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6D7C7] bg-white">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#D49B2A]" />
                <div>
                  <h2 className="font-display text-xl font-bold text-[#2A180D]">
                    Maison Dorée Admin Atelier
                  </h2>
                  <p className="text-xs text-[#7A5C48]">
                    Manage products, prices, media reels, live orders, offers &amp; customers
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-[#7A5C48] hover:bg-[#F7EFE5]"
                aria-label="Close Admin Dashboard"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-6 py-3 border-b border-[#E6D7C7] bg-[#F7EFE5] flex flex-wrap gap-2">
              {[
                { id: 'products' as const, label: `Products (${products.length})`, icon: Package },
                { id: 'orders' as const, label: `Orders (${orders.length})`, icon: Package },
                { id: 'offers' as const, label: `Offers (${offers.length})`, icon: Tag },
                { id: 'videos' as const, label: `Videos (${videos.length})`, icon: Film },
                { id: 'customers' as const, label: `Customers (${customers.length})`, icon: Users },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    tab === item.id
                      ? 'bg-[#2A180D] text-[#FFFBF5]'
                      : 'bg-white text-[#3B2314] border border-[#E6D7C7] hover:border-[#D49B2A]'
                  }`}
                >
                  <item.icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            {feedback && (
              <div className="px-6 py-2.5 bg-[#EEF7F0] text-[#2C6B3F] text-xs font-medium flex items-center justify-between border-b border-[#D5EBD9]">
                <span>{feedback}</span>
                <button onClick={() => setFeedback(null)} className="underline">Dismiss</button>
              </div>
            )}

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {tab === 'products' && (
                <>
                  <form onSubmit={handleAddProduct} className="p-4 rounded-xl bg-white border border-[#E6D7C7] space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A5C48]">
                      Add New Bakery Creation
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                      <input
                        type="text"
                        required
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Product Name"
                        className="px-3 py-2 rounded-lg border border-[#E6D7C7]"
                      />
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as BakeryCategoryId)}
                        className="px-3 py-2 rounded-lg border border-[#E6D7C7]"
                      >
                        {BAKERY_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>{c.id}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        required
                        min={1}
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        placeholder="Price ($)"
                        className="px-3 py-2 rounded-lg border border-[#E6D7C7] font-mono"
                      />
                      <input
                        type="number"
                        value={newOrigPrice}
                        onChange={(e) => setNewOrigPrice(e.target.value)}
                        placeholder="Original Price ($)"
                        className="px-3 py-2 rounded-lg border border-[#E6D7C7] font-mono"
                      />
                      <select
                        value={newImage}
                        onChange={(e) => setNewImage(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-[#E6D7C7]"
                      >
                        <option value={IMG_CHOCO_CAKE}>Chocolate Cake Studio Photo</option>
                        <option value={IMG_WEDDING_CAKE}>Wedding Tier Studio Photo</option>
                        <option value={IMG_PASTRIES}>Croissants &amp; Pastries Photo</option>
                        <option value={IMG_CUPCAKES}>Assorted Cupcakes Photo</option>
                      </select>
                      <input
                        type="text"
                        value={newDesc}
                        onChange={(e) => setNewDesc(e.target.value)}
                        placeholder="Short tasting description"
                        className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#E6D7C7]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-[#2A180D] text-[#FFFBF5] font-semibold inline-flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#F2B84B]" />
                        <span>Add Product</span>
                      </button>
                    </div>
                  </form>

                  <div className="overflow-x-auto rounded-xl border border-[#E6D7C7] bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F7EFE5] text-[#4F3727] border-b border-[#E6D7C7]">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Product</th>
                          <th className="px-4 py-3 font-semibold">Category</th>
                          <th className="px-4 py-3 font-semibold">Price</th>
                          <th className="px-4 py-3 font-semibold">Availability</th>
                          <th className="px-4 py-3 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F2E6D8]">
                        {products.map((p) => (
                          <tr key={p.id} className="hover:bg-[#FFFBF5]">
                            <td className="px-4 py-3 font-medium text-[#2A180D]">{p.name}</td>
                            <td className="px-4 py-3 text-[#7A5C48]">{p.category}</td>
                            <td className="px-4 py-3 font-mono tabular-nums font-semibold">${p.price.toFixed(2)}</td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => handleToggleStock(p)}
                                className="underline text-[#8C4E1F]"
                              >
                                {p.availability}
                              </button>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="p-1.5 text-[#8C705D] hover:text-[#B3261E]"
                                aria-label={`Delete ${p.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {tab === 'orders' && (
                <div className="space-y-3">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 rounded-xl bg-white border border-[#E6D7C7] flex flex-wrap items-center justify-between gap-4 text-xs"
                    >
                      <div>
                        <p className="font-mono font-bold text-[#2A180D]">{ord.id}</p>
                        <p className="font-medium text-[#4F3727]">{ord.customerName} ({ord.customerEmail})</p>
                        <p className="text-[#7A5C48]">
                          {ord.items.length} items · Total <span className="font-mono font-semibold">${ord.total.toFixed(2)}</span> · {ord.paymentMethod}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-[#7A5C48]">Stage:</label>
                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as OrderStatus)}
                          className="px-3 py-2 rounded-lg border border-[#E6D7C7] bg-[#FFFBF5] font-medium text-[#2A180D]"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'offers' && (
                <div className="space-y-4">
                  <form onSubmit={handleAddOffer} className="p-4 rounded-xl bg-white border border-[#E6D7C7] grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    <input
                      type="text"
                      required
                      value={offerTitle}
                      onChange={(e) => setOfferTitle(e.target.value)}
                      placeholder="Offer Title"
                      className="px-3 py-2 rounded-lg border border-[#E6D7C7]"
                    />
                    <input
                      type="text"
                      required
                      value={offerCode}
                      onChange={(e) => setOfferCode(e.target.value.toUpperCase())}
                      placeholder="Coupon Code (e.g. CHOCO25)"
                      className="px-3 py-2 rounded-lg border border-[#E6D7C7] font-mono uppercase"
                    />
                    <input
                      type="number"
                      required
                      min={5}
                      max={75}
                      value={offerPct}
                      onChange={(e) => setOfferPct(e.target.value)}
                      placeholder="Discount %"
                      className="px-3 py-2 rounded-lg border border-[#E6D7C7] font-mono"
                    />
                    <button type="submit" className="px-4 py-2 rounded-lg bg-[#2A180D] text-[#FFFBF5] font-semibold">
                      Create Offer
                    </button>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {offers.map((off) => (
                      <div key={off.id} className="p-4 rounded-xl bg-white border border-[#E6D7C7] flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-[#2A180D]">{off.title}</p>
                          <p className="text-[#7A5C48]">Code: <strong className="font-mono">{off.code}</strong> · {off.discountPercent}% OFF</p>
                        </div>
                        <span className="font-mono text-[#2C6B3F]">{off.active ? 'Active' : 'Paused'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'videos' && (
                <div className="space-y-4">
                  <form onSubmit={handleAddVideo} className="p-4 rounded-xl bg-white border border-[#E6D7C7] grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    <input
                      type="text"
                      required
                      value={vidTitle}
                      onChange={(e) => setVidTitle(e.target.value)}
                      placeholder="Video Reel Title"
                      className="px-3 py-2 rounded-lg border border-[#E6D7C7]"
                    />
                    <input
                      type="text"
                      required
                      value={vidCat}
                      onChange={(e) => setVidCat(e.target.value)}
                      placeholder="Category"
                      className="px-3 py-2 rounded-lg border border-[#E6D7C7]"
                    />
                    <input
                      type="text"
                      required
                      value={vidChef}
                      onChange={(e) => setVidChef(e.target.value)}
                      placeholder="Chef Name"
                      className="px-3 py-2 rounded-lg border border-[#E6D7C7]"
                    />
                    <button type="submit" className="px-4 py-2 rounded-lg bg-[#2A180D] text-[#FFFBF5] font-semibold">
                      Publish Video
                    </button>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {videos.map((v) => (
                      <div key={v.id} className="p-4 rounded-xl bg-white border border-[#E6D7C7] text-xs">
                        <p className="text-[#8C4E1F]">{v.category} · {v.duration}</p>
                        <p className="font-semibold text-[#2A180D] mt-0.5">{v.title}</p>
                        <p className="text-[#7A5C48] mt-1">{v.chef}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'customers' && (
                <div className="overflow-x-auto rounded-xl border border-[#E6D7C7] bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F7EFE5] text-[#4F3727] border-b border-[#E6D7C7]">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Name</th>
                        <th className="px-4 py-3 font-semibold">Email</th>
                        <th className="px-4 py-3 font-semibold">Role</th>
                        <th className="px-4 py-3 font-semibold">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F2E6D8]">
                      {customers.map((c) => (
                        <tr key={c.id}>
                          <td className="px-4 py-3 font-medium text-[#2A180D]">{c.name}</td>
                          <td className="px-4 py-3 text-[#4F3727]">{c.email}</td>
                          <td className="px-4 py-3 text-[#7A5C48]">{c.role}</td>
                          <td className="px-4 py-3 font-mono text-[#7A5C48]">{new Date(c.joinedAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
