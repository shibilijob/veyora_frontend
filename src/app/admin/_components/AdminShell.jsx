"use client";

import { ArrowRight, Package, ShoppingBag, Tag, Users } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "../../../store/useAuthStore";
import { Breadcrumb } from "../../../components/common/StorefrontPrimitives";
import { usePathname, useSelectedLayoutSegment } from "next/navigation";

const sections = [
  ["products", "Products & Stock", Package],
  ["categories", "Categories", Tag],
  ["users", "Users", Users],
  ["orders", "Orders", ShoppingBag],
];

export default function AdminShell({ children }) {
  const segment = useSelectedLayoutSegment() || "products";
  const path = usePathname();
  const email = useAuthStore((s) => s.user?.email);
  const admin = useAuthStore((s) => s.user?.role === "admin");
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const initialized = useAuthStore((s) => s.initialized);
  const isAdmin = isAuthenticated && admin;
  if (!initialized) {
    return (
      <>
        <div className="simple-head min-h-screen">
          <p className="eyebrow">VEYORA.LUX STUDIO</p>
          <h1>
            Checking <em>access…</em>
          </h1>
        </div>
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <div className="simple-head">
          <Breadcrumb items={[{ label: "Admin" }]} />
          <p className="eyebrow">ADMINISTRATION</p>
          <h1>
            Sign in to <em>continue.</em>
          </h1>
          <p>Administrator credentials are required to manage products and users.</p>
        </div>
        <section className="section pt-0">
          <Link className="button button-dark" href={"/login?redirect=" + encodeURIComponent(path)}>
            Sign in <ArrowRight size={15} />
          </Link>
        </section>
      </>
    );
  }

  if (!isAdmin) {
    return (
      <>
        <div className="simple-head">
          <Breadcrumb items={[{ label: "Admin" }]} />
          <p className="eyebrow">403 · RESTRICTED</p>
          <h1>
            Admin access <em>required.</em>
          </h1>
          <p>
            Signed in as {email}. Only administrator accounts can manage
            catalog inventory and user access.
          </p>
        </div>
        <section className="section flex flex-wrap gap-4 pt-0">
          <Link className="button button-dark" href="/">
            Return home <ArrowRight size={15} />
          </Link>
          <Link className="button button-outline" href="/account">
            My account
          </Link>
        </section>
      </>
    );
  }

  return (
    <>
      <div className="simple-head pb-6">
        <Breadcrumb items={[{ label: "Admin studio" }]} />
        <p className="eyebrow">VEYORA.LUX STUDIO</p>
        <h1>
          Store <em>administration.</em>
        </h1>
        <p>
          Manage products, stock quantities, customer access, and orders.
        </p>

        <div className="mt-7 flex flex-wrap gap-2 border-b border-[#dedbd3]">
          {sections.map(([slug, label, Icon]) => (
            <Link
              key={slug}
              href={"/admin/" + slug}
              prefetch={false}
              aria-current={segment === slug ? "page" : undefined}
              className={"inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[11px] tracking-[.1em] uppercase transition-colors " +
                (segment === slug
                  ? "border-[#173a37] font-medium text-[#173a37]"
                  : "border-transparent text-[#77736b] hover:text-[#252521]")}
            >
              <Icon size={15} /> {label}
            </Link>
          ))}
        </div>
      </div>
      {children}
    </>
  );
}
