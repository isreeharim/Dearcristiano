import { notFound } from "next/navigation";
import { pages } from "../destinations";
import Panel from "../panel";

const sections = pages.filter(
  (p) => !["Read", "The Legacy", "Letters"].includes(p.name),
);
export const dynamicParams = false;
export const generateStaticParams = () =>
  sections.map(({ slug }) => ({ section: slug }));
type Props = { params: Promise<{ section: string }> };
async function current({ params }: Props) {
  const { section } = await params;
  const item = sections.find((p) => section === p.slug);
  if (!item) notFound();
  return item;
}
export async function generateMetadata(props: Props) {
  const page = await current(props);
  return {
    title: (page.action ? page.name : page.heading) + " | Dear Cristiano",
    description: page.lead,
    alternates: { canonical: "/" + page.slug },
    ...(["Admin", "Fan Passport"].includes(page.name)
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}
export default async function Page(props: Props) {
  const page = await current(props);
  return <Panel key={page.slug} view={page.name} />;
}
