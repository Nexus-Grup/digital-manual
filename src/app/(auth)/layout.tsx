import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export const instant = false;
export default async function Layout({ children }: { children: React.ReactNode }) {

  return <>{children}</>;
}