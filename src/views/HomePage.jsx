import { cardProduct } from "../services/normalizeCatalog";
import { CategorySeed } from "../components/common/FooterControls";
import { Suspense } from "react";
import Image from "next/image";
import CatalogImage from "../components/CatalogImage";
import { editorialPhoto } from "../utils/images";
import { readCategories, readProducts } from "../services/serverCatalog";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProductGrid } from "../components/common/StorefrontPrimitives";
import HeroSection from "../components/common/HeroSection";
import BannerAdd from "../components/common/BannerAdd";
import {
  ParallaxFrame,
  RevealOnScroll,
  StaggerGrid,
  StaggerItem,
} from "../components/common/MotionPrimitives";

async function HomeProducts({ result }) {
  const data = await result;
  return <ProductGrid items={data?.products.map(cardProduct)} error={data ? null : "Could not load products."} />;
}

export function HomePage() {
  const categories = readCategories().catch(() => null);
  const featured = readProducts({ featured: "true", limit: 4 }).catch(() => null);
  const arrivals = readProducts({ sort: "-createdAt", limit: 4 }).catch(() => null);

  return (
    <>
      <HeroSection />
      <section className="section category-section">
        <RevealOnScroll>
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE COLLECTION</p>
              <h2>
                Made to be <em>discovered.</em>
              </h2>
            </div>
            <Link className="under-link" href="/shop">
              View all categories <ArrowRight size={15} />
            </Link>
          </div>
        </RevealOnScroll>
        <Suspense fallback={(
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[330px] animate-pulse rounded-lg bg-[#e5e2d9] max-[1000px]:h-[270px] max-[700px]:h-[245px]"
              />
            ))}
          </div>
        )}>
          <HomeCategories result={categories} />
        </Suspense>
      </section>
      <section className="section products-section">
        <RevealOnScroll>
          <div className="section-heading">
            <div>
              <p className="eyebrow">SELECTED WITH INTENTION</p>
              <h2>
                Pieces to <em>keep close.</em>
              </h2>
            </div>
            <Link className="under-link" href="/shop">
              Shop the edit <ArrowRight size={15} />
            </Link>
          </div>
        </RevealOnScroll>
        <Suspense fallback={<ProductGrid loading />}>
          <HomeProducts result={featured} />
        </Suspense>
      </section>
      <BannerAdd />
      <section className="grid min-h-[430px] grid-cols-1 bg-[#edeae3] md:grid-cols-2">
        <ParallaxFrame className="h-[310px] md:h-auto md:min-h-[410px]">
          <Image width={900} height={900} sizes="(max-width: 767px) 100vw, 50vw"
            className="h-full w-full object-cover"
            src={editorialPhoto}
            alt="A considered footwear silhouette"
            loading="lazy"
            decoding="async"
          />
        </ParallaxFrame>
        <RevealOnScroll
          y={20}
          className="flex flex-col items-start justify-center px-[8%] py-12 md:px-[10%] md:py-[75px]"
        >
          <p className="eyebrow mb-[17px]">THE VEYORA POINT OF VIEW</p>
          <h2 className="mb-[15px] font-[var(--serif)] text-[37px] leading-[1.13] font-normal md:text-[clamp(30px,4vw,46px)]">
            Beauty in the
            <br />
            <em>considered.</em>
          </h2>
          <p className="mb-6 max-w-[400px] text-[12px] leading-[1.9] text-[#77746c]">
            We believe a meaningful detail can change the feeling of an entire
            day. Veyora.lux brings together thoughtful pieces across fragrance,
            accessories and personal style.
          </p>
          <Link className="under-link" href="/about">
            A little about us <ArrowRight size={15} />
          </Link>
        </RevealOnScroll>
      </section>
      <section className="section new-section">
        <RevealOnScroll>
          <div className="section-heading">
            <div>
              <p className="eyebrow">JUST ARRIVED</p>
              <h2>
                New to <em>Veyora.</em>
              </h2>
            </div>
            <Link className="under-link" href="/shop?sort=newest">
              Explore new arrivals <ArrowRight size={15} />
            </Link>
          </div>
        </RevealOnScroll>
        <Suspense fallback={<ProductGrid loading />}>
          <HomeProducts result={arrivals} />
        </Suspense>
      </section>
      <section className="relative overflow-hidden bg-[#e8e2d5] px-5 py-[60px] text-center sm:px-6 sm:py-[78px] sm:pb-[84px]">
        <RevealOnScroll y={18}>
          <p className="eyebrow mb-[14px]">A NOTE FROM VEYORA</p>
          <h2 className="m-0 font-[var(--serif)] text-[32px] leading-[1.13] font-normal sm:text-[clamp(30px,4vw,46px)]">
            Stay close to what’s <em>new.</em>
          </h2>
          <p className="mx-auto mt-[13px] mb-[23px] text-[12px] text-[#77736a]">
            Occasional notes, considered arrivals, and little things worth
            knowing.
          </p>
          <Link className="button button-light relative z-[1]" href="/contact">
            Keep in touch <ArrowRight size={15} />
          </Link>
        </RevealOnScroll>
        <span className="pointer-events-none absolute right-[-9px] bottom-[-70px] font-[var(--serif)] text-[160px] text-[#d6cbb7]/[.55] italic sm:right-[7%] sm:bottom-[-107px] sm:text-[260px]">
          V.
        </span>
      </section>
    </>
  );
}

async function HomeCategories({ result }) {
  const categories = await result;
  if (!categories) return <><CategorySeed categories={null} /><ProductGrid error="Could not load categories." /></>;
  return (
    <StaggerGrid className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
      <CategorySeed categories={categories.map(({ title, slug }) => ({ title, slug }))} />
      {categories.map((c, i) => (
        <StaggerItem key={c.slug}>
          <Link
            className="group relative block h-[330px] overflow-hidden rounded-lg bg-[#ddd] max-[1000px]:h-[270px] max-[700px]:h-[245px]"
            prefetch={false}
            href={`/shop/${c.slug}`}
          >
            {c.image ? (
              <CatalogImage width={480} height={550} sizes="(max-width: 1023px) 45vw, 300px"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.045]"
                style={{
                  objectPosition: i === 1 ? "70% center" : "center",
                }}
                src={c.image}
                alt={`${c.title} collection`}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="h-full w-full bg-[#24433f]" />
            )}
            <span className="absolute inset-[30%_0_0] bg-[linear-gradient(transparent,#161713b8)]" />
            <span className="absolute right-[15px] bottom-[23px] left-[21px] flex flex-col gap-[7px] text-white max-[700px]:bottom-[14px] max-[700px]:left-[13px] max-[700px]:gap-[5px]">
              <small>0{i + 1} · VEYORA.LUX</small>
              <strong className="font-serif text-[25px] font-normal max-[1000px]:text-[21px] max-[700px]:text-[20px]">
                {c.title}
              </strong>
              <span className="flex items-center gap-2 text-[9px] tracking-[.12em] uppercase">
                Explore <ArrowRight size={14} />
              </span>
            </span>
          </Link>
        </StaggerItem>
      ))}
    </StaggerGrid>
  );
}

export default HomePage;
