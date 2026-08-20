'use client'

import CreateEditDebit from "@/app/(dashboard)/_component/CreateEditDebit";
import CreateEditInvoice from "@/app/(dashboard)/_component/CreateEditInvoice";
import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function EditInvoicePage(){
    const { debtId } = useParams()

    console.log("invoiceId",debtId)
    return(
        <div className="p-4">
      <div className="flex items-center  gap-4">
        <Link href={"/debts"} className={buttonVariants({ size: "icon" })}>
          <ArrowLeft />
        </Link>
        <h1 className="text-xl font-semibold">Edit Debt</h1>
      </div>
      <CreateEditDebit
         debitId={debtId as string}
        // firstName={session?.user.firstName}
        // lastName={session?.user.lastName}
        // email={session?.user.email}
        // currency={session?.user.currency}
      />
    </div>
    )
}