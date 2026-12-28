"use client";

import Image from "next/image";
import { m as motion } from "framer-motion";
import veyoraBag from "../../assets/veyora_bag.png";

const MotionImage = motion.create(Image);

export function HeroBag() {
  return (
    <MotionImage sizes="(max-width: 500px) 93vw, (max-width: 1023px) 460px, 540px" preload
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
  );
}
