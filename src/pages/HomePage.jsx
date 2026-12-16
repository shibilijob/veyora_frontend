import { useCallback, useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useCatalogStore } from "../store/useCatalogStore";
import { getProducts } from "../services/catalogService";
import { ProductGrid } from "../components/commen/StorefrontPrimitives";
import HeroSection from "../components/commen/HeroSection";
import BannerAdd from "../components/commen/BannerAdd";
import {
  ParallaxFrame,
  RevealOnScroll,
  StaggerGrid,
  StaggerItem,
} from "../components/commen/MotionPrimitives";
import { SeoHead } from "../components/commen/SeoHead";

const EDITORIAL_FOOTWEAR_IMAGE =
  "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=85";

export function HomePage() {
  const categories = useCatalogStore((s) => s.categories);
  const categoriesLoading = useCatalogStore((s) => s.categoriesLoading);
  const [featured, setFeatured] = useState([]);
  const [arrivals, setArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadHomeProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [featuredRes, arrivalsRes] = await Promise.all([
        getProducts({ featured: "true", limit: 4 }),
        getProducts({ sort: "-createdAt", limit: 4 }),
      ]);
      setFeatured(featuredRes.products);
      setArrivals(arrivalsRes.products);
    } catch (err) {
      setError(err?.message || "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      getProducts({ featured: "true", limit: 4 }),
      getProducts({ sort: "-createdAt", limit: 4 }),
    ])
      .then(([featuredRes, arrivalsRes]) => {
        if (!active) return;
        setFeatured(featuredRes.products);
        setArrivals(arrivalsRes.products);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Could not load products.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "VEYORA.LUX",
    url: typeof window !== "undefined" ? window.location.origin : "",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${typeof window !== "undefined" ? window.location.origin : ""}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <SeoHead
        title="A Considered Collection"
        description="Discover pieces chosen to complete every look. Refined luxury across signature fragrances, belts, footwear, and accessories."
        jsonLd={homeJsonLd}
      />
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
            <Link className="under-link" to="/shop">
              View all categories <ArrowRight size={15} />
            </Link>
          </div>
        </RevealOnScroll>
        {categoriesLoading && categories.length === 0 ? (
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[330px] animate-pulse rounded-lg bg-[#e5e2d9] max-[1000px]:h-[270px] max-[700px]:h-[245px]"
              />
            ))}
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
            {categories.map((c, i) => (
              <StaggerItem key={c.slug}>
                <Link
                  className="group relative block h-[330px] overflow-hidden rounded-lg bg-[#ddd] max-[1000px]:h-[270px] max-[700px]:h-[245px]"
                  to={`/shop/${c.slug}`}
                >
                  {c.image ? (
                    <img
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
        )}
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
            <Link className="under-link" to="/shop">
              Shop the edit <ArrowRight size={15} />
            </Link>
          </div>
        </RevealOnScroll>
        <ProductGrid
          items={featured}
          loading={loading}
          error={error}
          onRetry={loadHomeProducts}
        />
      </section>
      <BannerAdd />
      <section className="grid min-h-[430px] grid-cols-1 bg-[#edeae3] md:grid-cols-2">
        <ParallaxFrame className="h-[310px] md:h-auto md:min-h-[410px]">
          <img
            className="h-full w-full object-cover"
            src={EDITORIAL_FOOTWEAR_IMAGE}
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
          <Link className="under-link" to="/about">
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
            <Link className="under-link" to="/shop?sort=newest">
              Explore new arrivals <ArrowRight size={15} />
            </Link>
          </div>
        </RevealOnScroll>
        <ProductGrid
          items={arrivals}
          loading={loading}
          error={error}
          onRetry={loadHomeProducts}
        />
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
          <Link className="button button-light relative z-[1]" to="/contact">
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

export default HomePage;
