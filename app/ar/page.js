import ARScanner from "@/components/ARScanner";

export const metadata = {
  title: "AR Exhibit Scanner | MuseumVerse",
  description: "Point your camera at a supported exhibit to explore its story.",
};

export default function ARPage() {
  return <ARScanner />;
}
