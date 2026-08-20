import mongoose, { Schema, Document, Model } from "mongoose";
import { string } from "zod";

export interface IDebit {
  _id?: mongoose.Types.ObjectId;
  amount: number;
  fromUser: string; // debtor (who owes)
  toUser: string; // creditor (who receives)
  invoiceId?: mongoose.Types.ObjectId;
  date?: Date;
  userId: mongoose.Types.ObjectId;
  description?: string;
  status?: "PENDING" | "PAID";
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IDebitDocument extends Document {
  amount: number;
  fromUser: String;
  toUser: String;
  userId: mongoose.Types.ObjectId;
  invoiceId?: mongoose.Types.ObjectId;
  date?: Date;
  description?: string;
  status: "PENDING" | "PAID";
  createdAt?: Date;
  updatedAt?: Date;
}

const DebitSchema: Schema<IDebitDocument> = new Schema(
  {
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    fromUser: {
      type: String,
      required: true,
    },
    toUser: {
      type: String,
      required: true,
    },
    invoiceId: {
      type: Schema.Types.ObjectId,
      ref: "Invoice",
    },
    date: {
      type: Date,
      default: Date.now,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "PAID"],
      default: "PENDING",
    },
  },
  {
    timestamps: true,
  },
);

const Debit: Model<IDebitDocument> =
  mongoose.models.Debit || mongoose.model<IDebitDocument>("Debit", DebitSchema);

export default Debit;
