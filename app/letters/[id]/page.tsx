import { notFound } from "next/navigation";
import Panel from "../../panel";
export const metadata = {
  robots: { index: false, follow: false },
  title: "A letter to Cristiano | Dear Cristiano",
};
export default async function Letter({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  return <Panel view="Read" letter={id} />;
}
