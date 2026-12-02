export type CollectionKey =
  | 'SR FIORA'
  | 'SR AVELLE'
  | 'SR ZIVELLE'
  | 'MOTHER & DAUGHTER';

export interface Product {
  id: string;
  collection: CollectionKey;
  name: string;
  description: string;
  price: number;
  images: string[];
  sizes: string[];
  colors: string[];
  tags: string[];
  is_customizable: boolean;
  is_active: boolean;
  sort_order: number;
}

export interface Customization {
  id: string;
  user_id: string;
  title: string;
  product_id: string | null;
  material_id: string | null;
  neck_design_id: string | null;
  sleeve_design_id: string | null;
  back_design_id: string | null;
  bottom_design_id: string | null;
  hand_length_id: string | null;
  other_detail_ids: string[];
  size: string | null;
  notes: string | null;
  collection: CollectionKey | null;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  size: string | null;
  customization_id: string | null;
  product?: Product;
  customization?: Customization;
}

export interface WishlistItem {
  id: string;
  product_id: string;
  product?: Product;
}

export interface Order {
  id: string;
  order_number: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  total: number;
  shipping_address: ShippingAddress;
  payment_method: string;
  created_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_collection: string;
  unit_price: number;
  quantity: number;
  size: string | null;
  customization_id: string | null;
  customization_summary?: string | null;
  customization?: Customization | null;
}

export interface ShippingAddress {
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
}

export const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

export const COLLECTIONS: {
  key: CollectionKey;
  label: string;
  tagline: string;
  blurb: string;
  accent: string;
}[] = [
  {
    key: 'SR FIORA',
    label: 'SR FIORA',
    tagline: 'Frocks',
    blurb: 'Flowing silhouettes, delicate finishes, made for twirl-worthy moments.',
    accent: '#9c3b42',
  },
  {
    key: 'SR AVELLE',
    label: 'SR AVELLE',
    tagline: 'Co-ord Sets',
    blurb: 'Perfectly matched two-piece sets — ₹1,299 with full customization included.',
    accent: '#6f8570',
  },
  {
    key: 'SR ZIVELLE',
    label: 'SR ZIVELLE',
    tagline: 'Short Kurtis',
    blurb: 'Crisp, contemporary kurtis that move effortlessly from day to evening.',
    accent: '#a56e2f',
  },
  {
    key: 'MOTHER & DAUGHTER',
    label: 'Mother & Daughter',
    tagline: 'Twinning Sets',
    blurb: 'Coordinated looks for shared celebrations, styled apart from every other collection.',
    accent: '#593a20',
  },
];

export function formatINR(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN');
}
