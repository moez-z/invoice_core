import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import CreateEditDebit from "../../_component/CreateEditDebit";

export default function DebtsPage() {
  return (
    <div className="p-4">
      <div className="p-4">
        <div className="flex items-center  gap-4">
          <Link href={"/debts"} className={buttonVariants({ size: "icon" })}>
            <ArrowLeft />
          </Link>
          <h1 className="text-xl font-semibold">Create Debt</h1>
        </div>
        <CreateEditDebit />
      </div>
    </div>
  );
}
