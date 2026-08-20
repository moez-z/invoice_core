"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, User, Phone, MapPin, Hash } from "lucide-react";
import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import {
  FournisseurSchemaZod,
  MultiFournisseurSchemaZod,
} from "@/lib/zodSchema";

type FournisseurFormData = z.infer<typeof FournisseurSchemaZod>;
type MultiFournisseurFormData = z.infer<typeof MultiFournisseurSchemaZod>;

// ─── Props ───────────────────────────────────────────────────────────────────

interface ICreateEditFournisseur {
  fournisseurId?: string;
}

export default function CreateEditFournisseur({
  fournisseurId,
}: ICreateEditFournisseur) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
    control,
    reset,
  } = useForm<MultiFournisseurFormData>({
    resolver: zodResolver(MultiFournisseurSchemaZod),
    defaultValues: {
      fournisseurs: [
        {
          full_name: "",
          code: undefined,
          telephone: "",
          address: "",
        },
      ],
    },
  });

  // ─── Fetch existing data if editing ────────────────────────────────────────

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/fournisseur?fournisseurId=${fournisseurId}`,
      );
      const responseData = await response.json();

      if (response.status === 200) {
        const data = responseData.data;
        reset({
          fournisseurs: Array.isArray(data) ? data : [{ ...data }],
        });
      }
    } catch (error) {
      console.error("Error fetching fournisseur:", error);
      toast.error("Failed to load fournisseur data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (fournisseurId) {
      fetchData();
    }
  }, [fournisseurId]);

  // ─── Field Array ───────────────────────────────────────────────────────────

  const { fields, append, remove } = useFieldArray({
    control,
    name: "fournisseurs",
  });

  const handleAddFournisseur = (e?: React.MouseEvent) => {
    e?.preventDefault();
    append({
      full_name: "",
      code: undefined as any,
      telephone: "",
      address: "",
    });
  };

  const handleRemoveFournisseur = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    } else {
      toast.error("At least one fournisseur is required");
    }
  };

  // ─── Save Single ───────────────────────────────────────────────────────────

  const handleSaveFournisseur = async (index: number) => {
    const fournisseur = getValues(`fournisseurs.${index}`);

    const result = FournisseurSchemaZod.safeParse(fournisseur);
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        toast.error(`${issue.path.join(".")}: ${issue.message}`);
      });
      return;
    }

    setIsLoading(true);

    // Create
    if (!fournisseurId) {
      try {
        const response = await fetch("/api/fournisseur", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(fournisseur),
        });

        const responseData = await response.json();

        if (response.status === 200) {
          toast.success(
            responseData?.message || "Fournisseur created successfully",
          );
        } else {
          toast.error(responseData?.message || "Something went wrong");
        }
      } catch (error) {
        console.log(error);
        toast.error("Failed to create fournisseur");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Edit
    try {
      const response = await fetch("/api/fournisseur", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fournisseurId, ...fournisseur }),
      });

      const responseData = await response.json();

      if (response.status === 200) {
        toast.success(
          responseData?.message || "Fournisseur updated successfully",
        );
        router.push("/fournisseurs");
      } else {
        toast.error(responseData?.message || "Something went wrong");
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to update fournisseur");
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Save All (bulk) ───────────────────────────────────────────────────────

  const onSubmit = async (data: MultiFournisseurFormData) => {
    setIsLoading(true);

    // Bulk create
    if (!fournisseurId) {
      try {
        const response = await fetch("/api/fournisseur", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data.fournisseurs),
        });

        const responseData = await response.json();

        if (response.status === 200) {
          toast.success(
            responseData?.message || "All fournisseurs created successfully",
          );
          router.push("/fournisseurs");
        } else {
          toast.error(responseData?.message || "Something went wrong");
        }
      } catch (error) {
        console.log(error);
        toast.error("Failed to create fournisseurs");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Single edit via submit
    try {
      const response = await fetch("/api/fournisseur", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fournisseurId,
          ...data.fournisseurs[0],
        }),
      });

      const responseData = await response.json();

      if (response.status === 200) {
        toast.success(
          responseData?.message || "Fournisseur updated successfully",
        );
        router.push("/fournisseurs");
      } else {
        toast.error(responseData?.message || "Something went wrong");
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to update fournisseur");
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="relative border rounded-lg p-6 bg-card shadow-sm"
        >
          {/* Remove button */}
          {fields.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => handleRemoveFournisseur(index)}
              disabled={isLoading}
            >
              <Trash2 className="size-4" />
            </Button>
          )}

          {/* Form Header */}
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">
              Fournisseur #{index + 1}
            </span>
          </div>

          <div className="grid py-4 gap-4 lg:gap-6">
            <div className="grid grid-cols-1 gap-4 lg:gap-6 md:grid-cols-2">
              {/* Full Name */}
              <div className="grid gap-2">
                <Label>Full Name</Label>
                <div className="flex items-center">
                  <div className="min-w-9 min-h-9 text-center border h-full flex justify-center items-center bg-neutral-100 rounded-l-md">
                    <User className="size-4" />
                  </div>
                  <Input
                    type="text"
                    placeholder="Enter full name"
                    className="rounded-l-none"
                    {...register(`fournisseurs.${index}.full_name`)}
                    disabled={isLoading}
                  />
                </div>
                {errors.fournisseurs?.[index]?.full_name && (
                  <p className="text-xs text-red-500">
                    {errors.fournisseurs[index]?.full_name?.message}
                  </p>
                )}
              </div>

              {/* Code */}
              <div className="grid gap-2">
                <Label>Code</Label>
                <div className="flex items-center">
                  <div className="min-w-9 min-h-9 text-center border h-full flex justify-center items-center bg-neutral-100 rounded-l-md">
                    <Hash className="size-4" />
                  </div>
                  <Input
                    type="number"
                    placeholder="Enter code"
                    className="rounded-l-none"
                    {...register(`fournisseurs.${index}.code`, {
                      valueAsNumber: true,
                    })}
                    disabled={isLoading}
                  />
                </div>
                {errors.fournisseurs?.[index]?.code && (
                  <p className="text-xs text-red-500">
                    {errors.fournisseurs[index]?.code?.message}
                  </p>
                )}
              </div>

              {/* Telephone */}
              <div className="grid gap-2">
                <Label>Telephone</Label>
                <div className="flex items-center">
                  <div className="min-w-9 min-h-9 text-center border h-full flex justify-center items-center bg-neutral-100 rounded-l-md">
                    <Phone className="size-4" />
                  </div>
                  <Input
                    type="text"
                    placeholder="Enter telephone"
                    className="rounded-l-none"
                    {...register(`fournisseurs.${index}.telephone`)}
                    disabled={isLoading}
                  />
                </div>
                {errors.fournisseurs?.[index]?.telephone && (
                  <p className="text-xs text-red-500">
                    {errors.fournisseurs[index]?.telephone?.message}
                  </p>
                )}
              </div>

              {/* Address */}
              <div className="grid gap-2">
                <Label>Address</Label>
                <div className="flex items-start">
                  <div className="min-w-9 min-h-9 text-center border h-9 flex justify-center items-center bg-neutral-100 rounded-l-md">
                    <MapPin className="size-4" />
                  </div>
                  <Textarea
                    placeholder="Enter address"
                    className="rounded-l-none resize-none"
                    rows={3}
                    {...register(`fournisseurs.${index}.address`)}
                    disabled={isLoading}
                  />
                </div>
                {errors.fournisseurs?.[index]?.address && (
                  <p className="text-xs text-red-500">
                    {errors.fournisseurs[index]?.address?.message}
                  </p>
                )}
              </div>
            </div>

            {/* Individual Save Button */}
            <div className="flex justify-end pt-4 border-t">
              <Button
                type="button"
                onClick={() => handleSaveFournisseur(index)}
                disabled={isLoading}
                className="min-w-30"
              >
                {isLoading
                  ? "Saving..."
                  : fournisseurId
                    ? "Update Fournisseur"
                    : "Save Fournisseur"}
              </Button>
            </div>
          </div>
        </div>
      ))}

      {/* Add Another Button */}
      {!fournisseurId && (
        <Button
          type="button"
          variant="outline"
          onClick={handleAddFournisseur}
          disabled={isLoading}
          className="w-full py-6 border-dashed hover:border-solid hover:bg-accent"
        >
          <Plus className="mr-2 size-4" />
          Add Another Fournisseur
        </Button>
      )}

      {/* Bulk Save Button */}
      {!fournisseurId && fields.length > 1 && (
        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading
            ? "Please wait..."
            : `Save All Fournisseurs (${fields.length})`}
        </Button>
      )}

      {/* Edit mode submit */}
      {fournisseurId && (
        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? "Please wait..." : "Update Fournisseur"}
        </Button>
      )}
    </form>
  );
}
