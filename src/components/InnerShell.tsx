import { Suspense, type ReactNode } from "react";
import SmoothScroll from "./SmoothScroll";
import RouteScroll from "./RouteScroll";
import Footer from "./Footer";

export default function InnerShell({ children }: { children: ReactNode }) {
  return (
    <div className="inner-shell">
      <SmoothScroll />
      <Suspense fallback={null}>
        <RouteScroll />
      </Suspense>
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
