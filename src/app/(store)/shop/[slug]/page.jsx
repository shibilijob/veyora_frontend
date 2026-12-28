import Collection from "../../../../views/Collection";
import { collectionMeta } from "../../../../lib/metadata";
import { readCategory } from "../../../../services/serverCatalog";

export async function generateMetadata({ params }) {
  return collectionMeta(await readCategory((await params).slug));
}

export default async function Category({ params, searchParams }) {
  const category = await readCategory((await params).slug);
  return <Collection category={category} searchParams={searchParams} />;
}
