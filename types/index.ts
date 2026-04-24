export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  currency: string;
  createdAt: string;
}

export interface Expense {
  _id: string;
  userId: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  description?: string;
  paymentMethod?: PaymentMethod;
  createdAt: string;
  updatedAt: string;
}

export type ExpenseCategory =
  | "food"
  | "transport"
  | "shopping"
  | "entertainment"
  | "health"
  | "utilities"
  | "education"
  | "travel"
  | "housing"
  | "other";

export type PaymentMethod = "cash" | "card" | "upi" | "netbanking" | "other";

export interface DashboardStats {
  totalExpenses: number;
  totalAmount: number;
  avgDaily: number;
  topCategory: string;
  monthlyData: MonthlyData[];
  categoryBreakdown: CategoryData[];
  recentExpenses: Expense[];
}

export interface MonthlyData {
  month: string;
  amount: number;
}

export interface CategoryData {
  category: string;
  amount: number;
  count: number;
  percentage: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface PaginatedExpenses {
  expenses: Expense[];
  total: number;
  page: number;
  totalPages: number;
}
