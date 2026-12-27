"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, HandCoins, MapPin, ShieldCheck, TrendingUp } from "lucide-react";
import { PublicNav, PublicFooter, Metric, EditorialState, Words } from "@/components/Heritage";
import { HeritageMarquee } from "@/components/HeritageMarquee";
import { ClusterPreview } from "@/components/ClusterPreview";
import { ARTISAN_TOTAL_RATE } from "@/lib/escrow";
import type { Showcase } from "@/lib/showcase";

export default function LandingPage() {
  const [preview, setPreview] = useState<Showcase | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const request = new AbortController();
    fetch("/api/items/showcase", { signal: request.signal })
      .then((res) => {
        if (!res.ok) throw Error("Unavailable");
        return res.json();
      })
      .then((data) => {
        if (!request.signal.aborted) setPreview(data);
      })
      .catch(() => {
        if (!request.signal.aborted) setFailed(true);
      });
    return () => request.abort();
  }, [attempt]);
  const share = (ARTISAN_TOTAL_RATE * 100).toFixed(2) + "%";
  const unavailable = failed ? (
    <EditorialState>
      We couldn’t reach the craft registry.
      <button
        className="kg-press-cta"
        onClick={() => {
          setFailed(false);
          retry(attempt + 1);
        }}
      >
        Retry
      </button>
    </EditorialState>
  ) : (
    <EditorialState>Loading the craft registry…</EditorialState>
  );
  return (
    <div className="kg-public min-h-screen font-sans">
      <PublicNav />
      <main className="flex-1">
        {/* ---------------------------------------------------------- Hero */}
        <section className="kg-hero kg-edge-fade relative isolate overflow-hidden">
          <Image
            src="/hero-mural.jpg"
            alt="A hand-painted Pattachitra scroll from Odisha"
            fill
            loading="eager"
            sizes="100vw"
            className="-z-10 object-cover"
          />
          <div aria-hidden className="absolute inset-0 -z-10 kg-wash" />

          <div className="mx-auto flex max-w-[820px] flex-col items-center px-4 py-24 text-center sm:px-6 sm:py-32">
            {/* No eyebrow above the headline: the hero leads with the promise
                itself, and the pill was repeating a line the footer and the
                login plate already carry. */}
            <h1 className="kg-display text-[38px] leading-[1.06] text-gray-900 sm:text-[58px] lg:text-[68px]">
              Preserving Heritage,
              <br />
              <em className="not-italic text-[var(--color-maroon)]">Powering the Future</em>
            </h1>

            <p className="mt-6 max-w-[38rem] text-[16px] leading-relaxed text-gray-700 sm:text-[17px]">
              Meet the people behind India&rsquo;s handmade crafts. Trace a piece to its workshop and see how
              much of the price goes to the maker.
            </p>

            <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4">
              <Link
                href="/marketplace"
                className="kg-press-cta kg-label inline-flex min-h-[54px] items-center justify-center rounded-xl bg-primary px-8 font-medium text-white hover:bg-primary-dark"
              >
                Explore Marketplace <ArrowRight size={16} />
              </Link>
              <Link
                href="/register"
                className="kg-press-cta kg-label inline-flex min-h-[54px] items-center justify-center rounded-xl border border-gray-900/25 bg-white/80 px-8 font-medium text-gray-900 backdrop-blur-sm hover:border-gray-900/50 hover:bg-white"
              >
                Join as an Artisan <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- Stats */}
        <section className="kg-stat-strip">
          <Metric kind="pieces" value={preview?.pieces ?? 0} label="Pieces listed" />
          <Metric kind="artisans" value={preview?.artisans ?? 0} label="Verified artisans" />
          <Metric kind="clusters" value={preview?.clusters ?? 0} label="Craft clusters" />
          <Metric kind="share" value={share} label="Direct to artisan" />
        </section>

        {/* ---------------------------------------------------- Difference */}
        <section className="relative w-full">
          <div className="kg-doodle-blend" />

          <div className="relative z-10 mx-auto max-w-[1180px] px-4 py-20 sm:px-6 sm:py-24 lg:px-10">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="kg-display text-3xl sm:text-4xl">
                <Words>The Karigari Difference</Words>
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-gray-600">
                We merge centuries-old technique with modern verification, so fairness and authenticity are
                things you can check rather than things you are asked to believe.
              </p>
            </div>

            <div className="kg-row mt-14 grid gap-5 md:grid-cols-3">
              <FeatureCard
                icon={<HandCoins size={20} strokeWidth={1.6} />}
                title="Direct to artisan"
                body={
                  share +
                  " of each sale is allocated to the maker. Our ledger records the first part at dispatch and the balance on delivery."
                }
              />
              <FeatureCard
                icon={<ShieldCheck size={20} strokeWidth={1.6} />}
                title="Verified Origin"
                body="Each piece carries a printed patch ID. The artisan re-photographs the finished work wearing that patch, and the match is what makes it sellable."
              />
              <FeatureCard
                icon={<TrendingUp size={20} strokeWidth={1.6} />}
                title="AI-powered insights"
                body="Fair-wage floors, market price bands and demand forecasting, so an artisan walks into a negotiation already knowing what their work is worth."
              />
            </div>
          </div>
        </section>

        {/* --------------------------------------------- Curated Heritage */}
        <section className="kg-showcase overflow-hidden">
          <div className="mx-auto max-w-[1180px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-10 flex flex-col items-center">
            <h2 className="kg-display text-gray-900 leading-tight text-[30px] sm:text-[36px] text-center mb-3">
              <Words>Curated Heritage</Words>
            </h2>
            <p className="text-center text-[15px] text-gray-500 mb-12 max-w-2xl">
              Recent work from across India, one piece per workshop.
            </p>
          </div>

          <div className="mx-auto max-w-[1180px] px-5 pb-16">
            {!preview ? (
              unavailable
            ) : !preview.items.length ? (
              <EditorialState>
                The collection opens with the first published piece.
                <Link className="kg-press-cta" href="/register">
                  Register a workshop
                </Link>
              </EditorialState>
            ) : (
              <HeritageMarquee items={preview.items} />
            )}
          </div>
        </section>

        {/* ------------------------------------------- Mapping the Roots */}
        <section className="relative">
          <div className="kg-doodle-blend" />
          <div className="relative z-10 mx-auto grid max-w-[1180px] items-center gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:px-10">
            <div>
              <p className="kg-label text-primary">Mapping the Roots</p>
              <h2 className="kg-display mt-4 text-[30px] leading-tight text-gray-900 sm:text-[36px]">
                <Words>Every craft has a place it comes from.</Words>
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-gray-600">
                The registry maps the cluster behind each listing, so you know exactly where — and by whom —
                your piece was made.
              </p>
              <Link
                href={preview?.pins.length ? "#cluster-map" : "/marketplace"}
                className="kg-press-cta mt-8 inline-flex items-center gap-2 text-[14px] font-semibold text-gray-900 hover:underline"
              >
                <MapPin size={15} /> {preview?.pins.length ? "Explore the map" : "Explore Marketplace"}
              </Link>
            </div>

            <div className="kg-reveal min-w-0">
              {!preview ? (
                unavailable
              ) : preview.pins.length ? (
                <ClusterPreview pins={preview.pins} />
              ) : (
                <EditorialState>No published pieces have a mapped location yet.</EditorialState>
              )}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Dark CTA */}
        <section className="kg-dark kg-reveal">
          <div className="mx-auto max-w-[820px] px-4 py-20 text-center sm:px-6 sm:py-24">
            <h2 className="kg-display text-[32px] leading-tight text-white sm:text-[42px]">
              <Words>Become part of the story</Words>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-white/70">
              Whether you are a maker looking for a fair market or a collector seeking heritage you can
              verify, there is a place for you in Karigari.
            </p>
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
              <Link
                href="/marketplace"
                className="kg-press-cta kg-label inline-flex min-h-[52px] items-center justify-center rounded-xl bg-white px-8 font-medium text-gray-900 hover:bg-gray-100"
              >
                Shop the collection <ArrowRight size={16} />
              </Link>
              <Link
                href="/register"
                className="kg-press-cta kg-label inline-flex min-h-[52px] items-center justify-center rounded-xl border border-white/30 px-8 font-medium text-white hover:border-white/60"
              >
                Register workshop <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ------------------------------------------------------- Footer */}
      <PublicFooter />
    </div>
  );
}

function FeatureCard({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="kg-bento-card rounded-2xl bg-white p-7">
      <span className="kg-icon-badge">{icon}</span>
      <h3 className="kg-display mt-6 text-[20px] leading-snug text-gray-900">{title}</h3>
      <p className="mt-2.5 text-[14px] leading-relaxed text-gray-600">{body}</p>
    </div>
  );
}
