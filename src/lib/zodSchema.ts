import z from "zod";

export const onboardingSchema = z.object({
  firstName: z
    .string()
    .min(3, { message: "First name is required" })
    .max(50, { message: "First Name max 50 character" }),
  lastName: z
    .string()
    .min(3, { message: "First name is required" })
    .max(50, { message: "First Name max 50 character" }),
  currency: z.string({ message: "Select currency" }).optional(),
});

export const InvoiceSchemaZod = z.object({
  invoice_no: z.string().min(1, { message: "invoice no. required" }),
  invoice_date: z.date({ message: "Invoice date is required" }),
  due_date: z.date({ message: "invoice due date" }),
  currency: z.string().min(1, { message: "Currency is required" }).optional(),
  from: z.object({
    name: z
      .string()
      .min(3, { message: "name is required" })
      .max(100, { message: "name is max 100 character" }),
    email: z.string().email({ message: "email is required" }),
    address1: z.string().min(5, { message: "Address is required" }),
    address2: z.string().optional(),
    address3: z.string().optional(),
  }),

  to: z.object({
    full_name: z.string().min(1, "Supplier name is required"),
    code: z.number({ message: "Supplier code is required" }),
    telephone: z.string().optional(),
    address: z.string().optional(),
  }),

  items: z.array(
    z.object({
      item_name: z
        .string()
        .min(3, { message: "item name is required" })
        .max(100, { message: "Max character will be 100" }),
      quantity: z.number().min(0, { message: "Quantity can't be negative" }),
      price: z.number().min(0, { message: "price can't be negative" }),
      total: z.number().min(0, { message: "total can't be negative" }),
    }),
  ),

  sub_total: z.number(),
  discount: z.number(),

  tax_percentage: z.number(),

  total: z.number(),

  notes: z.string().optional(),

  // status: z.enum(["PAID","UNPAID","CANCEL"]),
});

export const DebitSchemaZod = z.object({
  amount: z.number().min(0.01, { message: "Amount must be greater than 0" }),
  fromUser: z
    .string()
    .min(3, { message: "From user is required" })
    .max(100, { message: "From user max 100 characters" }),
  toUser: z
    .string()
    .min(3, { message: "To user is required" })
    .max(100, { message: "To user max 100 characters" }),
  date: z.date({ message: "Date is required" }).optional(),
  description: z
    .string()
    .max(500, { message: "Description max 500 characters" })
    .optional(),
  status: z.enum(["PENDING", "PAID"]).optional(),
});

// Schema for the form containing multiple debits
export const MultiDebitSchemaZod = z.object({
  debits: z
    .array(DebitSchemaZod)
    .min(1, { message: "At least one debit is required" }),
});

export const FournisseurSchemaZod = z.object({
  full_name: z.string().min(1, "Full name is required"),
  code: z
    .number({ message: "Code must be a number" })
    .min(1, "Code is required"),
  telephone: z.string().optional(),
  address: z.string().optional(),
});

export const MultiFournisseurSchemaZod = z.object({
  fournisseurs: z.array(FournisseurSchemaZod),
});

export const invoiceSchema = z.object({
  to: z.object({
    full_name: z.string().min(1, "Supplier name is required"),
    code: z.number({ message: "Supplier code is required" }),
    telephone: z.string().optional(),
    address: z.string().optional(),
  }),
});
