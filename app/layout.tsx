import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Providers from "./providers";
import Script from "next/script";
import PageLoader from "@/components/PageLoader";


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>

        <Script src="https://checkout.razorpay.com/v1/checkout.js" />

        <PageLoader />

        <Providers>

          <Navbar />

          {children}

          <Footer />

        </Providers>

      </body>
    </html>
  );
}