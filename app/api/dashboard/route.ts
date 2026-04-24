import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Expense from "@/models/Expense";
import { getUserFromRequest } from "@/lib/auth";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [allExpenses, monthlyAgg, categoryAgg, recentExpenses] = await Promise.all([
      Expense.find({ userId: user.userId, date: { $gte: startOfMonth } }),
      // Monthly totals for last 6 months
      Expense.aggregate([
        { $match: { userId: user.userId, date: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: "$date" }, month: { $month: "$date" } },
            amount: { $sum: "$amount" },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
      // Category breakdown for current month
      Expense.aggregate([
        { $match: { userId: user.userId, date: { $gte: startOfMonth } } },
        {
          $group: {
            _id: "$category",
            amount: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { amount: -1 } },
      ]),
      // Recent expenses
      Expense.find({ userId: user.userId }).sort({ date: -1 }).limit(5).lean(),
    ]);

    const totalAmount = allExpenses.reduce((sum, e) => sum + e.amount, 0);
    const daysInMonth = now.getDate();
    const avgDaily = totalAmount / daysInMonth;

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyData = monthlyAgg.map((m) => ({
      month: monthNames[m._id.month - 1],
      amount: m.amount,
    }));

    const grandTotal = categoryAgg.reduce((sum, c) => sum + c.amount, 0);
    const categoryBreakdown = categoryAgg.map((c) => ({
      category: c._id,
      amount: c.amount,
      count: c.count,
      percentage: grandTotal > 0 ? Math.round((c.amount / grandTotal) * 100) : 0,
    }));

    const topCategory = categoryBreakdown[0]?.category || "N/A";

    return NextResponse.json({
      success: true,
      data: {
        totalExpenses: allExpenses.length,
        totalAmount,
        avgDaily,
        topCategory,
        monthlyData,
        categoryBreakdown,
        recentExpenses,
      },
    });
  } catch (error) {
    logger.error("Dashboard stats error:", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
