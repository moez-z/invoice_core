import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import CreateEditDebit from "../../_component/CreateEditDebit";
import CreateEditFournisseur from "../../_component/CreateEditFournisseur";

export default function FournisseursPage() {
  return (
    <div className="p-4">
      <div className="p-4">
        <div className="flex items-center  gap-4">
          <Link
            href={"/fournisseurs"}
            className={buttonVariants({ size: "icon" })}
          >
            <ArrowLeft />
          </Link>
          <h1 className="text-xl font-semibold">Add New Fournisseur</h1>
        </div>
        <CreateEditFournisseur />
      </div>
    </div>
  );
}
