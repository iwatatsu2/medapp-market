import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ログイン・会員登録 | MedApp Market",
  robots: { index: false, follow: true },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
