import Image from "next/image";
import Link from "next/link";
import collectionBanner from "../../assets/banner add.png";
import { RevealOnScroll } from "./MotionPrimitives";

function BannerAdd() {
  return (
    <section
      className="mb-10 w-full bg-[#0e302c] sm:mb-14 lg:mb-16"
      aria-label="Featured collection promotion"
    >
      <RevealOnScroll y={28} className="w-full">
        <Link
          className="block h-[130px] w-full overflow-hidden bg-[#0e302c] sm:h-[210px] md:h-[260px] lg:h-[320px]"
          href="/shop"
        >
          <Image sizes="100vw"
            className="block h-full w-full object-fill"
            src={collectionBanner}
            alt="Explore the Veyora.lux collection"
            loading="lazy"
            decoding="async"
          />
        </Link>
      </RevealOnScroll>
    </section>
  );
}

export default BannerAdd;
