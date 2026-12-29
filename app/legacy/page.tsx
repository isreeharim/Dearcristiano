import Legacy from "./legacy";
import "./legacy.css";
export const metadata = {
  alternates: { canonical: "/legacy" },
  title: "The Legacy of Cristiano Ronaldo | Dear Cristiano",
  description:
    "Follow Cristiano Ronaldo from Madeira to Manchester, Madrid, Turin and Riyadh. Explore seven illustrated chapters, 100 career moments and his years with Portugal.",
};
export default function Page() {
  return <Legacy />;
}
