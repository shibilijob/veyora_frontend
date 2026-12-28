import { ProductGridSkeleton } from "../../../../components/common/StorefrontPrimitives";

export default function LoadingCollection() {
  return <section className="section shop-section"><ProductGridSkeleton layout="shop" count={6} /></section>;
}
