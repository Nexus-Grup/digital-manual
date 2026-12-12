"use client";

import { useRouter } from "next/navigation";
import WaitScreen from "@/_components/shared/WaitScreen/WaitScreen";

/** Plays the opening animation once and then replaces the URL with the landing page. */
export default function SplashRedirect() {
  const router = useRouter();
  return <WaitScreen loop={false} onDone={() => router.replace("/inicio")} />;
}
