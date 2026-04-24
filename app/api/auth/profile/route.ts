import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { getUserFromRequest, comparePassword, hashPassword } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { z } from "zod";

const profileSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

export async function PUT(request: NextRequest) {
  try {
    const authUser = getUserFromRequest(request);
    if (!authUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }

    const existing = await User.findOne({ email: parsed.data.email, _id: { $ne: authUser.userId } });
    if (existing) {
      return NextResponse.json({ success: false, error: "Email already in use" }, { status: 409 });
    }

    const user = await User.findByIdAndUpdate(
      authUser.userId,
      { name: parsed.data.name, email: parsed.data.email.toLowerCase() },
      { new: true }
    );

    return NextResponse.json({
      success: true,
      data: {
        user: { id: user!._id.toString(), name: user!.name, email: user!.email, currency: user!.currency, createdAt: user!.createdAt },
      },
    });
  } catch (error) {
    logger.error("Profile update error:", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
