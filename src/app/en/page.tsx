import type { Metadata } from "next";
import {
  Camera,
  MessageCircle,
  ScanFace,
  ShieldCheck,
  Smartphone,
  SlidersHorizontal,
  Store,
} from "lucide-react";
import { BenchMat } from "@/components/site/bench-mat";
import { HeroTryOnEn } from "./hero-tryon-en";
import { getTryOnCatalog } from "@/lib/data/tryon";

export const metadata: Metadata = {
  title: "Virtual try-on website for opticians",
  description:
    "A website for your optical shop where customers try your frames on their own face with their phone camera, before they visit.",
  robots: { index: false },
};

const CONTACT = "mortadha.touati@isimg.tn";

const STEPS = [
  {
    icon: SlidersHorizontal,
    title: "They slide through your frames",
    text: "Each frame lands on the face, at the right size.",
  },
  {
    icon: Camera,
    title: "They try them live",
    text: "With their phone camera, in real time. Nothing is uploaded.",
  },
  {
    icon: MessageCircle,
    title: "They contact you",
    text: "They see the price and message you on WhatsApp, or book a visit.",
  },
];

const FEATURES = [
  {
    icon: ScanFace,
    title: "Virtual try-on",
    text: "Live camera, a photo, or on a model.",
  },
  {
    icon: Store,
    title: "Your own website",
    text: "Your name, logo, colours, frames and prices.",
  },
  {
    icon: Smartphone,
    title: "Built for phones",
    text: "Fast, simple, and visible on Google.",
  },
  {
    icon: SlidersHorizontal,
    title: "Easy to manage",
    text: "Add frames, prices and offers yourself.",
  },
  {
    icon: MessageCircle,
    title: "Enquiries on WhatsApp",
    text: "Customers reach you from every frame.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    text: "Faces are analysed on the phone, never sent.",
  },
];

/** English demo for opticians outside French-speaking countries: the live try-on first, then the offer. */
export default async function EnglishDemoPage() {
  const catalog = await getTryOnCatalog();
  const frames = catalog.filter((f) => f.tryonImage).slice(0, 14);

  return (
    <div lang="en" className="bg-paper text-ink">
      <section className="bench relative isolate overflow-hidden">
        <BenchMat id="en-mat" />
        <div className="container-x grid gap-10 pb-16 pt-12 md:pb-24 lg:min-h-[min(100svh,900px)] lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="max-lg:contents lg:col-span-5">
            <div className="order-1">
              <p className="flex items-center gap-2.5 text-[0.9375rem] font-semibold text-on-bench">
                <span
                  aria-hidden
                  className="size-3 rounded-full border-2 border-accent-ink bg-accent"
                />
                Optician website · Virtual try-on
              </p>
              <h1 className="display-xl mt-8 max-w-[13ch] text-on-bench">
                Let customers try your frames on their own face.
              </h1>
              <p className="mt-7 max-w-[44ch] text-[1.0625rem] leading-relaxed text-on-bench-muted md:text-lg">
                From their phone, before they visit your shop. Try it now: slide
                through the frames, or turn on your camera.
              </p>
            </div>
            <p className="order-3 text-[0.8125rem] text-on-bench-muted lg:mt-9">
              Demo with a fictional catalogue.
            </p>
          </div>
          <div className="order-2 min-w-0 lg:col-span-7">
            <HeroTryOnEn frames={frames} />
          </div>
        </div>
      </section>

      <section className="border-b border-line py-20 md:py-24">
        <div className="container-x">
          <h2 className="display-lg max-w-[18ch]">
            How it works for your customers
          </h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t border-ink pt-5">
                <span className="figure text-sm text-accent-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 flex items-center gap-2.5 text-xl font-semibold">
                  <s.icon
                    className="size-5 text-accent-ink"
                    strokeWidth={1.75}
                  />{" "}
                  {s.title}
                </h3>
                <p className="mt-2 leading-relaxed text-stone">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-sand py-20 md:py-24">
        <div className="container-x">
          <h2 className="display-lg max-w-[18ch]">What your shop gets</h2>
          <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="border border-line bg-white p-6">
                <f.icon className="size-6 text-accent-ink" strokeWidth={1.75} />
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className="mt-1.5 leading-relaxed text-stone">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="contact"
        className="bench relative isolate overflow-hidden py-20 md:py-28"
      >
        <div className="container-x">
          <h2 className="display-lg max-w-[16ch] text-on-bench">
            Be the first optician in your town to offer it.
          </h2>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-on-bench-muted">
            We build it with your name, your logo and your own frames. Ask for a
            free demo, with no commitment.
          </p>
          <a
            href={`mailto:${CONTACT}?subject=${encodeURIComponent("Free demo – virtual try-on website")}`}
            className="mt-10 inline-flex h-14 items-center bg-accent px-7 text-base font-semibold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] transition-colors hover:bg-[#c99a4c]"
          >
            Ask for a free demo
          </a>
          <p className="mt-4 text-sm text-on-bench-muted">{CONTACT}</p>
        </div>
      </section>
    </div>
  );
}
