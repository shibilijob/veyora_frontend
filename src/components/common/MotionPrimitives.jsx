"use client";

import { useAuthStore } from "../../store/useAuthStore";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { revealFallback } from "./revealFallback";
import { m as motion, MotionConfig, LazyMotion, domAnimation, useScroll, useSpring, useTransform } from "framer-motion";

const LUXURY_EASE = [0.16, 1, 0.3, 1];

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#389fa4] via-[#c2a46f] to-[#389fa4]"
      style={{ scaleX }}
    />
  );
}

export function RevealOnScroll({
  children,
  className = "",
  delay = 0,
  y = 24,
  x = 0,
  duration = 0.75,
  amount = 0.14,
}) {
  return (
    <motion.div
      {...revealFallback}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({ children, className = "", stagger = 0.07 }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }) {
  return (
    <motion.div
      {...revealFallback}
      variants={{
        hidden: { opacity: 0, y: 22 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.68, ease: LUXURY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxFrame({ children, className = "", offset = 28 }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{ y }} className="h-full w-full scale-[1.08]">
        {children}
      </motion.div>
    </div>
  );
}

export function PageFrame({ children, header, footer }) {
  const pathname = usePathname();
  const identity = useAuthStore((s) => s.user?.id);
  const privatePage = /^\/(admin|checkout|orders|order-confirmation)(\/|$)/.test(pathname);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <ScrollProgress />
        {header}
        <main key={privatePage ? identity || "guest" : "public"} className="min-h-[42vh]">{children}</main>
        {footer}
      </LazyMotion>
    </MotionConfig>
  );
}
