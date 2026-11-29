import { Suspense, type ReactNode } from "react";
import "@/app/site.css";
import "@/app/flags.css";
import "@/app/align.css";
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
