import { MetadataRoute } from 'next';
import { getAllSlugs, getDocumentMetadataBySlug } from '@/lib/mdx';

const DOMAIN = 'https://vnpis.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const articleSlugs = getAllSlugs('articles');
  const pillarSlugs = getAllSlugs('pillars');
  const caseStudySlugs = getAllSlugs('case-studies');

  const blogEntries: MetadataRoute.Sitemap = articleSlugs
    .filter((slug) => {
      const meta = getDocumentMetadataBySlug<any>('articles', slug);
      if (!meta || meta.draft === true || meta.status === 'draft') return false;
      if (meta.is_duplicate_rollup === true) return false;
      if (meta.canonical && meta.canonical !== `${DOMAIN}/blog/${slug}`) return false;
      return true;
    })
    .map((slug: string) => ({
      url: `${DOMAIN}/blog/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  const pillarEntries: MetadataRoute.Sitemap = pillarSlugs
    .filter((slug) => {
      const meta = getDocumentMetadataBySlug<any>('pillars', slug);
      return meta && meta.draft !== true && meta.status !== 'draft';
    })
    .map((slug: string) => ({
      url: `${DOMAIN}/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    }));

  const caseStudyEntries: MetadataRoute.Sitemap = caseStudySlugs.map((slug: string) => ({
    url: `${DOMAIN}/case-studies/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const coreServices = [
    '/solutions/pad-printing',
    '/solutions/screen-printing',
    '/solutions/uv-single-pass-printing',
    '/solutions/variable-data-printing',
    '/solutions/industrial-coding',
    '/services/screen-printing-service',
    '/services/3d-printing-jig',
    '/services/machine-rental',
    '/services/machine-repair',
    '/services/color-management',
    '/products',
    '/products/uv-printers',
    '/products/cij-ink',
    '/products/tij-ink',
    '/products/industrial-ink',
    '/products/special-inks',
    '/products/printheads',
    '/products/printheads/brother-gtx',
    '/products/sk-dtg-solution',
    '/services',
    '/solutions',
    '/in-tampon',
    '/in-lua',
    '/muc-in-cij',
    '/tij',
    '/in-ky-thuat-so',
    '/products/pad-printers',
    '/products/pad-printers/hj',
    '/products/pad-printers/sj',
    '/products/pad-printers/mc',
    '/products/screen-printers',
    '/products/screen-printers/hj',
    '/products/screen-printers/sj',
    '/products/hot-stamping',
    '/products/hot-stamping/sj',
    '/products/consumables',
    '/products/consumables/coc-muc-vong-gat-muc',
    '/products/consumables/muc-in',
    '/products/consumables/dau-in-silicone',
    '/products/consumables/khuon-in',
    '/products/consumables/phu-gia-dung-moi',
    '/products/consumables/linh-kien-phu-tung',
    '/so-tay-in-pad',
    '/industries',
    '/documents',
    '/du-an',
    '/videos',
    '/about',
    '/contact',
    '/faq',
    '/case-studies',
    '/privacy-policy',
    '/terms-of-service',
  ];

  const serviceEntries: MetadataRoute.Sitemap = coreServices.map((path) => ({
    url: `${DOMAIN}${path}`,
    lastModified: new Date(),
    changeFrequency: path === '/solutions/pad-printing' ? 'daily' : 'weekly',
    priority: path === '/solutions/pad-printing' ? 0.95 : 0.9,
  }));

  const allEntries: MetadataRoute.Sitemap = [
    {
      url: `${DOMAIN}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${DOMAIN}/blog`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    ...serviceEntries,
    ...pillarEntries,
    ...caseStudyEntries,
    ...blogEntries,
  ];

  // Deduplicate entries by URL to ensure pristine crawl graph
  const seenUrls = new Set<string>();
  const uniqueEntries: MetadataRoute.Sitemap = [];

  for (const entry of allEntries) {
    if (!seenUrls.has(entry.url)) {
      seenUrls.add(entry.url);
      uniqueEntries.push(entry);
    }
  }

  return uniqueEntries;
}
