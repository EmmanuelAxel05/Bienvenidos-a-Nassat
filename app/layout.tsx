import "./globals.css";
import ClientLayout from "./client-layout";

export const metadata = {
  generator: "v0.dev",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <ClientLayout>{children}</ClientLayout>;
}
