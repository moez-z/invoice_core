"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CalendarIcon, Plus, Trash2 } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

import { DebitSchemaZod, MultiDebitSchemaZod } from "@/lib/zodSchema";

type DebitFormData = z.infer<typeof DebitSchemaZod>;
type MultiDebitFormData = z.infer<typeof MultiDebitSchemaZod>;

interface ICreateEditDebit {
  debitId?: string;
}

export default function CreateEditDebit({ debitId }: ICreateEditDebit) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    getValues,
    control,
    reset,
  } = useForm<MultiDebitFormData>({
    resolver: zodResolver(MultiDebitSchemaZod),
    defaultValues: {
      debits: [
        {
          amount: 0,
          fromUser: "",
          toUser: "",
          date: undefined,
          description: "",
          status: "PENDING",
        },
      ],
    },
  });

  // Fetch existing debit data if editing
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/debit?debitId=${debitId}`);
      const responseData = await response.json();

      if (response.status === 200) {
        const debitData = responseData.data;
        reset({
          debits: Array.isArray(debitData)
            ? debitData.map((d: any) => ({
                ...d,
                date: d.date ? new Date(d.date) : undefined,
              }))
            : [
                {
                  ...debitData,
                  date: debitData.date ? new Date(debitData.date) : undefined,
                },
              ],
        });
      }
    } catch (error) {
      console.error("Error fetching debit:", error);
      toast.error("Failed to load debit data");
    } finally {
      setIsLoading(false);
    }
  };

  // Edit mode effect
  useEffect(() => {
    if (debitId) {
      fetchData();
    }
  }, [debitId]);

  // Field array for dynamic debits
  const { fields, append, remove } = useFieldArray({
    control,
    name: "debits",
  });

  // Add new debit form
  const handleAddDebit = (e?: React.MouseEvent) => {
    e?.preventDefault();
    append({
      amount: 0,
      fromUser: "",
      toUser: "",
      date: undefined,
      description: "",
      status: "PENDING",
    });
  };

  // Remove debit form
  const handleRemoveDebit = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    } else {
      toast.error("At least one debit is required");
    }
  };

  // Handle individual debit save
  const handleSaveDebit = async (index: number) => {
    const debit = getValues(`debits.${index}`);

    // Validate single debit
    const result = DebitSchemaZod.safeParse(debit);
    if (!result.success) {
      const issues = result.error.issues;
      issues.forEach((issue) => {
        toast.error(`${issue.path.join(".")}: ${issue.message}`);
      });
      return;
    }

    setIsLoading(true);

    //for create debit
    if (!debitId) {
      try {
        const response = await fetch("/api/debit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(debit),
        });

        const responseData = await response.json();

        if (response.status === 200) {
          toast.success(responseData?.message || "Debit created successfully");
          // Reset the specific form after successful creation
          setValue(`debits.${index}`, {
            amount: 0,
            fromUser: "",
            toUser: "",
            date: undefined,
            description: "",
            status: "PENDING",
          });
        } else {
          toast.error(responseData?.message || "Something went wrong");
        }
      } catch (error) {
        console.log(error);
        toast.error("Failed to create debit");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    //for edit debit
    try {
      const response = await fetch("/api/debit", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          debitId,
          ...debit,
        }),
      });

      const responseData = await response.json();

      if (response.status === 200) {
        toast.success(responseData?.message || "Debit updated successfully");
        router.push("/debts");
      } else {
        toast.error(responseData?.message || "Something went wrong");
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to update debit");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle save all debits (bulk creation)
  const onSubmit = async (data: MultiDebitFormData) => {
    setIsLoading(true);

    //for create debits (bulk)
    if (!debitId) {
      try {
        const response = await fetch("/api/debit", {
          method: "PATCH", // Changed from "POST"
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data.debits),
        });

        const responseData = await response.json();

        if (response.status === 200) {
          toast.success(
            responseData?.message || "All debits created successfully",
          );
          router.push("/debts");
        } else {
          toast.error(responseData?.message || "Something went wrong");
        }
      } catch (error) {
        console.log(error);
        toast.error("Failed to create debits");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    //for edit debit (single)
    try {
      const response = await fetch("/api/debit", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          debitId,
          ...data.debits[0],
        }),
      });

      const responseData = await response.json();

      if (response.status === 200) {
        toast.success(responseData?.message || "Debit updated successfully");
        router.push("/debts");
      } else {
        toast.error(responseData?.message || "Something went wrong");
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to update debit");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="relative border rounded-lg p-6 bg-card shadow-sm"
        >
          {/* Remove button for additional forms */}
          {fields.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => handleRemoveDebit(index)}
              disabled={isLoading}
            >
              <Trash2 className="size-4" />
            </Button>
          )}

          {/* Form Header */}
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">
              Debit #{index + 1}
            </span>
          </div>

          <div className="grid py-4 gap-4 lg:gap-6">
            <div className="grid grid-cols-2 gap-4 lg:gap-6">
              <div className="grid gap-4">
                {/* Date Field */}
                <div className="grid gap-2">
                  <Label>Date</Label>
                  <div className="grid">
                    <div className="flex items-center">
                      <div className="min-w-9 min-h-9 text-center border h-full flex justify-center items-center bg-neutral-100 rounded-l-md">
                        <CalendarIcon className="size-4" />
                      </div>
                      <Popover>
                        <PopoverTrigger className="w-full" asChild>
                          <Button
                            type="button"
                            variant={"outline"}
                            className={cn(
                              "pl-3 text-left font-normal",
                              !watch(`debits.${index}.date`) &&
                                "text-muted-foreground",
                              "justify-start font-normal rounded-l-none flex-1 w-full",
                            )}
                            disabled={isLoading}
                          >
                            {watch(`debits.${index}.date`) ? (
                              format(
                                watch(`debits.${index}.date`) as Date,
                                "PPP",
                              )
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent>
                          <Calendar
                            mode="single"
                            selected={watch(`debits.${index}.date`)}
                            onSelect={(date) => {
                              setValue(`debits.${index}.date`, date as Date, {
                                shouldValidate: true,
                              });
                            }}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
                            }
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                  {errors.debits?.[index]?.date && (
                    <p className="text-xs text-red-500">
                      {errors.debits[index]?.date?.message}
                    </p>
                  )}
                </div>

                {/* Amount Field */}
                <div className="grid gap-2">
                  <Label>Amount</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Enter amount"
                    {...register(`debits.${index}.amount`, {
                      valueAsNumber: true,
                    })}
                    disabled={isLoading}
                  />
                  {errors.debits?.[index]?.amount && (
                    <p className="text-xs text-red-500">
                      {errors.debits[index]?.amount?.message}
                    </p>
                  )}
                </div>

                {/* FromUser/ToUser Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>From (Debtor) :</Label>
                    <Input
                      type="text"
                      placeholder="Who owes..."
                      {...register(`debits.${index}.fromUser`)}
                      disabled={isLoading}
                    />
                    {errors.debits?.[index]?.fromUser && (
                      <p className="text-xs text-red-500">
                        {errors.debits[index]?.fromUser?.message}
                      </p>
                    )}
                  </div>
                  <div className="grid gap-2">
                    <Label>To (Creditor) :</Label>
                    <Input
                      type="text"
                      placeholder="Who receives..."
                      {...register(`debits.${index}.toUser`)}
                      disabled={isLoading}
                    />
                    {errors.debits?.[index]?.toUser && (
                      <p className="text-xs text-red-500">
                        {errors.debits[index]?.toUser?.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Description Field */}
                <div className="grid gap-2">
                  <Label>Description</Label>
                  <Textarea
                    disabled={isLoading}
                    placeholder="Enter description..."
                    {...register(`debits.${index}.description`)}
                  />
                  {errors.debits?.[index]?.description && (
                    <p className="text-xs text-red-500">
                      {errors.debits[index]?.description?.message}
                    </p>
                  )}
                </div>

                {/* Status Field (optional - shown only in edit mode or as select) */}
                {debitId && (
                  <div className="grid gap-2">
                    <Label>Status</Label>
                    <select
                      {...register(`debits.${index}.status`)}
                      disabled={isLoading}
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="PAID">Paid</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Individual Save Button */}
            <div className="flex justify-end pt-4 border-t">
              <Button
                type="button"
                onClick={() => handleSaveDebit(index)}
                disabled={isLoading}
                className="min-w-30"
              >
                {isLoading
                  ? "Saving..."
                  : debitId
                    ? "Update Debit"
                    : "Save Debit"}
              </Button>
            </div>
          </div>
        </div>
      ))}

      {/* Add Another Debit Button */}
      <Button
        type="button"
        variant="outline"
        onClick={handleAddDebit}
        disabled={isLoading}
        className="w-full py-6 border-dashed hover:border-solid hover:bg-accent"
      >
        <Plus className="mr-2 size-4" />
        Add Another Debt
      </Button>

      {/* Submit All Button (for bulk save) */}
      {!debitId && fields.length > 1 && (
        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? "Please wait..." : `Save All Debts (${fields.length})`}
        </Button>
      )}

      {/* Single submit button for edit mode */}
      {debitId && (
        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? "Please wait..." : "Update Debt"}
        </Button>
      )}
    </form>
  );
}
