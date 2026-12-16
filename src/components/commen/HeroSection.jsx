import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import veyoraBag from "../../assets/veyora_bag.png";

const luxuryEase = [0.16, 1, 0.3, 1];

export default function HeroSection() {
  return (
    <section
      className="grid min-h-0 grid-cols-1 overflow-hidden bg-[#f7f5f0] lg:min-h-[520px] lg:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)]"
      aria-label="Discover Veyora.lux"
    >
      {/* Left Content */}
      <div className="flex min-h-0 flex-col items-start justify-center px-[7%] pt-12 pb-8 sm:px-[8%] sm:py-[60px] lg:py-[75px] lg:pl-[max(10%,calc((100vw-1200px)/2))]">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: luxuryEase, delay: 0.1 }}
          className="eyebrow mb-[14px] lg:mb-5"
        >
          A MORE CONSIDERED COLLECTION
        </motion.p>

        <h1 className="mb-[15px] font-[var(--serif)] text-[clamp(34px,10.2vw,52px)] leading-[1.08] tracking-[-.035em] sm:mb-5 sm:text-[clamp(42px,5vw,68px)]">
          <span className="block overflow-hidden pb-1">
            <motion.span
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, ease: luxuryEase, delay: 0.15 }}
              className="block"
            >
              Refined details.
            </motion.span>
          </span>
          <span className="block overflow-hidden pb-1">
            <motion.span
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, ease: luxuryEase, delay: 0.25 }}
              className="block"
            >
              <em className="font-normal text-[#93774d]">Lasting presence.</em>
            </motion.span>
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: luxuryEase, delay: 0.35 }}
          className="mb-[19px] max-w-[440px] text-[11px] leading-[1.8] text-[#66645d] sm:mb-[27px] sm:text-[13px] sm:leading-[1.9]"
        >
          Perfumes, belts, footwear and accessories, selected to bring a little
          more intention to the way you move through the world.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: luxuryEase, delay: 0.45 }}
        >
          <Link
            className="group button button-dark mt-px inline-flex min-h-11 items-center gap-2 px-[17px] text-[9px] transition-all duration-300 sm:min-h-12 sm:px-[22px] sm:text-[10px]"
            to="/shop"
          >
            <span>Discover the collection</span>
            <ArrowRight
              size={16}
              className="transition-transform duration-300 ease-out group-hover:translate-x-1"
            />
          </Link>
        </motion.div>
      </div>

      {/* Right Side - Flush to the right edge so the arm enters naturally */}
      <div
        className="relative flex min-h-[300px] items-center justify-end pl-[7%] pr-0 pb-10 sm:min-h-[380px] sm:py-8 lg:min-h-0 lg:py-0"
        aria-label="Veyora Luxury Collection"
      >
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.1, ease: luxuryEase, delay: 0.25 }}
          className="relative flex w-full max-w-[460px] items-center justify-end lg:max-w-[540px]"
        >
          <motion.img
            src={veyoraBag}
            alt="Veyora.lux Signature Shopping Bag"
            fetchPriority="high"
            decoding="async"
            animate={{ y: [-5, 5, -5], rotate: [0, -0.8, 0] }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="h-auto w-full object-contain object-right drop-shadow-[0_20px_28px_rgba(23,58,55,0.14)]"
          />
        </motion.div>
      </div>
    </section>
  );
}