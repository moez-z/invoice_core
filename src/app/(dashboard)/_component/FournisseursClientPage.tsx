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
import { IFournisseur } from "@/models/fournisseur.model";
import { ColumnDef } from "@tanstack/react-table";
import { Badge, MoreVerticalIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DeleteFournisseur from "../fournisseurs/delete/[fournisseurId]/page";

interface IFournisseurClientPage {
  userId: string | undefined;
}

export default function FournisseursClientPage({
  userId,
}: IFournisseurClientPage) {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [data, setData] = useState<IFournisseur[]>([]);
  const [page, setPage] = useState<number>(1);
  const [totalPage, setTotalPage] = useState<number>(1);

  const router = useRouter();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/fournisseur?page=${page}`);
      const responseData = await response.json();
      console.log(responseData);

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

  const columns: ColumnDef<IFournisseur>[] = [
    {
      accessorKey: "code",
      header: "Code Fournisseur",
    },
    {
      accessorKey: "full_name",
      header: "Full Name",
    },
    {
      accessorKey: "telephone",
      header: "Telephone",
    },
    {
      accessorKey: "address",
      header: "Address ",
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
      accessorKey: "_id",
      header: "Delete",
      cell: ({ row }) => {
        const fournisseurId = row.original._id?.toString();
        return <DeleteFournisseur fournisseurId={fournisseurId as string} />;
      },
    },
    {
      accessorKey: "action", //id not in use
      header: "Action",
      cell: ({ row }) => {
        const fournisseurId = row.original._id?.toString();
        return (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <span className="sr-only">Open menu</span>
              <MoreVerticalIcon className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() =>
                  router.push(`/api/debit/${userId}/${fournisseurId}`)
                }
              >
                View
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  router.push(`/fournisseurs/edit/${fournisseurId}`)
                }
              >
                Edit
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
        <h1 className="text-xl font-semibold">Fournisseurs</h1>
        <Link
          href="/fournisseurs/create"
          className={cn(buttonVariants(), "cursor-pointer")}
        >
          Add New Fournisseur
        </Link>
      </div>

      <>
        <DataTable columns={columns} data={data} />
        {totalPage !== 1 && (
          <div className="my-4">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious href="#" onClick={() => setPage(1)} />
                </PaginationItem>

                {new Array(totalPage).fill(null).map((item, index: number) => {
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
                  <PaginationNext href="#" onClick={() => setPage(totalPage)} />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </>
    </div>
  );
}
