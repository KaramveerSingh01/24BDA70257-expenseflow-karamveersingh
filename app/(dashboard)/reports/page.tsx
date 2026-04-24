"use client";
import { useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer, Legend,
} from "recharts";
import { useExpenseStore } from "@/store/expenseStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatCurrency, CATEGORY_COLORS, EXPENSE_CATEGORIES } from "@/lib/utils";

export default function ReportsPage() {
  const { stats, fetchStats, isLoading } = useExpenseStore();

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const getCategoryLabel = (value: string) =>
    EXPENSE_CATEGORIES.find((c) => c.value === value)?.label || value;

  const pieData = stats?.categoryBreakdown?.map((c) => ({
    name: getCategoryLabel(c.category),
    value: c.amount,
    color: CATEGORY_COLORS[c.category] || "#94a3b8",
  })) || [];

  const barData = stats?.categoryBreakdown?.map((c) => ({
    name: getCategoryLabel(c.category).split(" ").slice(1).join(" "),
    amount: c.amount,
    count: c.count,
    fill: CATEGORY_COLORS[c.category] || "#94a3b8",
  })) || [];

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <p className="text-slate-500 mt-1">Visual breakdown of your spending patterns</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="border-slate-200 h-72 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border-slate-200">
              <CardContent className="p-5 text-center">
                <p className="text-3xl font-bold text-blue-600">{formatCurrency(stats?.totalAmount || 0)}</p>
                <p className="text-sm text-slate-500 mt-1">Total this month</p>
              </CardContent>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="p-5 text-center">
                <p className="text-3xl font-bold text-indigo-600">{stats?.totalExpenses || 0}</p>
                <p className="text-sm text-slate-500 mt-1">Transactions</p>
              </CardContent>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="p-5 text-center">
                <p className="text-3xl font-bold text-violet-600">{formatCurrency(stats?.avgDaily || 0)}</p>
                <p className="text-sm text-slate-500 mt-1">Daily average</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Bar Chart - Category Spending */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Spending by Category</CardTitle>
                <CardDescription>Amount spent per category this month</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={barData} margin={{ top: 5, right: 5, left: 0, bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} angle={-35} textAnchor="end" axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      contentStyle={{ background: "#1e293b", border: "none", borderRadius: "8px", color: "#f8fafc" }}
                      formatter={(v: number) => [formatCurrency(v), "Spent"]}
                    />
                    <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                      {barData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Pie Chart */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Category Distribution</CardTitle>
                <CardDescription>Percentage breakdown of spending</CardDescription>
              </CardHeader>
              <CardContent>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} paddingAngle={3} dataKey="value" label={({ percentage }: { percentage: number }) => `${percentage}%`}>
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: "#1e293b", border: "none", borderRadius: "8px", color: "#f8fafc" }}
                        formatter={(v: number) => [formatCurrency(v)]}
                      />
                      <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-slate-600">{v}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-64 text-slate-400 text-sm">No data yet</div>
                )}
              </CardContent>
            </Card>

            {/* Monthly Trend */}
            <Card className="xl:col-span-2 border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold">6-Month Trend</CardTitle>
                <CardDescription>Monthly spending over the past 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={stats?.monthlyData || []} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      contentStyle={{ background: "#1e293b", border: "none", borderRadius: "8px", color: "#f8fafc" }}
                      formatter={(v: number) => [formatCurrency(v), "Spent"]}
                    />
                    <Bar dataKey="amount" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Category Breakdown Table */}
            <Card className="xl:col-span-2 border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Category Details</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Category</th>
                      <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Transactions</th>
                      <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Total</th>
                      <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats?.categoryBreakdown?.map((c) => (
                      <tr key={c.category} className="hover:bg-slate-50">
                        <td className="px-6 py-3">
                          <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
                            <span className="h-3 w-3 rounded-full flex-shrink-0" style={{ background: CATEGORY_COLORS[c.category] }} />
                            {getCategoryLabel(c.category)}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-right text-sm text-slate-600">{c.count}</td>
                        <td className="px-6 py-3 text-right text-sm font-semibold text-slate-900">{formatCurrency(c.amount)}</td>
                        <td className="px-6 py-3 text-right">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                            {c.percentage}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
