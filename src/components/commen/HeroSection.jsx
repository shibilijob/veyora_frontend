import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getCategoryBySlug } from "../../services/catalogService";
import watchBanner from "../../assets/hero_add1.webp";
import perfumeBanner from "../../assets/hero_add2.webp";

const perfumes = getCategoryBySlug("perfumes");
const accessories = getCategoryBySlug("accessories");
const promotions = [
  {
    category: accessories,
    image: watchBanner,
    alt: "Smartwatch promotional banner",
    imagePosition: "center",
  },
  {
    category: perfumes,
    image: perfumeBanner,
    alt: "Perfume promotional banner",
    imagePosition: "center",
  },
];

export default function HeroSection() {
  return (
    <section
      className="grid min-h-0 grid-cols-1 bg-[#f7f5f0] lg:min-h-[480px] lg:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)]"
      aria-label="Discover Veyora.lux"
    >
      <div className="flex min-h-0 flex-col items-start justify-center px-[7%] pt-12 pb-8 sm:px-[8%] sm:py-[60px] lg:py-[75px] lg:pl-[max(10%,calc((100vw-1200px)/2))]">
        <p className="eyebrow mb-[14px] lg:mb-5">
          A MORE CONSIDERED COLLECTION
        </p>
        <h1 className="mb-[15px] font-[var(--serif)] text-[clamp(34px,10.2vw,52px)] leading-[1.08] tracking-[-.035em] sm:mb-5 sm:text-[clamp(42px,5vw,68px)]">
          Refined details.
          <br />
          <em className="font-normal text-[#93774d]">Lasting presence.</em>
        </h1>
        <p className="mb-[19px] max-w-[440px] text-[11px] leading-[1.8] text-[#66645d] sm:text-[13px] sm:leading-[1.9] sm:mb-[27px]">
          Perfumes, belts, footwear and accessories, selected to bring a little
          more intention to the way you move through the world.
        </p>
        <Link
          className="button button-dark mt-px min-h-11 px-[17px] text-[9px] sm:min-h-12 sm:px-[22px] sm:text-[10px]"
          to="/shop"
        >
          Discover the collection <ArrowRight size={16} />
        </Link>
      </div>
      <div
        className="grid min-w-0 grid-cols-1 gap-3 px-[5.5%] pb-6 sm:px-4 sm:py-4 lg:grid-rows-[repeat(2,minmax(0,1fr))] lg:px-0 lg:py-[18px] lg:pr-[6.1%]"
        aria-label="Featured collections"
      >
        {promotions.map(
          ({ category, image, alt, imagePosition }, index) => (
            <Link
              className="group relative isolate block min-h-[125px] w-full min-w-0 overflow-hidden rounded-xl bg-[#173a37] text-white lg:min-h-0"
              key={category.slug}
              to={`/shop/${category.slug}`}
            >
              <img
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                src={image}
                alt={alt}
                loading={index ? "lazy" : "eager"}
                style={{ objectPosition: imagePosition }}
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </Link>
          ),
        )}
      </div>
    </section>
  );
}
