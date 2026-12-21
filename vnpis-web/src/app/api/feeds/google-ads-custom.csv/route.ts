import { NextResponse } from 'next/server';
import { REMARKETING_CATALOG, SITE_URL } from '@/data/remarketing-catalog';

export const dynamic = 'force-static';
export const revalidate = 3600;

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Google Ads Business Data - Custom Dynamic Remarketing Feed (CSV)
 * URL: https://vnpis.com/api/feeds/google-ads-custom.csv
 *
 * Dùng để dán trực tiếp vào Google Ads -> Tools -> Business Data -> Data Feeds -> Dynamic Ad Feed -> Custom
 * (Hỗ trợ Scheduled Fetch tự động cập nhật mỗi 24h, không yêu cầu giỏ hàng online như Merchant Center).
 */
export async function GET() {
  const headers = [
    'ID',
    'Item title',
    'Final URL',
    'Image URL',
    'Item subtitle',
    'Item description',
    'Item category',
    'Price',
    'Formatted price',
    'Contextual keywords',
  ];

  const rows = REMARKETING_CATALOG.map((item) => {
    const finalUrl = `${SITE_URL}${item.path}`;
    const imageUrl = item.image.startsWith('http') ? item.image : `${SITE_URL}${item.image}`;

    return [
      item.id,
      item.title,
      finalUrl,
      imageUrl,
      item.subtitle,
      item.description,
      item.category,
      `${item.numericPrice} VND`,
      item.formattedPrice,
      item.keywords,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // UTF-8 BOM giúp Excel / Google Ads đọc chuẩn tiếng Việt có dấu
  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'inline; filename="vnpis-google-ads-dynamic-remarketing.csv"',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
