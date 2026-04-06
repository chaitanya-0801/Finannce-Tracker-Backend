import mongoose from "mongoose";

const FinanceProfileSchema = new mongoose.Schema(
  {
    income: { type: Number, default: 0 },
    expenses: { type: Number, default: 0 },
    balance: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const FinanceProfileModel = mongoose.model(
  "FinanceProfile",
  FinanceProfileSchema,
);

export default FinanceProfileModel;
