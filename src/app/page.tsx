import type { Metadata } from "next";
import SplashRedirect from "@/_components/landing/SplashRedirect/SplashRedirect";
import SiteJsonLd from "@/_components/shared/SiteJsonLd/SiteJsonLd";

export const metadata: Metadata = {
  alternates: { canonical: "/inicio" },
};

export default function SplashPage() {
  return (
    <>
      <SiteJsonLd />
      <SplashRedirect />
    </>
  );
}
