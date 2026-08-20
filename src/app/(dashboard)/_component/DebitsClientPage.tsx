"use client";
import Loading from "@/components/Loading";
import { buttonVariants } from "@/components/ui/button";
import { DataTable } from "@/components/ui/DateTable";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import { IDebit } from "@/models/debit.model";
import { ColumnDef } from "@tanstack/react-table";
import { Badge, MoreVerticalIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

interface IDebitClientPage {
  userId: string | undefined;
}

export default function DebitsClientPage({ userId }: IDebitClientPage) {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [data, setData] = useState<IDebit[]>([]);
  const [page, setPage] = useState<number>(1);
  const [totalPage, setTotalPage] = useState<number>(1);

  const router = useRouter();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/debit?page=${page}`);
      const responseData = await response.json();
    
      if (response.status === 200) {
        setData(responseData.data || []);
        setTotalPage(responseData.totalPage || 1);
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  const columns: ColumnDef<IDebit>[] = [
    {
      accessorKey: "fromUser",
      header: "From (Debtor)",
    },
    {
      accessorKey: "toUser",
      header: "To (Creditor)",
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => {
        const amount = row.original.amount;

        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "TND", // change to your currency (e.g. TND)
        }).format(amount);
      },
    },

    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => {
        return row.original.date
          ? format(new Date(row.original.date), "PP")
          : "-";
      },
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => {
        return row.original.description || "-";
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;

        return (
          <span
            className={
              status === "PAID"
                ? "text-green-600 font-medium"
                : "text-red-600 font-medium"
            }
          >
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Created At",
      cell: ({ row }) => {
        return row.original.createdAt
          ? format(new Date(row.original.createdAt), "PP")
          : "-";
      },
    },
    {
      accessorKey: "_id", //id not in use
      header: "Action",
      cell: ({ row }) => {
        const debitId = row.original._id?.toString();
        return (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <span className="sr-only">Open menu</span>
              <MoreVerticalIcon className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => router.push(`/api/debit/${userId}/${debitId}`)}
              >
                View
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push(`/debts/edit/${debitId}`)}
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push(`/debts/paid/${debitId}`)}
              >
                Paid
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <div className="p-4">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h1 className="text-xl font-semibold">Debts</h1>
        <Link
          href="/debts/create"
          className={cn(buttonVariants(), "cursor-pointer")}
        >
          Create New Debt
        </Link>
      </div>

      {isLoading ? (
        <Loading />
      ) : (
        <>
          <DataTable columns={columns} data={data} />
          {totalPage !== 1 && (
            <div className="my-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious href="#" onClick={() => setPage(1)} />
                  </PaginationItem>

                  {new Array(totalPage)
                    .fill(null)
                    .map((item, index: number) => {
                      return (
                        <PaginationItem key={index}>
                          <PaginationLink
                            href="#"
                            onClick={() => setPage(index + 1)}
                          >
                            {index + 1}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    })}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={() => setPage(totalPage)}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </>
      )}
    </div>
  );
}
