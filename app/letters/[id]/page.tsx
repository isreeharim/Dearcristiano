import Panel from "../../panel";
export const metadata = { title: "A letter to Cristiano | Dear Cristiano" };
export default async function Letter({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <Panel view="Read" letter={(await params).id} />;
}
