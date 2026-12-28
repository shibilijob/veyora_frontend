"use client";

import { Shell } from "../components/common/SiteLayout";
import { ArrowRight } from "lucide-react";

export default function ErrorPage() {
  return (
    <Shell><div><section className="section text-center" role="alert">
      <h1 className="font-[var(--serif)] text-3xl font-normal">Unable to load this page</h1>
      <p className="mt-3 mb-6 text-[12px] text-[#77736b]">Please check your connection and try again.</p>
      <button className="button button-dark" onClick={() => window.location.reload()}>
        Try again <ArrowRight size={15} />
      </button>
    </section></div></Shell>
  );
}
