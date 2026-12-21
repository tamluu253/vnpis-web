import { NextResponse } from 'next/server';
import { REMARKETING_CATALOG, SITE_URL } from '@/data/remarketing-catalog';

export const dynamic = 'force-static';
export const revalidate = 3600;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Meta Commerce Manager (Facebook / Instagram Dynamic Ads) & Google Merchant Center XML Feed
 * URL: https://vnpis.com/api/feeds/meta-catalog.xml
 *
 * Dùng để dán trực tiếp vào Meta Commerce Manager -> Catalog -> Data Sources -> Data Feed (Scheduled Feed)
 * khớp 100% `g:id` với sự kiện `fbq('track', 'ViewContent', { content_ids: [id] })`.
 */
export async function GET() {
  const itemsXml = REMARKETING_CATALOG.map((item) => {
    const link = `${SITE_URL}${item.path}`;
    const imageLink = item.image.startsWith('http') ? item.image : `${SITE_URL}${item.image}`;

    return `    <item>
      <g:id>${escapeXml(item.id)}</g:id>
      <g:title>${escapeXml(item.title)}</g:title>
      <g:description>${escapeXml(item.description)}</g:description>
      <g:link>${escapeXml(link)}</g:link>
      <g:image_link>${escapeXml(imageLink)}</g:image_link>
      <g:brand>VNPIS</g:brand>
      <g:condition>new</g:condition>
      <g:availability>in stock</g:availability>
      <g:price>${item.numericPrice} VND</g:price>
      <g:product_type>${escapeXml(item.category)}</g:product_type>
      <g:custom_label_0>${escapeXml(item.formattedPrice)}</g:custom_label_0>
    </item>`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>VNPIS Industrial Printing Solutions Catalog</title>
    <link>${SITE_URL}</link>
    <description>Danh mục máy in công nghiệp, mực in CIJ/TIJ, đầu in và dịch vụ gia công VNPIS dùng cho Dynamic Remarketing.</description>
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
