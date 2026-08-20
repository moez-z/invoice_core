import mongoose from "mongoose";

export interface IFournisseur {
  _id?: mongoose.Types.ObjectId;
  full_name: string;
  code: number | null;
  telephone?: string;
  address: string;
  address2?: string;
  address3?: string;
  userId: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const fournisseurSchema = new mongoose.Schema<IFournisseur>(
  {
    full_name: { type: String, required: true },
    code: { type: Number, required: true,  },
    telephone: { type: String, default: null },
    address: { type: String, default: null },
    address2: { type: String, default: null },
    address3: { type: String, default: null },
    userId: { type: mongoose.Schema.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
  },
);

const fournisseurModel =
  mongoose.models.fournisseur ||
  mongoose.model("fournisseur", fournisseurSchema);

export default fournisseurModel;
