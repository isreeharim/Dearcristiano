import { SoundProvider } from "./sound";
import "@fontsource/anton/latin.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/oooh-baby/latin.css";
import "@fontsource/mrs-saint-delafield/latin-400.css";
import "@fontsource/caveat/latin-400.css";
import "@fontsource/instrument-serif/latin.css";
import "@fontsource/instrument-serif/latin-italic.css";
import "@fontsource-variable/newsreader";
import "./style.css";
import "./tribute.css";
import "./gallery.css";
import "./edition.css";
export const metadata = {
  metadataBase: new URL("https://dearcristiano.com"),
  openGraph: {
    siteName: "Dear Cristiano",
    type: "website",
    images: [
      {
        url: "/hero.webp",
        alt: "A fan illustration of Portugal’s number seven under the floodlights",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
  robots:
    process.env.VERCEL_ENV === "preview"
      ? { index: false, follow: false }
      : undefined,
  title: "Dear Cristiano — A Global Fan Tribute",
  description:
    "While you were creating history, you were creating our childhood. Write your letter to Cristiano Ronaldo and explore memories from around the world.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SoundProvider>{children}</SoundProvider>
      </body>
    </html>
  );
}
