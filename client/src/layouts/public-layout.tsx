import { Bookmark, PenLine } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';

import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { appEnv } from '@/lib/env';

export function PublicLayout() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#FEF9F0] text-foreground dark:bg-[#121110]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1680px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <Outlet />
      </main>

      <footer className="w-full bg-[#F8F3EA] shadow-[0px_-1px_6px_rgba(44,38,30,0.02)] dark:border-t dark:border-white/[0.06] dark:bg-[#161513] dark:shadow-none">
        <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-10 px-4 py-10 sm:px-6 lg:px-10">
          <div className="grid w-full grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
            <div className="max-w-[512px] md:col-span-2 lg:col-span-1">
              <Link to="/" className="inline-flex items-center gap-[6px]">
                <Bookmark
                  className="h-[15px] w-[12px] text-[#07241A] dark:text-[#F3EFEA]"
                  strokeWidth={2}
                />
                <span
                  className="font-display text-[21px] font-semibold leading-7 text-[#07241A] dark:text-[#F3EFEA]"
                  style={{ fontVariationSettings: "'opsz' 21" }}
                >
                  {appEnv.appName}
                </span>
              </Link>

              <blockquote className="mt-3 max-w-[448px] font-display text-[21px] font-semibold italic leading-7 text-[#1D1C16] dark:text-[#F3EFEA]">
                &ldquo;To preserve the distilled thought of our era with
                typographic grace, intellectual rigor, and archival
                permanence.&rdquo;
              </blockquote>

              <p className="mt-3 font-sans text-[13px] font-normal leading-5 text-[#424844] dark:text-[#B4B0A7]">
                A digital press dedicated to slow publishing, deep research, and
                long-form scholarship. Built for readers, authors, and thinkers
                who value enduring stillness over fleeting distraction.
              </p>
            </div>

            <div>
              <h4 className="mb-2 font-mono text-[11px] font-medium uppercase leading-4 tracking-[0.55px] text-[#727974] dark:text-[#B4B0A7]">
                COLOPHON &amp; STANDARDS
              </h4>
              <ul className="flex flex-col gap-1 font-sans text-[13px] font-normal leading-5 text-[#424844] dark:text-[#B4B0A7]">
                <li>Set in Newsreader &amp; Plus Jakarta Sans</li>
                <li>Archival Paper Tone: Linen #FEF9F0</li>
                <li>Editorial Inks: Deep Forest &amp; Warm Umber</li>
                <li>Open Scholarly Index</li>
              </ul>
            </div>

            <div>
              <h4 className="mb-2 font-mono text-[11px] font-medium uppercase leading-4 tracking-[0.55px] text-[#727974] dark:text-[#B4B0A7]">
                NAVIGATION
              </h4>
              <nav
                aria-label="Footer navigation"
                className="flex flex-col gap-1 font-sans text-[13px] font-normal leading-5 text-[#424844] dark:text-[#B4B0A7]"
              >
                <Link
                  to="/posts"
                  className="w-fit transition-colors hover:text-[#07241A] dark:hover:text-[#F3EFEA]"
                >
                  Archived Articles
                </Link>
                <Link
                  to="/search"
                  className="w-fit transition-colors hover:text-[#07241A] dark:hover:text-[#F3EFEA]"
                >
                  Curated Shelves
                </Link>
                <Link
                  to="/profile"
                  className="w-fit transition-colors hover:text-[#07241A] dark:hover:text-[#F3EFEA]"
                >
                  Fellows &amp; Writers
                </Link>
                <Link
                  to="/dashboard"
                  className="w-fit transition-colors hover:text-[#07241A] dark:hover:text-[#F3EFEA]"
                >
                  Author Studio
                </Link>
                <Link
                  to="/about"
                  className="w-fit transition-colors hover:text-[#07241A] dark:hover:text-[#F3EFEA]"
                >
                  About Us
                </Link>
                <Link
                  to="/contact"
                  className="w-fit transition-colors hover:text-[#07241A] dark:hover:text-[#F3EFEA]"
                >
                  Contact Us
                </Link>
              </nav>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center justify-between gap-4 pt-6 font-mono text-[11px] font-medium leading-4 tracking-[0.55px] text-[#424844] dark:text-[#B4B0A7]">
            <p>
              &copy; {new Date().getFullYear()} {appEnv.appName} Press. All
              rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <span>Folio Vol. IV</span>
              <span>ISSN 2849-0192</span>
              <span>Archival Stored</span>
            </div>
          </div>
        </div>
      </footer>

      {isAuthenticated ? (
        <Button
          asChild
          size="lg"
          className="fixed bottom-5 right-5 z-50 h-14 gap-2 rounded-[8px] px-5 shadow-modal transition-shadow duration-200 hover:shadow-lift sm:bottom-6 sm:right-6"
        >
          <Link to="/dashboard/posts/new" aria-label="Write">
            <PenLine className="h-5 w-5" />
            <span className="pr-0.5">Write</span>
          </Link>
        </Button>
      ) : null}
    </div>
  );
}
