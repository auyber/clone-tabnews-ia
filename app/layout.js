import { Cinzel } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-cinzel",
});

export const metadata = {
  title: "Terra Média",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={cinzel.variable}>
      <body>{children}</body>
    </html>
  );
}
