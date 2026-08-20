import { auth } from "@/lib/auth";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import DebitsClientPage from "../_component/DebitsClientPage";

export default async function DebtPage() {
  const session = await auth();
  return (
    <Suspense fallback={<Loading />}>
      <DebitsClientPage userId={session?.user.id} />
    </Suspense>
  );
}
