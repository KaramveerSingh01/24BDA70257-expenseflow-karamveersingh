import { z } from "zod";

// Auth Schemas
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z
  .object({
    name: z
      .string()
      .min(1, "Full name is required")
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name must be less than 50 characters"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email address"),
    password: z
      .string()
      .min(1, "Password is required")
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number"
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// Expense Schemas
export const expenseSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must be less than 100 characters"),
  amount: z
    .number({ invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than 0")
    .max(1000000, "Amount is too large"),
  category: z.enum([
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
  ]),
  date: z.string().min(1, "Date is required"),
  description: z.string().max(500, "Description must be less than 500 characters").optional(),
  paymentMethod: z.enum(["cash", "card", "upi", "netbanking", "other"]).optional(),
});

export const budgetSchema = z.object({
  category: z.string().min(1, "Category is required"),
  limit: z
    .number({ invalid_type_error: "Limit must be a number" })
    .positive("Limit must be greater than 0"),
  month: z.string().min(1, "Month is required"),
  year: z.number().int().min(2020).max(2100),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type SignupFormData = z.infer<typeof signupSchema>;
export type ExpenseFormData = z.infer<typeof expenseSchema>;
export type BudgetFormData = z.infer<typeof budgetSchema>;
