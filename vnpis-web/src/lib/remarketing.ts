import { RemarketingProduct } from '@/data/remarketing-catalog';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || '';
export const GOOGLE_ADS_LEAD_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL || '';

const STORAGE_KEY = 'vnpis_viewed_products';

export interface ViewedProductRecord {
  id: string;
  title: string;
  category: string;
  path: string;
  image: string;
  viewedAt: number;
}

/**
 * Lưu lịch sử sản phẩm khách vừa xem vào localStorage (phục vụ gắn ngữ cảnh lead & on-site remarketing).
 */
export function saveViewedProduct(item: RemarketingProduct): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const existing: ViewedProductRecord[] = raw ? JSON.parse(raw) : [];
    const filtered = existing.filter((p) => p.id !== item.id);
    const updated: ViewedProductRecord[] = [
      {
        id: item.id,
        title: item.title,
        category: item.category,
        path: item.path,
        image: item.image,
        viewedAt: Date.now(),
      },
      ...filtered,
    ].slice(0, 10);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function getRecentlyViewedProducts(): ViewedProductRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Bắn sự kiện Dynamic Remarketing chuẩn cho Google Ads + GA4 + Meta Pixel
 * khi khách hàng xem trang sản phẩm / giải pháp / bài viết liên quan.
 */
export function trackProductView(item: RemarketingProduct, pathname: string): void {
  if (typeof window === 'undefined') return;

  saveViewedProduct(item);

  // 1. Google Analytics 4 & Google Ads Dynamic Remarketing (Custom + Retail compatible)
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'view_item', {
      currency: 'VND',
      value: item.numericPrice,
      // Tham số chuẩn Google Ads Dynamic Remarketing (Custom Business Data Feed)
      dynx_itemid: item.id,
      dynx_pagetype: 'offerdetail',
      dynx_totalvalue: item.numericPrice,
      // Tham số chuẩn Google Ads Retail Remarketing (tương thích Merchant Center)
      ecomm_prodid: item.id,
      ecomm_pagetype: 'product',
      ecomm_totalvalue: item.numericPrice,
      page_path: pathname,
      items: [
        {
          id: item.id,
          item_id: item.id,
          item_name: item.title,
          item_category: item.category,
          price: item.numericPrice,
          quantity: 1,
          google_business_vertical: 'custom',
        },
      ],
    });
  }

  // 2. Meta (Facebook / Instagram) Dynamic Remarketing Pixel
  if (typeof window.fbq === 'function') {
    window.fbq('track', 'ViewContent', {
      content_ids: [item.id],
      content_type: 'product',
      content_name: item.title,
      content_category: item.category,
      value: item.numericPrice,
      currency: 'VND',
    });
  }
}

/**
 * Bắn sự kiện "Khách xem kỹ sản phẩm" (>= 25s hoặc kéo >= 50% trang).
 * Giúp tạo tệp đối tượng Remarketing chất lượng cao (loại bỏ khách bấm nhầm thoát ngay).
 */
export function trackHighIntentView(item: RemarketingProduct, pathname: string): void {
  if (typeof window === 'undefined') return;

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'high_intent_product_view', {
      currency: 'VND',
      value: item.numericPrice,
      item_id: item.id,
      item_name: item.title,
      item_category: item.category,
      page_path: pathname,
      dynx_itemid: item.id,
      ecomm_prodid: item.id,
    });
  }

  if (typeof window.fbq === 'function') {
    window.fbq('trackCustom', 'HighIntentProductView', {
      content_ids: [item.id],
      content_type: 'product',
      content_name: item.title,
      content_category: item.category,
      value: item.numericPrice,
      currency: 'VND',
    });
  }
}

export type LeadMethod =
  | 'zalo_oa'
  | 'zalo_phone'
  | 'phone_call'
  | 'fast_quote_form'
  | 'contact_form';

/**
 * Theo dõi chuyển đổi (Lead/Contact) gắn đúng ID sản phẩm khách đang xem.
 * Giúp Google Ads / Meta tối ưu AI tìm khách B2B tương tự & loại trừ khách đã liên hệ.
 */
export function trackLeadConversion(params: {
  method: LeadMethod;
  item?: RemarketingProduct | null;
  label?: string;
  pathname?: string;
}): void {
  if (typeof window === 'undefined') return;

  const { method, item, label, pathname } = params;
  const recent = !item ? getRecentlyViewedProducts()[0] : null;
  const itemId = item?.id || recent?.id || 'vnpis-general-inquiry';
  const itemName = item?.title || recent?.title || label || 'Tư vấn giải pháp VNPIS';
  const itemCategory = item?.category || recent?.category || 'B2B Inquiry';
  const value = item?.numericPrice || 5000000;

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'generate_lead', {
      currency: 'VND',
      value,
      method,
      item_id: itemId,
      item_name: itemName,
      item_category: itemCategory,
      page_path: pathname || window.location.pathname,
      dynx_itemid: itemId,
      dynx_pagetype: 'conversion',
      ecomm_prodid: itemId,
      ecomm_pagetype: 'purchase',
    });

    // Bắn Google Ads Conversion nếu đã khai báo NEXT_PUBLIC_GOOGLE_ADS_ID & LEAD_LABEL
    if (GOOGLE_ADS_ID && GOOGLE_ADS_LEAD_LABEL) {
      window.gtag('event', 'conversion', {
        send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_LEAD_LABEL}`,
        value,
        currency: 'VND',
      });
    }
  }

  if (typeof window.fbq === 'function') {
    const fbEvent = method === 'fast_quote_form' || method === 'contact_form' ? 'Lead' : 'Contact';
    window.fbq('track', fbEvent, {
      content_ids: [itemId],
      content_type: 'product',
      content_name: itemName,
      content_category: itemCategory,
      value,
      currency: 'VND',
      lead_method: method,
    });
  }
}
