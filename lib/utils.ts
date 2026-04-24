import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

export function getMonthYear(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
  }).format(new Date(date));
}

export const EXPENSE_CATEGORIES = [
  { value: "food", label: "🍔 Food & Dining" },
  { value: "transport", label: "🚗 Transport" },
  { value: "shopping", label: "🛍️ Shopping" },
  { value: "entertainment", label: "🎬 Entertainment" },
  { value: "health", label: "💊 Health & Medical" },
  { value: "utilities", label: "💡 Utilities" },
  { value: "education", label: "📚 Education" },
  { value: "travel", label: "✈️ Travel" },
  { value: "housing", label: "🏠 Housing" },
  { value: "other", label: "📦 Other" },
] as const;

export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number]["value"];

export const CATEGORY_COLORS: Record<string, string> = {
  food: "#f97316",
  transport: "#3b82f6",
  shopping: "#ec4899",
  entertainment: "#8b5cf6",
  health: "#10b981",
  utilities: "#f59e0b",
  education: "#06b6d4",
  travel: "#84cc16",
  housing: "#6366f1",
  other: "#94a3b8",
};
