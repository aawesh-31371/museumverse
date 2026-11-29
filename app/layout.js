import "./globals.css";

export const metadata = {
  title: "MuseumVerse – Scan, Discover, Experience",
  description: "Scan an exhibit or monument and uncover its history instantly.",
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
      <body className="bg-[#0b0a08] text-[#f4ede0] antialiased">{children}</body>
    </html>
  );
}
