import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getCategories } from "../services/catalogService";
import { Breadcrumb } from "../components/commen/StorefrontPrimitives";
const categories = getCategories();

export function AboutPage() {
  return (
    <>
      <section className="relative flex h-[330px] items-center overflow-hidden bg-[#e9e5dc] px-[6%] py-[30px] sm:h-[420px] sm:px-[10%] sm:py-[45px]">
        <img
          className="absolute top-0 right-0 h-full w-[80%] object-cover opacity-55 [mask-image:linear-gradient(90deg,transparent,#000_35%)] sm:w-[56%] sm:opacity-100"
          src={categories[3].image}
          alt="A detail selected for the Veyora edit"
        />
        <div className="relative">
          <Breadcrumb items={[{ label: "Our story" }]} />
          <p className="eyebrow mb-[13px]">A NOTE ON VEYORA</p>
          <h1 className="m-0 font-[var(--serif)] text-[47px] leading-[1.08] font-normal sm:text-[clamp(45px,5vw,68px)]">
            Details that feel
            <br />
            <em className="text-[#92774f]">like your own.</em>
          </h1>
        </div>
      </section>
      <section className="mx-auto max-w-[740px] px-[7%] pt-[60px] pb-[55px] text-center sm:px-10 sm:pt-[86px] sm:pb-[78px]">
        <p className="eyebrow mb-[13px]">OUR POINT OF VIEW</p>
        <h2 className="mb-[19px] font-[var(--serif)] text-[31px] font-normal sm:text-[36px]">
          Considered, never <em className="text-[#92774f]">complicated.</em>
        </h2>
        <p className="text-[12px] leading-[1.95] text-[#77736b]">
          Veyora.lux is a place to discover the things that give a look its own
          quiet character. We bring together fragrance, belts, footwear and
          accessories with an eye for thoughtful detail and everyday
          possibility.
        </p>
        <p className="text-[12px] leading-[1.95] text-[#77736b]">
          Each piece in this demonstration collection is an invitation to find
          what feels like you. The collection and brand story remain adaptable
          as Veyora.lux takes shape.
        </p>
        <Link className="button button-dark mt-4" to="/shop">
          Explore the collection <ArrowRight size={15} />
        </Link>
      </section>
      <section className="grid grid-cols-1 gap-3 bg-[#eeece5] px-[8%] py-[30px] sm:grid-cols-3 sm:gap-[35px] sm:px-[10%] sm:py-11">
        {[
          "A considered edit",
          "Everyday expression",
          "Details with presence",
        ].map((t, i) => (
          <div className="border-b border-[var(--line)] pb-3 last:border-0 sm:border-0 sm:pb-0" key={t}>
            <small className="text-[9px] tracking-[.12em] text-[#a0875e]">0{i + 1}</small>
            <h3 className="my-2.5 font-[var(--serif)] text-[19px] font-normal">{t}</h3>
            <p className="text-[10px] leading-[1.7] text-[#77736c]">A point of view across the pieces we bring together.</p>
          </div>
        ))}
      </section>
    </>
  );
}

export function InfoPage({ type }) {
  const map = {
    contact: {
      eyebrow: "WE ARE HERE TO HELP",
      title: "A conversation,",
      em: "when you need it.",
      text: "Veyora.lux contact details will be added here. This preview does not send messages.",
      action: "Explore the collection",
    },
    "shipping-returns": {
      eyebrow: "CUSTOMER CARE",
      title: "Delivery &",
      em: "returns.",
      text: "Shipping, delivery and return terms have not yet been finalised. The information on this preview is not a store policy.",
      action: "Continue exploring",
    },
    privacy: {
      eyebrow: "INFORMATION",
      title: "Privacy",
      em: "notice.",
      text: "The final Veyora.lux privacy notice will be published here before launch. This placeholder is not a legal policy.",
      action: "Return to the collection",
    },
    terms: {
      eyebrow: "INFORMATION",
      title: "Terms &",
      em: "conditions.",
      text: "Final terms and conditions will be published here before launch. This placeholder is not a legal document.",
      action: "Return to the collection",
    },
  };
  const info = map[type] || map.contact;
  return (
    <section className="mx-auto min-h-[430px] max-w-[900px] px-[5.5%] pt-[37px] pb-[55px] sm:px-[8.3%] sm:pt-[55px] sm:pb-[86px]">
      <Breadcrumb items={[{ label: info.title.replace(",", "") }]} />
      <p className="eyebrow mb-[13px]">{info.eyebrow}</p>
      <h1 className="m-0 mb-5 font-[var(--serif)] text-[47px] leading-[1.08] font-normal tracking-[-.035em] sm:text-[60px]">
        {info.title}
        <br />
        <em className="text-[#93774d]">{info.em}</em>
      </h1>
      <p className="my-5 mb-6 max-w-[520px] text-[12px] leading-[1.85] text-[#77736c] sm:text-[13px]">{info.text}</p>
      {type === "contact" && (
        <Link className="under-link mb-3" to="/shop">
          Shop the collection <ArrowRight size={15} />
        </Link>
      )}
      <Link className="button button-dark mt-3" to="/shop">
        {info.action} <ArrowRight size={15} />
      </Link>
    </section>
  );
}

export function NotFound() {
  return (
    <section className="px-[5.5%] pt-20 pb-20 text-center sm:pt-[110px] sm:pb-[120px]">
      <p className="eyebrow">404 · THIS PAGE IS ELSEWHERE</p>
      <h1 className="m-0 mb-5 font-[var(--serif)] text-[47px] leading-[1.08] font-normal tracking-[-.035em] sm:text-[57px]">
        Not quite <em>this way.</em>
      </h1>
      <p className="mx-auto mb-6 max-w-[420px] text-[12px] leading-[1.8] text-[#77736c]">
        The page you are looking for may have moved. The Veyora collection is
        just around the corner.
      </p>
      <Link to="/" className="button button-dark">
        Return home <ArrowRight size={15} />
      </Link>
    </section>
  );
}
