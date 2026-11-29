import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata = {
  title: "Pastora — Stories across time",
  description: "Meet the objects, places, and people that shaped our shared past.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script
          type="importmap"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              imports: {
                three: "/vendor/three.module.js",
                "three/addons/": "/vendor/three-addons/",
              },
            }),
          }}
        />
      </head>
      <body className="bg-[#101512] text-[#f2eadc] antialiased">
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
