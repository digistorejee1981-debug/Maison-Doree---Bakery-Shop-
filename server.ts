import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_OFFERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_VIDEOS,
} from './src/data/bakeryData.ts';
import type {
  BakeryVideo,
  CustomerReview,
  EmailNotification,
  Order,
  OrderStatus,
  Product,
  SpecialOffer,
  UserAccount,
} from './src/types.ts';

interface StoredUser extends UserAccount {
  passwordHash: string;
  salt: string;
}

interface StoreData {
  products: Product[];
  videos: BakeryVideo[];
  offers: SpecialOffer[];
  reviews: CustomerReview[];
  orders: Order[];
  users: StoredUser[];
  newsletter: string[];
  contacts: Array<{ id: string; name: string; email: string; subject: string; message: string; createdAt: string }>;
  emails: EmailNotification[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function createInitialStore(): StoreData {
  const adminSalt = crypto.randomBytes(16).toString('hex');
  const customerSalt = crypto.randomBytes(16).toString('hex');
  const now = new Date().toISOString();

  const sampleOrder: Order = {
    id: 'MD-2026-4821',
    userId: 'usr-customer-1',
    customerName: 'Clara Beaumont',
    customerEmail: 'clara@maisondoree.com',
    items: [
      {
        productId: 'prod-royal-truffle',
        name: 'Royal Belgian Truffle Gateau',
        variantLabel: '6-inch (Serves 8)',
        unitPrice: 58,
        quantity: 1,
        imageUrl: INITIAL_PRODUCTS[0].imageUrl,
        illustrationKey: 'chocolate-cake',
      },
      {
        productId: 'prod-croissant-coffret',
        name: 'Parisian Laminated Pastry Box',
        variantLabel: 'Box of 6 Pastries',
        unitPrice: 28,
        quantity: 1,
        imageUrl: INITIAL_PRODUCTS[2].imageUrl,
        illustrationKey: 'croissant',
      },
    ],
    subtotal: 86,
    discountAmount: 12.9,
    couponCode: 'WEEKEND15',
    deliveryFee: 0,
    total: 73.1,
    paymentMethod: 'Card',
    paymentLast4: '4242',
    shippingAddress: {
      fullName: 'Clara Beaumont',
      email: 'clara@maisondoree.com',
      phone: '+1 (555) 284-9104',
      street: '418 Rue Saint-Honoré Suite 3B',
      city: 'San Francisco, CA',
      postalCode: '94108',
      deliveryDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      deliverySlot: '09:00 AM – 12:00 PM',
    },
    status: 'Decorating & Glazing',
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    updatedAt: now,
  };

  return {
    products: INITIAL_PRODUCTS,
    videos: INITIAL_VIDEOS,
    offers: INITIAL_OFFERS,
    reviews: INITIAL_REVIEWS,
    orders: [sampleOrder],
    users: [
      {
        id: 'usr-admin-1',
        name: 'Camille Laurent (Head Chef & Admin)',
        email: 'admin@maisondoree.com',
        role: 'admin',
        joinedAt: now,
        salt: adminSalt,
        passwordHash: hashPassword('BakeryAdmin2026!', adminSalt),
      },
      {
        id: 'usr-customer-1',
        name: 'Clara Beaumont',
        email: 'clara@maisondoree.com',
        role: 'customer',
        joinedAt: now,
        salt: customerSalt,
        passwordHash: hashPassword('SweetLove2026!', customerSalt),
      },
    ],
    newsletter: ['clara@maisondoree.com'],
    contacts: [],
    emails: [
      {
        id: 'mail-seed-1',
        to: 'clara@maisondoree.com',
        subject: 'Order #MD-2026-4821 Confirmed — Maison Dorée',
        body: 'Thank you for your order! Chef Camille is currently decorating your Royal Belgian Truffle Gateau.',
        sentAt: new Date(Date.now() - 3600000 * 3).toISOString(),
        type: 'order',
      },
    ],
  };
}

function loadStore(): StoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial = createInitialStore();
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2));
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreData;
    let updated = false;
    parsed.products = parsed.products.map((prod) => {
      if (!prod.imageUrl) {
        const seed = INITIAL_PRODUCTS.find((p) => p.id === prod.id);
        if (seed?.imageUrl) {
          updated = true;
          return { ...prod, imageUrl: seed.imageUrl };
        }
      }
      return prod;
    });
    if (updated) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(parsed, null, 2));
    }
    return parsed;
  } catch {
    return createInitialStore();
  }
}

