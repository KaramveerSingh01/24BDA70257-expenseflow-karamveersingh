import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { hashPassword, generateToken } from "@/lib/auth";
import { signupSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const parsed = signupSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;

    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    // Hash password & create user
    const hashedPassword = await hashPassword(password);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    logger.info(`New user registered: ${email}`);

    const response = NextResponse.json(
      {
        success: true,
        data: {
          user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            currency: user.currency,
            createdAt: user.createdAt,
          },
          token,
        },
        message: "Account created successfully",
      },
      { status: 201 }
    );

    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return response;
  } catch (error) {
    logger.error("Signup error:", error);

    const message = error instanceof Error ? error.message : "Internal server error";
    const authMessage =
      message.includes("bad auth") ||
      message.includes("authentication failed") ||
      message.includes("placeholder password")
        ? "Database authentication failed. Please check your MONGODB_URI in .env.local and replace the placeholder password with the correct one."
        : "Internal server error";

    return NextResponse.json(
      { success: false, error: authMessage },
      { status: 500 }
    );
  }
}
