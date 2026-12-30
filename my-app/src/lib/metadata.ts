import type { Metadata } from 'next';
import { SITE_NAME } from '@/lib/site';

const SHARE_IMAGE = {
  url: '/opengraph-image.png',
  width: 1200,
  height: 630,
  alt: 'Shops at Landmark District, a lamp-post emblem beside the Landmark District wordmark',
};

// A page that sets its own Open Graph block drops the site-wide one, share image included, so each page builds a full set.
export function pageMetadata({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', url: path, siteName: SITE_NAME, locale: 'en_US', title, description, images: [SHARE_IMAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [SHARE_IMAGE] },
  };
}
