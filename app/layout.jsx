import { Inter } from "next/font/google";
import "./globals.css";
import { GlobalConfigProvider } from "../src/context/GlobalConfigContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "HSU Events App",
  description: "Event management and ticketing platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <GlobalConfigProvider>
          {children}
        </GlobalConfigProvider>
      </body>
    </html>
  );
}
