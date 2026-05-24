import type { Metadata } from "next";

import { privateRobots } from "@/lib/seo";

export const metadata: Metadata = {
  robots: privateRobots,
};

export default function MyShopsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}

