import { SoundProvider } from "./sound";
import "@fontsource/anton/latin.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/oooh-baby/latin.css";
import "@fontsource/mrs-saint-delafield/latin-400.css";
import "@fontsource/caveat/latin-400.css";
import "./style.css";
import "./tribute.css";
import "./gallery.css";
export const metadata = {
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
