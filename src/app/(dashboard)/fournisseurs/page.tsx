import { Suspense } from "react";
import DebitsClientPage from "../_component/DebitsClientPage";
import Loading from "@/components/Loading";
import { auth } from "@/lib/auth";
import FournisseursClientPage from "../_component/FournisseursClientPage";

export default async function FournisseursPage() {
  const session = await auth();
  return (
    <Suspense fallback={<Loading />}>
      <FournisseursClientPage userId={session?.user.id} />
    </Suspense>
  );
}
