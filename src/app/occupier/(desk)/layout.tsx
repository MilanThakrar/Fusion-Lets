import type { Metadata } from "next";
import { OccupierFrame } from "@/components/frames";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <OccupierFrame>{children}</OccupierFrame>;
}
