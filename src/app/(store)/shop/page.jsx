import Collection from "../../../views/Collection";
import { collectionMeta } from "../../../lib/metadata";

export const metadata = collectionMeta();

export default function Shop({ searchParams }) {
  return <Collection searchParams={searchParams} />;
}
