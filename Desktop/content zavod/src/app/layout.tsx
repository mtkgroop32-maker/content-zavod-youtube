import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Content Factory",
  description: "US Content Factory Pipeline",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
