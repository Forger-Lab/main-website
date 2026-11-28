"use client";
import { usePathname } from "next/navigation";
import SmoothScroll from "./SmoothScroll";
import RouteScroll from "./RouteScroll";
import Header from "./Header";

export default function SiteChrome({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const pathname = usePathname();
  if (pathname === "/") {
    return (
      <>
        <Header />
        {children}
      </>
    );
  }

  return (
    <div className="inner-shell">
      <SmoothScroll />
      <RouteScroll />
      <Header />
      <main id="main">{children}</main>
      {footer}
    </div>
  );
}
