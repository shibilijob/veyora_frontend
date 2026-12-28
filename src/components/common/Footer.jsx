import Link from "next/link";
import { FooterCategories, Newsletter } from "./FooterControls";

const DISPLAY_YEAR = new Date().getUTCFullYear();

export function Footer() {
  return (
    <footer className="bg-[#203a36] px-[8.3%] pt-[68px] text-[#eeeae0] max-[700px]:px-[6%] max-[700px]:pt-11">
      <div className="mx-auto grid max-w-[1280px] grid-cols-[1.4fr_.8fr_.9fr_1.25fr] gap-12 pb-[54px] max-[1000px]:grid-cols-[1.1fr_.8fr_.9fr] max-[1000px]:gap-[35px] max-[700px]:grid-cols-2 max-[700px]:gap-x-5 max-[700px]:gap-y-[34px] max-[700px]:pb-8">
        <div className="max-[700px]:col-span-full">
          <Link href="/" className="text-[16px] tracking-[.15em]">
            VEYORA<span className="text-[10px] text-[#c2a46f]">.LUX</span>
          </Link>
          <p className="my-[17px] max-w-[245px] text-[11px] leading-[1.8] text-[#c5c6bd]">
            Thoughtful pieces for the moments that make a day yours.
          </p>
          <div className="flex gap-4 text-[10px] text-[#e4dbc8]">
            <Link href="/shop" className="hover:text-white">
              The Collection ↗
            </Link>
            <Link href="/about" className="hover:text-white">
              Journal ↗
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="mb-1.5 font-[var(--serif)] text-[17px]">Explore</h3>
          <FooterCategories />
          <Link
            className="text-[11px] text-[#c5c6bd] hover:text-white"
            href="/about"
          >
            Our story
          </Link>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="mb-1.5 font-[var(--serif)] text-[17px]">
            Customer care
          </h3>
          <Link
            className="text-[11px] text-[#c5c6bd] hover:text-white"
            href="/contact"
          >
            Contact
          </Link>
          <Link
            className="text-[11px] text-[#c5c6bd] hover:text-white"
            href="/shipping-returns"
          >
            Shipping &amp; returns
          </Link>
          <Link
            className="text-[11px] text-[#c5c6bd] hover:text-white"
            href="/account"
          >
            My account
          </Link>
          <Link
            className="text-[11px] text-[#c5c6bd] hover:text-white"
            href="/orders"
          >
            Order history
          </Link>
        </div>
        <div className="max-[440px] max-[1000px]:col-span-full">
          <p className="mb-2.5 text-[9px] tracking-[.2em] text-[#c2a46f]">
            A NOTE FROM VEYORA
          </p>
          <h3 className="font-[var(--serif)] text-[17px]">
            A little more considered.
          </h3>
          <p className="my-[10px] text-[11px] leading-[1.8] text-[#c5c6bd]">
            Occasional notes on new arrivals and the details behind them.
          </p>
          <Newsletter />
        </div>
      </div>
      <div className="mx-auto flex min-h-[53px] max-w-[1280px] items-center justify-between border-t border-white/15 text-[9px] tracking-[.04em] text-[#b4beb7] max-[700px]:min-h-[66px] max-[700px]:flex-col max-[700px]:items-start max-[700px]:justify-center max-[700px]:gap-2 max-[700px]:py-3">
        <span>© {DISPLAY_YEAR} Veyora.lux. All rights reserved.</span>
        <div className="flex items-center gap-[19px] max-[700px]:gap-[13px]">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <span>India · INR ₹</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
