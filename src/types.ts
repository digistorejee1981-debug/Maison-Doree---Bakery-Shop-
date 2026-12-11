export type BakeryCategoryId =
  | 'Birthday Cakes'
  | 'Wedding Cakes'
  | 'Chocolate Cakes'
  | 'Cupcakes'
  | 'Donuts'
  | 'Cookies'
  | 'Fresh Bread'
  | 'Pastries'
  | 'Muffins'
  | 'Chocolates'
  | 'Desserts'
  | 'Custom Cakes';

export type AvailabilityStatus = 'In Stock' | 'Baked Fresh Daily' | 'Limited Batch' | 'Sold Out';

export interface ProductVariant {
  label: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  name: string;
  category: BakeryCategoryId;
  description: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  availability: AvailabilityStatus;
  imageUrl?: string;
  illustrationKey: 'chocolate-cake' | 'wedding-cake' | 'croissant' | 'cupcake' | 'sourdough' | 'donut' | 'cookie' | 'muffin' | 'truffle' | 'dessert';
  featured: boolean;
  variants: ProductVariant[];
  ingredients: string[];
  prepTime: string;
}

export interface CategoryItem {
  id: BakeryCategoryId;
  tagline: string;
  itemCount: number;
  imageUrl?: string;
  illustrationKey: Product['illustrationKey'];
}

export interface BakeryVideo {
  id: string;
  title: string;
  category: string;
  duration: string;
  chef: string;
  description: string;
  thumbnailUrl: string;
  scenes: string[];
  accentHue: string;
}

export interface SpecialOffer {
  id: string;
  title: string;
  badgeText: string;
  description: string;
  code: string;
  discountPercent: number;
  discountType: 'percent' | 'bogo';
  expiresAt: string;
  active: boolean;
}

export interface CustomerReview {
  id: string;
  name: string;
  role: string;
  rating: number;
  comment: string;
  productName: string;
  date: string;
  initials: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  date: string;
  author: string;
  excerpt: string;
  content: string[];
  imageUrl: string;
}

export interface CartItem {
  productId: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  imageUrl?: string;
  illustrationKey: Product['illustrationKey'];
  customNote?: string;
}

export type OrderStatus =
  | 'Order Confirmed'
  | 'Baking in Oven'
  | 'Decorating & Glazing'
  | 'Out for Delivery'
  | 'Delivered';

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  deliveryDate: string;
  deliverySlot: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  couponCode: string | null;
  deliveryFee: number;
  total: number;
  paymentMethod: 'Card' | 'UPI / Wallet' | 'Cash on Delivery';
  paymentLast4?: string;
  shippingAddress: ShippingAddress;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  joinedAt: string;
}

export interface EmailNotification {
  id: string;
  to: string;
  subject: string;
  body: string;
  sentAt: string;
  type: 'order' | 'status' | 'newsletter' | 'welcome';
}
