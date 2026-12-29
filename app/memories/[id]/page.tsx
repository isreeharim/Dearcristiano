import { notFound } from "next/navigation";
import Panel from "../../panel";
export const metadata = {
  robots: { index: false, follow: false },
  title: "A fan memory | Dear Cristiano",
};
export default async function Memory({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  return <Panel view="Read" memoryRoute letter={id} />;
}