function saveStore(store: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

const sessions = new Map<string, string>(); // token -> userId

function getAuthUser(req: express.Request, store: StoreData): StoredUser | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  const userId = sessions.get(token);
  if (!userId) return null;
  return store.users.find((u) => u.id === userId) ?? null;
}

function toPublicUser(u: StoredUser): UserAccount {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    joinedAt: u.joinedAt,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  const store = loadStore();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/bootstrap', (req, res) => {
    const authUser = getAuthUser(req, store);
    res.json({
      products: store.products,
      videos: store.videos,
      offers: store.offers,
      reviews: store.reviews,
      user: authUser ? toPublicUser(authUser) : null,
      orders: authUser
        ? authUser.role === 'admin'
          ? store.orders
          : store.orders.filter((o) => o.userId === authUser.id || o.customerEmail.toLowerCase() === authUser.email.toLowerCase())
        : [],
      emails: authUser
        ? authUser.role === 'admin'
          ? store.emails.slice(0, 25)
          : store.emails.filter((e) => e.to.toLowerCase() === authUser.email.toLowerCase()).slice(0, 20)
        : [],
    });
  });

  app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body as { name?: string; email?: string; password?: string };
    if (!name || !email || !password || password.length < 6) {
      res.status(400).json({ error: 'Name, valid email, and password (min 6 chars) are required.' });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (store.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      email: normalizedEmail,
      role: 'customer',
      joinedAt: new Date().toISOString(),
      salt,
      passwordHash: hashPassword(password, salt),
    };
    store.users.push(newUser);

    const welcomeEmail: EmailNotification = {
      id: `mail-${crypto.randomUUID().slice(0, 8)}`,
      to: normalizedEmail,
      subject: 'Welcome to Maison Dorée — Your 15% Welcome Treat',
      body: `Bonjour ${newUser.name}! Welcome to Maison Dorée. Enjoy 15% off your first celebration cake or pastry box with code WEEKEND15.`,
      sentAt: new Date().toISOString(),
      type: 'welcome',
    };
    store.emails.unshift(welcomeEmail);
    saveStore(store);

    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, newUser.id);
    res.status(201).json({ token, user: toPublicUser(newUser), welcomeEmail });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const attemptHash = hashPassword(password, user.salt);
    if (attemptHash !== user.passwordHash) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, user.id);
    res.json({ token, user: toPublicUser(user) });
  });

  app.post('/api/auth/demo', (req, res) => {
    const { role } = req.body as { role?: 'customer' | 'admin' };
    const user = store.users.find((u) => u.role === (role === 'admin' ? 'admin' : 'customer'));
    if (!user) {
      res.status(404).json({ error: 'Demo account unavailable.' });
      return;
    }
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, user.id);
    res.json({ token, user: toPublicUser(user) });
  });

  app.post('/api/orders', (req, res) => {
    const authUser = getAuthUser(req, store);
    const {
      items,
      couponCode,
      paymentMethod,
      paymentLast4,
      shippingAddress,
    } = req.body as Partial<Order>;

    if (!items || !Array.isArray(items) || items.length === 0 || !shippingAddress?.fullName || !shippingAddress?.email) {
      res.status(400).json({ error: 'Order items and complete shipping address are required.' });
      return;
    }

    const subtotal = items.reduce((sum, item) => sum + Number(item.unitPrice) * Number(item.quantity), 0);
    let discountAmount = 0;
    if (couponCode) {
      const offer = store.offers.find(
        (o) => o.active && o.code.toUpperCase() === couponCode.trim().toUpperCase(),
      );
      if (offer) {
        discountAmount = Number(((subtotal * offer.discountPercent) / 100).toFixed(2));
      }
    }
    const deliveryFee = subtotal - discountAmount >= 65 ? 0 : 8;
    const total = Number(Math.max(0, subtotal - discountAmount + deliveryFee).toFixed(2));
    const orderId = `MD-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const now = new Date().toISOString();

    const newOrder: Order = {
      id: orderId,
      userId: authUser?.id ?? 'guest',
      customerName: shippingAddress.fullName,
      customerEmail: shippingAddress.email,
      items,
      subtotal: Number(subtotal.toFixed(2)),
      discountAmount,
      couponCode: couponCode || null,
      deliveryFee,
      total,
      paymentMethod: paymentMethod ?? 'Card',
      paymentLast4,
      shippingAddress,
      status: 'Order Confirmed',
      createdAt: now,
      updatedAt: now,
    };

    store.orders.unshift(newOrder);

    const emailNote: EmailNotification = {
      id: `mail-${crypto.randomUUID().slice(0, 8)}`,
      to: shippingAddress.email,
      subject: `Order #${orderId} Confirmed — Maison Dorée`,
      body: `Thank you ${shippingAddress.fullName}! Your artisanal order totaling $${total.toFixed(2)} is confirmed for ${shippingAddress.deliveryDate} (${shippingAddress.deliverySlot}). Track anytime with ID ${orderId}.`,
      sentAt: now,
      type: 'order',
    };
    store.emails.unshift(emailNote);
    saveStore(store);

    res.status(201).json({ order: newOrder, emailNotification: emailNote });
  });

  app.get('/api/orders/track/:orderId', (req, res) => {
    const orderId = req.params.orderId.trim().toUpperCase();
    const order = store.orders.find((o) => o.id.toUpperCase() === orderId);
    if (!order) {
      res.status(404).json({ error: 'No order found with that tracking ID.' });
      return;
    }
    res.json({
      id: order.id,
      status: order.status,
      customerName: order.customerName,
      deliveryDate: order.shippingAddress.deliveryDate,
      deliverySlot: order.shippingAddress.deliverySlot,
      total: order.total,
      itemCount: order.items.reduce((acc, i) => acc + i.quantity, 0),
      updatedAt: order.updatedAt,
    });
  });

  app.post('/api/reviews', (req, res) => {
    const { name, role, rating, comment, productName } = req.body as Partial<CustomerReview>;
    if (!name || !comment || !rating) {
      res.status(400).json({ error: 'Name, rating, and review message are required.' });
      return;
    }
    const initials = name
      .trim()
      .split(/\s+/)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .slice(0, 2)
      .join('');

    const review: CustomerReview = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      role: role?.trim() || 'Verified Bakery Guest',
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment: comment.trim(),
      productName: productName?.trim() || 'Maison Dorée Selection',
      date: 'December 2026',
      initials: initials || 'MD',
    };
    store.reviews.unshift(review);
    saveStore(store);
    res.status(201).json({ review });
  });

  app.post('/api/newsletter', (req, res) => {
    const { email } = req.body as { email?: string };
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const clean = email.trim().toLowerCase();
    if (!store.newsletter.includes(clean)) {
      store.newsletter.push(clean);
    }
    const emailNote: EmailNotification = {
      id: `mail-${crypto.randomUUID().slice(0, 8)}`,
      to: clean,
      subject: 'Welcome to the Maison Dorée Tasting List',
      body: 'Merci! You are subscribed to seasonal cake unveilings, pastry masterclasses, and private weekend offers.',
      sentAt: new Date().toISOString(),
      type: 'newsletter',
    };
    store.emails.unshift(emailNote);
    saveStore(store);
    res.status(201).json({ ok: true, emailNotification: emailNote });
  });

  app.post('/api/contact', (req, res) => {
    const { name, email, subject, message } = req.body as {
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
    };
    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }
    store.contacts.unshift({
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      email: email.trim(),
      subject: subject?.trim() || 'General Bakery Inquiry',
      message: message.trim(),
      createdAt: new Date().toISOString(),
    });
    saveStore(store);
    res.status(201).json({ ok: true });
  });

  // Admin Protected Routes
  const requireAdmin: express.RequestHandler = (req, res, next) => {
    const user = getAuthUser(req, store);
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    next();
  };

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({
      orders: store.orders,
      customers: store.users.map(toPublicUser),
      emails: store.emails.slice(0, 30),
      contacts: store.contacts,
      newsletterCount: store.newsletter.length,
    });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const payload = req.body as Partial<Product>;
    if (!payload.name || !payload.category || payload.price === undefined) {
      res.status(400).json({ error: 'Product name, category, and price are required.' });
      return;
    }
    const created: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      name: payload.name.trim(),
      category: payload.category,
      description: payload.description?.trim() || 'Handcrafted daily in our patisserie atelier.',
      price: Number(payload.price),
      originalPrice: Number(payload.originalPrice ?? Number(payload.price) * 1.15),
      rating: 5.0,
      reviewCount: 1,
      availability: payload.availability ?? 'In Stock',
      imageUrl: payload.imageUrl || INITIAL_PRODUCTS[0].imageUrl,
      illustrationKey: payload.illustrationKey ?? 'chocolate-cake',
      featured: Boolean(payload.featured),
      variants: payload.variants?.length
        ? payload.variants
        : [{ label: 'Standard Box', priceDelta: 0 }],
      ingredients: payload.ingredients?.length
        ? payload.ingredients
        : ['Normandy Butter', 'Organic Flour', 'Madagascar Vanilla'],
      prepTime: payload.prepTime || 'Baked fresh daily',
    };
    store.products.unshift(created);
    saveStore(store);
    res.status(201).json({ product: created });
  });

  app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    store.products[idx] = { ...store.products[idx], ...req.body, id: store.products[idx].id };
    saveStore(store);
    res.json({ product: store.products[idx] });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    store.products = store.products.filter((p) => p.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const { status } = req.body as { status?: OrderStatus };
    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order || !status) {
      res.status(404).json({ error: 'Order or valid status missing.' });
      return;
    }
    order.status = status;
    order.updatedAt = new Date().toISOString();

    const emailNote: EmailNotification = {
      id: `mail-${crypto.randomUUID().slice(0, 8)}`,
      to: order.customerEmail,
      subject: `Order #${order.id} Update: ${status}`,
      body: `Bonjour ${order.customerName}, your Maison Dorée order #${order.id} is now "${status}".`,
      sentAt: order.updatedAt,
      type: 'status',
    };
    store.emails.unshift(emailNote);
    saveStore(store);
    res.json({ order, emailNotification: emailNote });
  });

  app.post('/api/admin/offers', requireAdmin, (req, res) => {
    const payload = req.body as Partial<SpecialOffer>;
    if (!payload.title || !payload.code || payload.discountPercent === undefined) {
      res.status(400).json({ error: 'Title, code, and discount percent are required.' });
      return;
    }
    const created: SpecialOffer = {
      id: `off-${crypto.randomUUID().slice(0, 8)}`,
      title: payload.title.trim(),
      badgeText: payload.badgeText?.trim() || `${payload.discountPercent}% OFF`,
      description: payload.description?.trim() || 'Limited-time bakery atelier offer.',
      code: payload.code.trim().toUpperCase(),
      discountPercent: Number(payload.discountPercent),
      discountType: payload.discountType ?? 'percent',
      expiresAt: payload.expiresAt || new Date(Date.now() + 1000 * 60 * 60 * 72).toISOString(),
      active: payload.active ?? true,
    };
    store.offers.unshift(created);
    saveStore(store);
    res.status(201).json({ offer: created });
  });

  app.patch('/api/admin/offers/:id', requireAdmin, (req, res) => {
    const idx = store.offers.findIndex((o) => o.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Offer not found.' });
      return;
    }
    store.offers[idx] = { ...store.offers[idx], ...req.body, id: store.offers[idx].id };
    saveStore(store);
    res.json({ offer: store.offers[idx] });
  });

  app.post('/api/admin/videos', requireAdmin, (req, res) => {
    const payload = req.body as Partial<BakeryVideo>;
    if (!payload.title || !payload.category) {
      res.status(400).json({ error: 'Video title and category are required.' });
      return;
    }
    const created: BakeryVideo = {
      id: `vid-${crypto.randomUUID().slice(0, 8)}`,
      title: payload.title.trim(),
      category: payload.category.trim(),
      duration: payload.duration?.trim() || '01:45',
      chef: payload.chef?.trim() || 'Chef Camille Laurent',
      description: payload.description?.trim() || 'Inside the Maison Dorée pastry studio.',
      thumbnailUrl: payload.thumbnailUrl || INITIAL_PRODUCTS[0].imageUrl || '',
      scenes: [payload.thumbnailUrl || INITIAL_PRODUCTS[0].imageUrl || '', INITIAL_PRODUCTS[1].imageUrl || ''],
      accentHue: '#D49B2A',
    };
    store.videos.unshift(created);
    saveStore(store);
    res.status(201).json({ video: created });
  });

  // Vite middleware in dev, static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Maison Dorée server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
