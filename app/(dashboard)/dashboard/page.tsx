"use client";
import { useEffect } from "react";
import { TrendingUp, TrendingDown, DollarSign, Receipt, Plus, ArrowRight } from "lucide-react";
import Link from "next/link";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer, Legend,
} from "recharts";
import { useExpenseStore } from "@/store/expenseStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate, CATEGORY_COLORS, EXPENSE_CATEGORIES } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

function StatCard({
  title, value, subtitle, icon: Icon, trend, color,
}: {
  title: string; value: string; subtitle: string;
  icon: React.ElementType; trend?: "up" | "down" | "neutral"; color: string;
}) {
  return (
    <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm text-slate-500 font-medium">{title}</p>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
          <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${color}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
        {trend && (
          <div className={`flex items-center gap-1 mt-3 text-xs font-medium ${trend === "up" ? "text-red-500" : trend === "down" ? "text-green-500" : "text-slate-400"}`}>
            {trend === "up" ? <TrendingUp className="h-3 w-3" /> : trend === "down" ? <TrendingDown className="h-3 w-3" /> : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { stats, fetchStats, isLoading } = useExpenseStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const getCategoryLabel = (value: string) =>
    EXPENSE_CATEGORIES.find((c) => c.value === value)?.label || value;

  const pieData = stats?.categoryBreakdown?.slice(0, 5).map((c) => ({
    name: getCategoryLabel(c.category),
    value: c.amount,
    color: CATEGORY_COLORS[c.category] || "#94a3b8",
  })) || [];

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {greeting()}, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-slate-500 mt-1">Here&apos;s your financial overview for this month.</p>
        </div>
        <Link href="/expenses">
          <Button className="bg-blue-600 hover:bg-blue-500 gap-2 shadow-lg shadow-blue-500/20">
            <Plus className="h-4 w-4" /> Add Expense
          </Button>
        </Link>
      </div>

      {/* Stat Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="border-slate-200">
              <CardContent className="p-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-24" />
                  <div className="h-8 bg-slate-200 rounded w-32" />
                  <div className="h-3 bg-slate-200 rounded w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total Spent"
            value={formatCurrency(stats?.totalAmount || 0)}
            subtitle="This month"
            icon={DollarSign}
            color="bg-blue-500"
          />
          <StatCard
            title="Transactions"
            value={String(stats?.totalExpenses || 0)}
            subtitle="This month"
            icon={Receipt}
            color="bg-indigo-500"
          />
          <StatCard
            title="Daily Average"
            value={formatCurrency(stats?.avgDaily || 0)}
            subtitle="Per day this month"
            icon={TrendingUp}
            color="bg-violet-500"
          />
          <StatCard
            title="Top Category"
            value={getCategoryLabel(stats?.topCategory || "N/A").split(" ").slice(1).join(" ") || "N/A"}
            subtitle="Highest spending"
            icon={TrendingDown}
            color="bg-rose-500"
          />
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Area Chart */}
        <Card className="xl:col-span-2 border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-900">Monthly Spending</CardTitle>
            <CardDescription>Your expense trend over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={stats?.monthlyData || []} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  contentStyle={{ background: "#1e293b", border: "none", borderRadius: "8px", color: "#f8fafc" }}
                  formatter={(value: number) => [formatCurrency(value), "Spent"]}
                />
                <Area type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-900">By Category</CardTitle>
            <CardDescription>This month&apos;s breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "#1e293b", border: "none", borderRadius: "8px", color: "#f8fafc" }}
                    formatter={(value: number) => [formatCurrency(value)]}
                  />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-slate-600">{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-60 text-slate-400 text-sm">
                No data yet this month
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Expenses */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-slate-900">Recent Expenses</CardTitle>
            <CardDescription>Your latest transactions</CardDescription>
          </div>
          <Link href="/expenses">
            <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 gap-1 text-xs">
              View all <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {stats?.recentExpenses?.length ? (
            <div className="space-y-3">
              {stats.recentExpenses.map((expense) => {
                const catLabel = getCategoryLabel(expense.category);
                const emoji = catLabel.split(" ")[0];
                return (
                  <div key={expense._id} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
                    <div className="flex items-center gap-3">
                      <div
                        className="h-9 w-9 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
                        style={{ background: `${CATEGORY_COLORS[expense.category]}20` }}
                      >
                        {emoji}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-800">{expense.title}</p>
                        <p className="text-xs text-slate-400">{formatDate(expense.date)}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      -{formatCurrency(expense.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400">
              <Receipt className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No expenses yet. Add your first one!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
