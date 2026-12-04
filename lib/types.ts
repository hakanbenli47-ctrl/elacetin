export type Category = "Kuruyemiş" | "Leblebi" | "Çekirdek" | "Kuru Meyve" | "Karışık";
export type Product = {
  id: string; name: string; slug: string; category: Category; description: string;
  image: string; images: string[]; unit: string; prices: Record<string, number | null>; kgPrice?: number|null; discount5kg?: number;
  stock: number; active: boolean; featured: boolean; badge?: string; cardNote?: string; origin?: string; roasting?: string; storageTip?: string; ingredients: string; allergens: string;
};
export type OrderStatus = "whatsapp_bekleniyor" | "yeni" | "onaylandi" | "hazirlaniyor" | "kargoda" | "tamamlandi" | "iptal";
export type OrderItem = { productId: string; name: string; weight: string; qty: number; unitPrice: number | null; subtotal: number | null; originalUnitPrice?: number|null; discountType?: "package"|"campaign"|null; discountAmount?: number; };
export type Order = {
 id: string; createdAt: string; name: string; phone: string; email: string;
 address: string; note: string; status: OrderStatus; items: OrderItem[];
 total: number | null; subtotal?: number|null; originalSubtotal?: number|null; packageDiscount?: number; campaignDiscount?: number; basketDiscount?: number; discountReason?: string; shippingFee?: number|null; freeShipping?: boolean; couponCode?: string; carrier: string; trackingNo: string; payment: string; source: string; stockReserved?: boolean; legalAcceptedAt?: string; customerSub?: string; customerEmail?: string;
};
