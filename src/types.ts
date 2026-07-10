export interface Product {
  id: string;
  nameAr: string;
  nameEn: string;
  category: string;
  barcode: string;
  price: number; // Sale price
  costPrice: number; // Purchase/Buy price
  stock: number;
  minStockAlert: number;
  rating: number;
  image: string;
  unit: string; // e.g., "علبة", "كجم", "كيس"
  isBestSeller?: boolean;
  isFrozen?: boolean;
  brandAr?: string;
  weight?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface TransactionItem {
  productId: string;
  nameAr: string;
  quantity: number;
  salePrice: number;
  costPrice: number;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  type: 'regular' | 'quick'; // Quick sale (without invoice) vs Regular
  items: TransactionItem[];
  subtotal: number;
  vat: number; // 14% VAT (if active)
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'deferred'; // Regular cash, card, or deferred credit (deferred)
  customerName?: string;
  customerId?: string; // Associated customer ID
  paidAmount?: number; // Cash or Card amount paid
  deferredAmount?: number; // Outstanding amount deferred
  timestamp: string;
}

export interface PurchaseItem {
  productId: string;
  nameAr: string;
  quantity: number;
  buyPrice: number;
}

export interface PurchaseOrder {
  id: string;
  invoiceNumber: string;
  supplierName: string;
  supplierId?: string; // Associated supplier ID
  items: PurchaseItem[];
  total: number;
  paymentMethod?: 'cash' | 'card' | 'deferred'; // Payment method for purchases too!
  paidAmount?: number; // Amount paid immediately
  deferredAmount?: number; // Amount deferred/credit
  timestamp: string;
}

export interface Supplier {
  id: string;
  nameAr: string;
  contact: string;
  company: string;
  dueAmount?: number; // Outstanding dues we owe them / الآجل المستحق للمورد
}

export interface Customer {
  id: string;
  nameAr: string;
  phone: string;
  address?: string;
  dueAmount: number; // Outstanding dues they owe us / الآجل المستحق على العميل
  createdAt?: string;
}

export interface OfferItem {
  id: string;
  titleAr: string;
  titleEn: string;
  discountPercent: number;
  isActive: boolean;
  bannerImage?: string;
  validUntil?: string;
  type?: 'percentage' | 'fixed' | 'bogo'; // Buy one get one, etc.
}

export interface StoreSettings {
  storeNameAr: string;
  storeNameEn: string;
  locationAr: string;
  logoUrl?: string;
  phone?: string;
  vatRate: number; // e.g. 14 for 14%
  currency: string; // e.g. "EGP" or "جنيه"
  offers: OfferItem[];
}

