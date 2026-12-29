import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, X, Sparkles } from 'lucide-react';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import ShopPage from './ShopPage.jsx';
import { catalogService } from '../../../services/catalogService.js';
import { normalizeProduct } from '../../../utils/normalizeProduct.js';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import {
  EVERYDAY_FAVOURITES,
  MORE_TO_EXPLORE,
  STARTER_PICKS,
  DECORATE_PILLS,
  PRINTING_METHODS,
  AUDIENCE_GROUPS,
} from '../../catalog/data/catalogGuideData.js';

export default function CatalogPage() {
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [selectedPillId, setSelectedPillId] = useState(DECORATE_PILLS[0].id);
  const [selectedGroupId, setSelectedGroupId] = useState('companies');
  const [activeVideoMethod, setActiveVideoMethod] = useState(null);

  useEffect(() => {
    catalogService
      .getAllProducts()
      .then((data) => {
        const items = Array.isArray(data?.items) ? data.items : [];
        setCatalogProducts(items.map(normalizeProduct));
      })
      .catch(() => setCatalogProducts([]));
  }, []);

  const productBySlug = useMemo(() => {
    const map = new Map();
    for (const item of catalogProducts) {
      if (item?.slug) map.set(item.slug, item);
    }
    return map;
  }, [catalogProducts]);

  const activePill = DECORATE_PILLS.find((pill) => pill.id === selectedPillId) || DECORATE_PILLS[0];
  const visibleMethods = useMemo(() => {
    if (!activePill) return PRINTING_METHODS;
    return PRINTING_METHODS.filter((method) => activePill.methods.includes(method.id));
  }, [activePill]);

  const activeAudience =
    AUDIENCE_GROUPS.find((group) => group.id === selectedGroupId) || AUDIENCE_GROUPS[2];

  const scrollToExplore = (e) => {
    const target = document.getElementById('everyday-favourites');
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-white text-black">
      {/* 4.1 CATALOG HERO SECTION (Hero-only entrance animations) */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-16">
          <div className="space-y-5 lg:col-span-7">
            <p className="animate-cd-fade-up text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600">
              CARPE DIEM · CUSTOM PRINTING CATALOG
            </p>
            <h1
              style={{ animationDelay: '100ms' }}
              className="animate-cd-fade-up text-3xl font-bold tracking-tight text-black sm:text-5xl sm:leading-[1.08]"
            >
              Blank Apparel, Print Methods &amp; Team Catalog.
            </h1>
            <p
              style={{ animationDelay: '220ms' }}
              className="animate-cd-fade-up max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base"
            >
              Explore our complete garment catalog, discover how each printing and embroidery method works, and order blanks ready for your original artwork.
            </p>
            <div style={{ animationDelay: '340ms' }} className="animate-cd-fade-up flex flex-wrap gap-3 pt-1">
              <a
                href="#everyday-favourites"
                onClick={scrollToExplore}
                className="group inline-flex items-center gap-2.5 bg-black px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-neutral-800"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="h-4 w-4 text-orange-400 transition-transform duration-200 group-hover:translate-x-1" />
              </a>
              <Link
                to="/contact?subject=Custom%20Quote%20Inquiry"
                className="inline-flex items-center gap-2 border border-black bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-black transition-colors hover:bg-neutral-50"
              >
                <span>Ask for a Quote</span>
              </Link>
            </div>
          </div>

          <div
            style={{ animationDelay: '200ms' }}
            className="animate-cd-scale-in relative overflow-hidden border border-neutral-200 bg-neutral-50 lg:col-span-5"
          >
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ImageWithFallback
                src="/images/product-crew-charcoal.jpg"
                alt="Carpe Diem custom printing catalog blanks"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4.2 EVERYDAY FAVOURITES */}
      <section id="everyday-favourites" className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          <div className="mb-8 border-b border-neutral-200 pb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
              CORE STUDIO APPAREL
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-black">
              Everyday Favourites
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {EVERYDAY_FAVOURITES.map((item) => {
              const live = productBySlug.get(item.slug);
              return (
                <Link
                  key={item.slug}
                  to={`/catalog/${item.slug}`}
                  className="group flex flex-col border border-neutral-200 bg-white transition-colors hover:border-black"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden bg-neutral-100">
                    <ImageWithFallback
                      src={live?.image || item.fallbackImage}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-black group-hover:underline">
                          {item.name}
                        </h3>
                        {live?.price > 0 && (
                          <span className="shrink-0 text-xs font-semibold text-black">
                            {formatCurrency(live.price)}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs text-neutral-700">
                        <span className="font-semibold text-black">Made with:</span> {item.madeWith}
                      </p>
                      <p className="mt-1 text-xs text-neutral-600">
                        <span className="font-semibold text-black">Great for:</span> {item.greatFor}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-black">
                      <span>View Product</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4.3 MORE TO EXPLORE */}
      <section className="border-b border-neutral-200 bg-neutral-50/60">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          <div className="mb-8 border-b border-neutral-200 pb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
              EXTENDED GARMENTS &amp; MERCHANDISE
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-black">
              More to Explore
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MORE_TO_EXPLORE.map((item) => {
              const live = productBySlug.get(item.slug);
              return (
                <Link
                  key={item.slug}
                  to={`/catalog/${item.slug}`}
                  className="group flex flex-col border border-neutral-200 bg-white transition-colors hover:border-black"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden bg-neutral-100">
                    <ImageWithFallback
                      src={live?.image || item.fallbackImage}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-black group-hover:underline">
                          {item.name}
                        </h3>
                        {live?.price > 0 && (
                          <span className="shrink-0 text-xs font-semibold text-black">
                            {formatCurrency(live.price)}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs text-neutral-700">
                        <span className="font-semibold text-black">Made with:</span> {item.madeWith}
                      </p>
                      <p className="mt-1 text-xs text-neutral-600">
                        <span className="font-semibold text-black">Great for:</span> {item.greatFor}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-black">
                      <span>Explore Details</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4.4 NOT SURE WHERE TO START? */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          <div className="mb-8 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
              FIRST ORDER RECOMMENDATIONS
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-black">
              Not Sure Where to Start?
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              These six items are the most popular first orders.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STARTER_PICKS.map((pick, index) => {
              const live = productBySlug.get(pick.slug);
              return (
                <Link
                  key={pick.slug}
                  to={`/catalog/${pick.slug}`}
                  className="group flex items-center gap-4 border border-neutral-200 bg-white p-4 transition-colors hover:border-black"
                >
                  <div className="h-20 w-16 shrink-0 overflow-hidden border border-neutral-200 bg-neutral-100">
                    <ImageWithFallback
                      src={live?.image || pick.fallbackImage}
                      alt={pick.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
                      0{index + 1} · Starter Pick
                    </p>
                    <h3 className="mt-0.5 text-sm font-semibold text-black group-hover:underline">
                      {pick.name}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-600">{pick.method}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-neutral-400 transition-colors group-hover:text-black" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4.5 HOW WE DECORATE */}
      <section className="border-b border-neutral-200 bg-neutral-50/70">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
              How we decorate
            </h2>
            <p className="mt-2 text-sm text-neutral-600 sm:text-base">
              Tap what you are making to find the right method. Tap play to see the machine at work.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="What are you making"
            className="mt-6 flex gap-2.5 overflow-x-auto pb-3"
          >
            {DECORATE_PILLS.map((pill) => {
              const isSelected = pill.id === selectedPillId;
              return (
                <button
                  key={pill.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedPillId(pill.id)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-black bg-black text-white'
                      : 'border-neutral-300 bg-white text-neutral-800 hover:border-black'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <div className="my-6 border-b border-neutral-200" />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleMethods.map((method) => (
              <article
                key={method.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                  <ImageWithFallback
                    src={method.previewImage}
                    alt={`${method.title} demonstration preview`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20" />
                  <button
                    type="button"
                    onClick={() => setActiveVideoMethod(method)}
                    aria-label={`Play ${method.title} machine demonstration`}
                    className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-lg transition-transform hover:scale-105"
                  >
                    <Play className="ml-0.5 h-5 w-5 fill-black" />
                  </button>
                </div>

                <div className="flex flex-1 flex-col space-y-2.5 p-5">
                  <h3 className="text-base font-semibold text-black">{method.title}</h3>
                  <p className="text-xs leading-relaxed text-neutral-700">
                    <span className="font-semibold text-black">Best for:</span> {method.bestFor}
                  </p>
                  <p className="text-xs leading-relaxed text-neutral-700">
                    <span className="font-semibold text-black">Why it is good:</span> {method.whyGood}
                  </p>
                  <p className="text-xs leading-relaxed text-neutral-600">
                    <span className="font-semibold text-black">Keep in mind:</span> {method.keepInMind}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4.6 COMPLETE PRINTING METHODS GUIDE */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          <div className="mb-8 border-b border-neutral-200 pb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
              TECHNICAL SPECIFICATIONS
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-black">
              Complete Printing Methods Guide
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PRINTING_METHODS.map((method) => (
              <div
                key={method.id}
                className="border border-neutral-200 bg-white p-5"
              >
                <h3 className="text-sm font-semibold text-black">{method.title}</h3>
                <div className="mt-3 space-y-2 text-xs leading-relaxed">
                  <p className="text-neutral-700">
                    <span className="block font-semibold text-black">Best for:</span>
                    {method.bestFor}
                  </p>
                  <p className="text-neutral-700">
                    <span className="block font-semibold text-black">Why it is good:</span>
                    {method.whyGood}
                  </p>
                  <p className="text-neutral-600">
                    <span className="block font-semibold text-black">Keep in mind:</span>
                    {method.keepInMind}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4.7 WHO WE MAKE IT FOR */}
      <section className="border-b border-neutral-200 bg-neutral-50/70">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
              CUSTOMERS &amp; TEAMS
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-black">
              Who We Make It For
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Tap a group to see what they usually order.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {AUDIENCE_GROUPS.map((group) => {
              const isSelected = group.id === selectedGroupId;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setSelectedGroupId(group.id)}
                  className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-black bg-black text-white'
                      : 'border-neutral-300 bg-white text-black hover:border-black'
                  }`}
                >
                  {group.label}
                </button>
              );
            })}
          </div>

          <div className="mt-6 border border-neutral-200 bg-white p-6">
            <h3 className="text-lg font-semibold text-black">{activeAudience.label}</h3>
            <p className="mt-1 text-sm text-neutral-600">{activeAudience.summary}</p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-black">
              They often order:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {activeAudience.orders.map((orderItem) => (
                <Link
                  key={orderItem.label}
                  to={`/catalog/${orderItem.slug}`}
                  className="inline-flex items-center gap-1.5 border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-xs font-medium text-black transition-colors hover:border-black hover:bg-white"
                >
                  <span>{orderItem.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4.8 ASK FOR A QUOTE */}
      <section className="border-b border-neutral-200 bg-black text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 py-12 sm:flex-row sm:items-center sm:px-6 lg:px-10">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-400">
              <Sparkles className="h-3.5 w-3.5" />
              TEAM &amp; BULK ORDERS
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight">
              Need Custom Quantities or Multi-Method Pricing?
            </h2>
            <p className="mt-1.5 text-sm text-neutral-300">
              Share your garment mix, print placement, and quantities with our production desk.
            </p>
          </div>
          <Link
            to="/contact?subject=Ask%20for%20a%20Quote"
            className="inline-flex shrink-0 items-center gap-2 bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-black transition-colors hover:bg-neutral-200"
          >
            <span>Ask for a Quote</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ALL CATALOG PRODUCTS (LIVE MONGODB LISTING WITH NEWEST DEFAULT & FEATURED AVAILABLE) */}
      <section id="catalog-products">
        <ShopPage
          productPath="/catalog"
          pageTitle="Catalog Studio Blanks"
          eyebrow="COMPLETE CATALOG · LIVE INVENTORY"
          defaultSort="newest"
        />
      </section>

      {/* MACHINE DEMONSTRATION MODAL */}
      {activeVideoMethod && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeVideoMethod.title} machine demonstration`}
        >
          <div className="w-full max-w-2xl border border-neutral-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
                  STUDIO MACHINE DEMONSTRATION
                </p>
                <h3 className="text-base font-semibold text-black">{activeVideoMethod.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoMethod(null)}
                aria-label="Close demonstration"
                className="border border-neutral-300 p-1.5 text-black hover:border-black"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 overflow-hidden border border-neutral-200 bg-black">
              <video
                src="/catalog-background.mp4"
                controls
                autoPlay
                playsInline
                className="aspect-video w-full object-cover"
              />
            </div>
            <p className="mt-3 text-xs text-neutral-600">
              <span className="font-semibold text-black">Best for:</span> {activeVideoMethod.bestFor}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
