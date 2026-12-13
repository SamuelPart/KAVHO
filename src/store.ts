import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Product, ProductVariant } from '../data/products';

export type Currency = 'PEN' | 'USD';
export type ThemeName = 'clean' | 'cyber' | 'industrial';

export interface CartLine {
  productId: string;
  quantity: number;
  variantSku: string;
  variantLabel: string;
  unitPrice: number;
}

export interface CheckoutDraft {
  fullName?: string;
  email?: string;
  phone?: string;
  documentType?: 'DNI' | 'RUC';
  documentNumber?: string;
  department?: string;
  province?: string;
  address?: string;
  delivery?: string;
  payment?: string;
}

export interface OrderRecord {
  code: string;
  date: string;
  total: number;
  subtotal?: number;
  discount?: number;
  shippingFee?: number;
  status: string;
  items: CartLine[];
  customer: CheckoutDraft;
  paymentMethod: string;
}

interface StoreState {
  cart: CartLine[];
  wishlist: string[];
  compare: string[];
  currency: Currency;
  theme: ThemeName;
  coupon: string;
  checkoutDraft: CheckoutDraft;
  orders: OrderRecord[];
  lastOrder: OrderRecord | null;
  addToCart: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  updateQuantity: (productId: string, variantSku: string, quantity: number) => void;
  removeFromCart: (productId: string, variantSku: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  setCurrency: (currency: Currency) => void;
  setTheme: (theme: ThemeName) => void;
  setCoupon: (coupon: string) => void;
  updateCheckoutDraft: (values: Partial<CheckoutDraft>) => void;
  completeOrder: (record: OrderRecord) => void;
}

const labelForVariant = (variant?: ProductVariant) => {
  if (!variant) return 'Estándar';
  return [variant.color, variant.storage, variant.ram].filter(Boolean).join(' · ');
};

export const useStore = create<StoreState>()(persist((set) => ({
  cart: [],
  wishlist: [],
  compare: [],
  currency: 'PEN',
  theme: 'clean',
  coupon: '',
  checkoutDraft: {},
  orders: [],
  lastOrder: null,
  addToCart: (product, variant, quantity = 1) => set((state) => {
    const variantSku = variant?.sku ?? product.sku;
    const existing = state.cart.find((line) => line.productId === product.id && line.variantSku === variantSku);
    if (existing) {
      return { cart: state.cart.map((line) => line === existing ? { ...line, quantity: line.quantity + quantity } : line) };
    }
    return { cart: [...state.cart, { productId: product.id, quantity, variantSku, variantLabel: labelForVariant(variant), unitPrice: product.price + (variant?.priceDelta ?? 0) }] };
  }),
  updateQuantity: (productId, variantSku, quantity) => set((state) => ({
    cart: quantity <= 0 ? state.cart.filter((line) => !(line.productId === productId && line.variantSku === variantSku)) : state.cart.map((line) => line.productId === productId && line.variantSku === variantSku ? { ...line, quantity } : line)
  })),
  removeFromCart: (productId, variantSku) => set((state) => ({ cart: state.cart.filter((line) => !(line.productId === productId && line.variantSku === variantSku)) })),
  clearCart: () => set({ cart: [], coupon: '' }),
  toggleWishlist: (productId) => set((state) => ({ wishlist: state.wishlist.includes(productId) ? state.wishlist.filter((id) => id !== productId) : [...state.wishlist, productId] })),
  toggleCompare: (productId) => set((state) => {
    if (state.compare.includes(productId)) return { compare: state.compare.filter((id) => id !== productId) };
    if (state.compare.length >= 3) return state;
    return { compare: [...state.compare, productId] };
  }),
  clearCompare: () => set({ compare: [] }),
  setCurrency: (currency) => set({ currency }),
  setTheme: (theme) => set({ theme }),
  setCoupon: (coupon) => set({ coupon }),
  updateCheckoutDraft: (values) => set((state) => ({ checkoutDraft: { ...state.checkoutDraft, ...values } })),
  completeOrder: (record) => set((state) => ({ lastOrder: record, orders: [record, ...state.orders], cart: [], coupon: '', checkoutDraft: {} }))
}), {
  name: 'kavho-store-v1',
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({
    cart: state.cart,
    wishlist: state.wishlist,
    compare: state.compare,
    currency: state.currency,
    theme: state.theme,
    coupon: state.coupon,
    checkoutDraft: state.checkoutDraft,
    orders: state.orders,
    lastOrder: state.lastOrder
  }) as StoreState
}));

export const CONVERSION_RATE = 3.72;
export const formatPrice = (amount: number, currency: Currency) => currency === 'PEN'
  ? new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', maximumFractionDigits: 0 }).format(amount)
  : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount / CONVERSION_RATE);
