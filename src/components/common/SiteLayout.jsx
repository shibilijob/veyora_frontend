import { Header } from "./Navbar";
import { Footer } from "./Footer";
import { PageFrame } from "./MotionPrimitives";

export { Header, Footer };

export function Shell({ children }) {
  return (
    <PageFrame header={<Header />} footer={<Footer />}>
      {children}
    </PageFrame>
  );
}
