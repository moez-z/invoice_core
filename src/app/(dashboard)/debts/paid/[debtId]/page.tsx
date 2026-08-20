"use client";
import Loading from "@/components/Loading";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { IDebit } from "@/models/debit.model";
import { IInvoice } from "@/models/invoice.model";
import { ArrowLeft, CheckIcon } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function PaidInvoicePage() {
  const [data, setData] = useState<IDebit>();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { debtId } = useParams();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/debit?debitId=${debtId}`);
      const responseData = await response.json();
      console.log(responseData);
      if (response.status === 200) {
        const debtData = responseData.data[0];
        console.log(debtData);
        setData(debtData);
      }
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

const handleUpdate = async () => {
  try {
    setIsLoading(true);
    
    // ✅ ONLY send what you want to update
    const payload = {
      debitId: debtId as string, // ✅ Cast to string
      status: "PAID",
    };
    
    console.log("📤 Sending payload:", payload);
    
    const response = await fetch("/api/debit", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    
    const responseData = await response.json();
    console.log("📥 Response:", responseData);

    if (response.ok) {
      await fetchData(); // ✅ Refresh data
      toast.success("Debt status updated");
    } else {
      console.error("❌ Error response:", responseData);
      toast.error(responseData.message || "Something went wrong");
    }
  } catch (error) {
    console.error("❌ Request failed:", error);
    toast.error("Failed to update debt status");
  } finally {
    setIsLoading(false);
  }
};
  return (
    <div className="p-4">
      <div className="flex items-center  gap-4 relative z-10">
        <Link href={"/debts"} className={buttonVariants({ size: "icon" })}>
          <ArrowLeft />
        </Link>
        <h1 className="text-xl font-semibold"> Debt Status</h1>
      </div>

      <div className="min-h-[calc(100dvh-200px)] relative flex justify-center flex-col items-center">
        <div className="absolute h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] bg-size-[16px_16px] mask-[radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>

        <Card className="min-w-sm relative z-10">
          <CardHeader>
            <CardTitle>Debt Status</CardTitle>
            <CardDescription>Make the debt paid</CardDescription>
          </CardHeader>
          <CardContent className="py-4">
            {isLoading ? (
              <Loading />
            ) : data?.status === "PENDING" ? (
              <Button className="w-full" onClick={handleUpdate}>
                Make Debt Paid
              </Button>
            ) : (
              <div
                className={cn(
                  "bg-green-50 text-green-600 font-semibold p-4 flex items-center gap-3",
                )}
              >
                <CheckIcon />
                <p>The Debt payment done</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
