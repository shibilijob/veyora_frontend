import { Link } from "react-router-dom";
import collectionBanner from "../../assets/banner add.png";

function BannerAdd() {
  return (
    <section className="section py-0" aria-label="Featured collection promotion">
      <Link className="block overflow-hidden rounded-3xl" to="/shop">
        <img
          className="block h-[180px] w-full object-cover sm:h-[240px] lg:h-[300px]"
          src={collectionBanner}
          alt="Explore the Veyora.lux collection"
          loading="lazy"
        />
      </Link>
    </section>
  );
}

export default BannerAdd;
