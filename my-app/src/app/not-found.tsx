import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Navigation from '@/components/layout/Navigation';
import Footer from '@/components/layout/Footer';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: `Page not found | ${SITE_NAME}`,
  description: `This page is not on landmarkdistrict.com. Head back to ${SITE_NAME} to browse the marketplace or get in touch.`,
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <Navigation />
      <main id="main" tabIndex={-1}>
        <section className="legal-hero" data-theme="dark">
          <div className="legal-inner">
            <p className="legal-eyebrow">Error 404</p>
            <h1 className="legal-title">Page not found</h1>
            <p className="legal-lede">
              The page you were looking for has moved or no longer exists. The marketplace, directions and leasing
              details are all on the home page.
            </p>
            <div className="tenant-actions">
              <Link className="btn btn-primary" href="/">
                Back to the home page <ArrowRight aria-hidden="true" size={18} strokeWidth={1.75} />
              </Link>
              <Link className="btn btn-ghost" href="/#marketplace">Browse the marketplace</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
