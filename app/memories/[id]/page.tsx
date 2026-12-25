import Panel from "../../panel";
export const metadata = { title: "A fan memory | Dear Cristiano" };
export default async function Memory({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <Panel view="Read" memoryRoute letter={(await params).id} />;
}
