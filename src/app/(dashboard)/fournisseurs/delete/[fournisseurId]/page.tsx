"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, AlertTriangle, X } from "lucide-react";
import toast from "react-hot-toast";

interface IDeleteFournisseur {
  fournisseurId: string;
  fournisseurName?: string;
}

export default function DeleteFournisseur({
  fournisseurId,
}: IDeleteFournisseur) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handleDelete = async () => {
    try {
      setIsLoading(true);

      const response = await fetch(
        `/api/fournisseur?fournisseurId=${fournisseurId}`,
        { method: "DELETE" },
      );

      const responseData = await response.json();

      if (response.status === 200) {
        toast.success(
          responseData?.message || "Fournisseur deleted successfully",
        );
        setOpen(false);
        router.push("/fournisseurs");
        router.refresh();
      } else {
        toast.error(responseData?.message || "Something went wrong");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete fournisseur");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setOpen(true)}
        className="group relative inline-flex size-9 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-500 transition-all duration-200 hover:border-red-200 hover:bg-red-100 hover:text-red-600 hover:shadow-md hover:shadow-red-100"
      >
        <Trash2 className="size-4 transition-transform duration-200 group-hover:scale-110" />
      </button>

      {/* Backdrop + Dialog */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ animation: "fadeIn 0.15s ease-out" }}
        >
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => !isLoading && setOpen(false)}
          />

          {/* Dialog Card */}
          <div
            className="relative z-10 w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl"
            style={{ animation: "slideUp 0.2s ease-out" }}
          >
            {/* Top accent bar */}
            <div className="h-1 w-full bg-linear-to-r from-red-400 via-red-500 to-rose-500" />

            {/* Close button */}
            <button
              onClick={() => !isLoading && setOpen(false)}
              disabled={isLoading}
              className="absolute right-4 top-4 rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50"
            >
              <X className="size-4" />
            </button>

            {/* Body */}
            <div className="px-6 pb-6 pt-5">
              {/* Header */}
              <div className="mb-4 flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-50 ring-4 ring-red-50">
                  <AlertTriangle className="size-5 text-red-500" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-gray-900">
                    Delete Fournisseur
                  </h2>
                  <p className="text-xs text-gray-400">
                    This action cannot be undone
                  </p>
                </div>
              </div>

              {/* Info box */}
              <div className="mb-5 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
                <p className="text-sm text-gray-600">
                  You are about to permanently delete this fournisseur and all
                  associated data.
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => setOpen(false)}
                  disabled={isLoading}
                  className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-all duration-150 hover:border-gray-300 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isLoading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition-all duration-150 hover:bg-red-600 hover:shadow-lg hover:shadow-red-200 active:scale-95 disabled:opacity-70"
                >
                  {isLoading ? (
                    <>
                      <svg
                        className="size-4 animate-spin"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="size-4" />
                      Yes, Delete
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(16px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </>
  );
}
