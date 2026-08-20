"use client";

import CreateEditFournisseur from "@/app/(dashboard)/_component/CreateEditFournisseur";
import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function EditFournisseurPage() {
  const { fournisseurId } = useParams();

  console.log("invoiceId", fournisseurId);
  return (
    <div className="p-4">
      <div className="flex items-center  gap-4">
        <Link
          href={"/fournisseurs"}
          className={buttonVariants({ size: "icon" })}
        >
          <ArrowLeft />
        </Link>
        <h1 className="text-xl font-semibold">Edit Fournisseur</h1>
      </div>
      <CreateEditFournisseur
        fournisseurId={fournisseurId as string}
        // firstName={session?.user.firstName}
        // lastName={session?.user.lastName}
        // email={session?.user.email}
        // currency={session?.user.currency}
      />
    </div>
  );
}
