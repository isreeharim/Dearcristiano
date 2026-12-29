import { Postcards } from "./postcards";
import "./postcards.css";

export const metadata = {
  alternates: { canonical: "/postcards" },
  title: "Postcards in Light | Dear Cristiano",
  description:
    "Choose a short film, pause on a frame and write a personal postcard to Cristiano Ronaldo.",
};

export default function Page() {
  return <Postcards />;
}
