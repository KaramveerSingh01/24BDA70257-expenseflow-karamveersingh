"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, Loader2, Filter, Search, X } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { expenseSchema, ExpenseFormData } from "@/lib/validations";
import { formatCurrency, formatDate, EXPENSE_CATEGORIES, CATEGORY_COLORS } from "@/lib/utils";
import { Expense } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/useToast";

function ExpenseModal({
  open, onClose, expense,
}: {
  open: boolean; onClose: () => void; expense?: Expense | null;
}) {
  const { addExpense, updateExpense } = useExpenseStore();
  const isEdit = !!expense;

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      title: "", amount: 0, category: "other",
      date: new Date().toISOString().split("T")[0],
      description: "", paymentMethod: "cash",
    },
  });

  useEffect(() => {
    if (expense) {
      reset({
        title: expense.title,
        amount: expense.amount,
        category: expense.category,
        date: new Date(expense.date).toISOString().split("T")[0],
        description: expense.description || "",
        paymentMethod: expense.paymentMethod || "cash",
      });
    } else {
      reset({ title: "", amount: 0, category: "other", date: new Date().toISOString().split("T")[0], description: "", paymentMethod: "cash" });
    }
  }, [expense, reset]);

  const onSubmit = async (data: ExpenseFormData) => {
    try {
      if (isEdit && expense) {
        await updateExpense(expense._id, data);
        toast({ title: "Expense updated", description: `"${data.title}" updated successfully` });
      } else {
        await addExpense(data);
        toast({ title: "Expense added", description: `"${data.title}" added successfully` });
      }
      onClose();
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-lg shadow-2xl border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-lg">{isEdit ? "Edit Expense" : "Add Expense"}</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}><X className="h-4 w-4" /></Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1.5">
                <Label>Title *</Label>
                <Input placeholder="e.g. Grocery shopping" {...register("title")} />
                {errors.title && <p className="text-red-500 text-xs">{errors.title.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Amount ($) *</Label>
                <Input type="number" step="0.01" placeholder="0.00"
                  {...register("amount", { valueAsNumber: true })} />
                {errors.amount && <p className="text-red-500 text-xs">{errors.amount.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Date *</Label>
                <Input type="date" {...register("date")} />
                {errors.date && <p className="text-red-500 text-xs">{errors.date.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Category *</Label>
                <Select
                  value={watch("category")}
                  onValueChange={(v) => setValue("category", v as ExpenseFormData["category"])}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPENSE_CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && <p className="text-red-500 text-xs">{errors.category.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Payment Method</Label>
                <Select
                  value={watch("paymentMethod") || "cash"}
                  onValueChange={(v) => setValue("paymentMethod", v as ExpenseFormData["paymentMethod"])}
                >
                  <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
                  <SelectContent>
                    {[["cash","💵 Cash"],["card","💳 Card"],["upi","📱 UPI"],["netbanking","🏦 Net Banking"],["other","📦 Other"]].map(([v,l]) => (
                      <SelectItem key={v} value={v}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label>Description (optional)</Label>
                <Input placeholder="Add a note..." {...register("description")} />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
              <Button type="submit" disabled={isSubmitting} className="flex-1 bg-blue-600 hover:bg-blue-500">
                {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : isEdit ? "Update" : "Add Expense"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ExpensesPage() {
  const { expenses, total, currentPage, totalPages, isLoading, fetchExpenses, deleteExpense } = useExpenseStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchExpenses(1, categoryFilter !== "all" ? categoryFilter : undefined);
  }, [fetchExpenses, categoryFilter]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    try {
      await deleteExpense(id);
      toast({ title: "Deleted", description: `"${title}" removed` });
    } catch {
      toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    }
  };

  const filtered = expenses.filter((e) =>
    e.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Expenses</h1>
          <p className="text-slate-500 mt-1">{total} total transactions</p>
        </div>
        <Button
          onClick={() => { setEditExpense(null); setModalOpen(true); }}
          className="bg-blue-600 hover:bg-blue-500 gap-2 shadow-lg shadow-blue-500/20"
        >
          <Plus className="h-4 w-4" /> Add Expense
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-slate-200">
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search expenses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400 flex-shrink-0" />
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {EXPENSE_CATEGORIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <p className="text-4xl mb-3">💸</p>
              <p className="font-medium">No expenses found</p>
              <p className="text-sm mt-1">Try adjusting your filters or add a new expense</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    {["Expense", "Category", "Date", "Payment", "Amount", ""].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((expense) => {
                    const catLabel = EXPENSE_CATEGORIES.find(c => c.value === expense.category)?.label || expense.category;
                    return (
                      <tr key={expense._id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <div>
                            <p className="text-sm font-medium text-slate-800">{expense.title}</p>
                            {expense.description && <p className="text-xs text-slate-400 truncate max-w-[180px]">{expense.description}</p>}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium"
                            style={{ background: `${CATEGORY_COLORS[expense.category]}20`, color: CATEGORY_COLORS[expense.category] }}
                          >
                            {catLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">{formatDate(expense.date)}</td>
                        <td className="px-4 py-3 text-sm text-slate-500 capitalize">{expense.paymentMethod || "—"}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-slate-900 whitespace-nowrap">
                          {formatCurrency(expense.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost" size="icon"
                              className="h-8 w-8 text-slate-400 hover:text-blue-600"
                              onClick={() => { setEditExpense(expense); setModalOpen(true); }}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost" size="icon"
                              className="h-8 w-8 text-slate-400 hover:text-red-600"
                              onClick={() => handleDelete(expense._id, expense.title)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
              <p className="text-xs text-slate-500">Page {currentPage} of {totalPages}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={currentPage <= 1}
                  onClick={() => fetchExpenses(currentPage - 1, categoryFilter !== "all" ? categoryFilter : undefined)}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" disabled={currentPage >= totalPages}
                  onClick={() => fetchExpenses(currentPage + 1, categoryFilter !== "all" ? categoryFilter : undefined)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <ExpenseModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditExpense(null); }}
        expense={editExpense}
      />
    </div>
  );
}
