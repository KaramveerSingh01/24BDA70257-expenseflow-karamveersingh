import { create } from "zustand";
import { Expense, DashboardStats } from "@/types";
import api from "@/lib/axios";

interface ExpenseState {
  expenses: Expense[];
  stats: DashboardStats | null;
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  total: number;
  fetchExpenses: (page?: number, category?: string) => Promise<void>;
  addExpense: (data: Partial<Expense>) => Promise<void>;
  updateExpense: (id: string, data: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  fetchStats: () => Promise<void>;
  clearError: () => void;
}

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  stats: null,
  isLoading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  total: 0,

  fetchExpenses: async (page = 1, category?: string) => {
    set({ isLoading: true, error: null });
    try {
      const params: Record<string, unknown> = { page, limit: 10 };
      if (category) params.category = category;
      const res = await api.get("/api/expenses", { params });
      set({
        expenses: res.data.data.expenses,
        currentPage: res.data.data.page,
        totalPages: res.data.data.totalPages,
        total: res.data.data.total,
        isLoading: false,
      });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      set({ error: error.response?.data?.error || "Failed to fetch expenses", isLoading: false });
    }
  },

  addExpense: async (data) => {
    set({ isLoading: true, error: null });
    try {
      await api.post("/api/expenses", data);
      await get().fetchExpenses();
      await get().fetchStats();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      set({ error: error.response?.data?.error || "Failed to add expense", isLoading: false });
      throw err;
    }
  },

  updateExpense: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      await api.put(`/api/expenses/${id}`, data);
      await get().fetchExpenses(get().currentPage);
      await get().fetchStats();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      set({ error: error.response?.data?.error || "Failed to update expense", isLoading: false });
      throw err;
    }
  },

  deleteExpense: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/api/expenses/${id}`);
      await get().fetchExpenses(get().currentPage);
      await get().fetchStats();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      set({ error: error.response?.data?.error || "Failed to delete expense", isLoading: false });
      throw err;
    }
  },

  fetchStats: async () => {
    try {
      const res = await api.get("/api/dashboard");
      set({ stats: res.data.data });
    } catch {
      // silently fail for stats
    }
  },

  clearError: () => set({ error: null }),
}));
