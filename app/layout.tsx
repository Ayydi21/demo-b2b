import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Providers from "./providers";
import Script from "next/script";
import NextTopLoader from "nextjs-toploader";


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>

        <Script src="https://checkout.razorpay.com/v1/checkout.js" />

        <NextTopLoader
          color="#d4af37"
          height={4}
          crawl={true}
          showSpinner={true}
          shadow="0 0 10px #d4af37,0 0 5px #d4af37"
        />
       

        <Providers>

          <Navbar />

          {children}

          <Footer />

        </Providers>

      </body>
    </html>
  );
}