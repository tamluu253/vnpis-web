'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { findCatalogItemByPath } from '@/data/remarketing-catalog';
import {
  trackProductView,
  trackHighIntentView,
  trackLeadConversion,
} from '@/lib/remarketing';

/**
 * Component tự động gắn thẻ Dynamic Remarketing (Google Ads + GA4 + Meta Pixel)
 * cho toàn bộ vnpis.com:
 * 1. Tự nhận diện sản phẩm/giải pháp theo URL (kể cả bài viết blog liên quan) và bắn `view_item` + `ViewContent`.
 * 2. Bắn `high_intent_product_view` khi khách ở lại >= 25 giây hoặc cuộn >= 50% trang.
 * 3. Tự động bắt mọi lượt click Hotline (`tel:`) và Zalo (`zalo.me`) toàn site để bắn `generate_lead` / `Contact`.
 */
export default function RemarketingTracker() {
  const pathname = usePathname();
  const highIntentFiredRef = useRef<string | null>(null);

  // 1. Track Product View + High-Intent Engagement on every route change
  useEffect(() => {
    if (!pathname) return;

    const item = findCatalogItemByPath(pathname);
    if (!item) return;

    highIntentFiredRef.current = null;

    // Đợi nhẹ 600ms để script gtag/fbq (afterInteractive) kịp khởi tạo ở lần tải đầu
    const viewTimer = window.setTimeout(() => {
      trackProductView(item, pathname);
    }, 600);

    const fireHighIntentOnce = () => {
      if (highIntentFiredRef.current === pathname) return;
      highIntentFiredRef.current = pathname;
      trackHighIntentView(item, pathname);
    };

    // Khách đọc kỹ >= 25 giây
    const dwellTimer = window.setTimeout(fireHighIntentOnce, 25000);

    // Hoặc cuộn >= 50% chiều dài trang
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const scrollRatio = window.scrollY / docHeight;
      if (scrollRatio >= 0.5) {
        fireHighIntentOnce();
        window.removeEventListener('scroll', handleScroll);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.clearTimeout(viewTimer);
      window.clearTimeout(dwellTimer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [pathname]);

  // 2. Global delegated click listener for Hotline (tel:) and Zalo (zalo.me) lead conversions
  useEffect(() => {
    const handleGlobalClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute('href') || '';
      if (!href) return;

      const currentPath = window.location.pathname;
      const currentItem = findCatalogItemByPath(currentPath);

      if (href.startsWith('tel:')) {
        trackLeadConversion({
          method: 'phone_call',
          item: currentItem,
          label: anchor.textContent?.trim() || href,
          pathname: currentPath,
        });
      } else if (href.includes('zalo.me/184205888524536752')) {
        trackLeadConversion({
          method: 'zalo_oa',
          item: currentItem,
          label: anchor.textContent?.trim() || 'Zalo OA VNPIS',
          pathname: currentPath,
        });
      } else if (href.includes('zalo.me/')) {
        trackLeadConversion({
          method: 'zalo_phone',
          item: currentItem,
          label: anchor.textContent?.trim() || 'Zalo Hotline VNPIS',
          pathname: currentPath,
        });
      }
    };

    document.addEventListener('click', handleGlobalClick, { capture: true });
    return () => {
      document.removeEventListener('click', handleGlobalClick, { capture: true });
    };
  }, []);

  return null;
}
