import mongoose, { Document, Schema, Model } from "mongoose";

export interface IExpense extends Document {
  userId: string;
  title: string;
  amount: number;
  category: string;
  date: Date;
  description?: string;
  paymentMethod?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title must be less than 100 characters"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "food",
        "transport",
        "shopping",
        "entertainment",
        "health",
        "utilities",
        "education",
        "travel",
        "housing",
        "other",
      ],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
    },
    description: {
      type: String,
      maxlength: [500, "Description must be less than 500 characters"],
      default: "",
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "upi", "netbanking", "other"],
      default: "cash",
    },
  },
  { timestamps: true }
);

const Expense: Model<IExpense> =
  mongoose.models.Expense ||
  mongoose.model<IExpense>("Expense", ExpenseSchema);

export default Expense;
