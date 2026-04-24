"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, User, Lock, Bell, Palette } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "@/hooks/useToast";
import api from "@/lib/axios";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
  email: z.string().email("Invalid email address"),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Must contain uppercase, lowercase, and number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<"profile" | "security" | "preferences">("profile");

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || "", email: user?.email || "" },
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onProfileSubmit = async (data: ProfileFormData) => {
    try {
      const res = await api.put("/api/auth/profile", data);
      setUser(res.data.data.user, localStorage.getItem("auth-token") || "");
      toast({ title: "Profile updated", description: "Your profile has been saved." });
    } catch {
      toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
    }
  };

  const onPasswordSubmit = async (data: PasswordFormData) => {
    try {
      await api.put("/api/auth/password", data);
      passwordForm.reset();
      toast({ title: "Password changed", description: "Your password has been updated." });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast({ title: "Error", description: error.response?.data?.error || "Failed to update password.", variant: "destructive" });
    }
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: Lock },
    { id: "preferences", label: "Preferences", icon: Palette },
  ] as const;

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500 mt-1">Manage your account settings and preferences</p>
      </div>

      {/* Tab Nav */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === id
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === "profile" && (
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Profile Information</CardTitle>
            <CardDescription>Update your name and email address</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Avatar */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
              <div className="h-16 w-16 rounded-full bg-blue-100 border-2 border-blue-200 flex items-center justify-center">
                <span className="text-blue-600 text-2xl font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="font-semibold text-slate-900">{user?.name}</p>
                <p className="text-sm text-slate-500">{user?.email}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "—"}
                </p>
              </div>
            </div>
            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input {...profileForm.register("name")} placeholder="Your full name" />
                {profileForm.formState.errors.name && (
                  <p className="text-red-500 text-xs">{profileForm.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>Email Address</Label>
                <Input {...profileForm.register("email")} type="email" placeholder="you@example.com" />
                {profileForm.formState.errors.email && (
                  <p className="text-red-500 text-xs">{profileForm.formState.errors.email.message}</p>
                )}
              </div>
              <Button
                type="submit"
                disabled={profileForm.formState.isSubmitting}
                className="bg-blue-600 hover:bg-blue-500"
              >
                {profileForm.formState.isSubmitting ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
                ) : "Save Changes"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Security Tab */}
      {activeTab === "security" && (
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Change Password</CardTitle>
            <CardDescription>Use a strong password to keep your account secure</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Current Password</Label>
                <Input
                  {...passwordForm.register("currentPassword")}
                  type="password"
                  placeholder="Enter current password"
                />
                {passwordForm.formState.errors.currentPassword && (
                  <p className="text-red-500 text-xs">{passwordForm.formState.errors.currentPassword.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>New Password</Label>
                <Input
                  {...passwordForm.register("newPassword")}
                  type="password"
                  placeholder="Min. 8 characters"
                />
                {passwordForm.formState.errors.newPassword && (
                  <p className="text-red-500 text-xs">{passwordForm.formState.errors.newPassword.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>Confirm New Password</Label>
                <Input
                  {...passwordForm.register("confirmPassword")}
                  type="password"
                  placeholder="Re-enter new password"
                />
                {passwordForm.formState.errors.confirmPassword && (
                  <p className="text-red-500 text-xs">{passwordForm.formState.errors.confirmPassword.message}</p>
                )}
              </div>
              <Button
                type="submit"
                disabled={passwordForm.formState.isSubmitting}
                className="bg-blue-600 hover:bg-blue-500"
              >
                {passwordForm.formState.isSubmitting ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Updating...</>
                ) : "Update Password"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Preferences Tab */}
      {activeTab === "preferences" && (
        <div className="space-y-4">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Display Preferences</CardTitle>
              <CardDescription>Customize how ExpenseFlow looks and behaves</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <div>
                  <p className="text-sm font-medium text-slate-800">Currency</p>
                  <p className="text-xs text-slate-500">Default currency for display</p>
                </div>
                <span className="text-sm font-semibold text-slate-700 bg-slate-100 px-3 py-1 rounded-md">USD ($)</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <div>
                  <p className="text-sm font-medium text-slate-800">Notifications</p>
                  <p className="text-xs text-slate-500">Budget alerts and reminders</p>
                </div>
                <Bell className="h-4 w-4 text-slate-400" />
              </div>
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-slate-800">Theme</p>
                  <p className="text-xs text-slate-500">Light / Dark mode</p>
                </div>
                <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-md">Light</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base text-red-600">Danger Zone</CardTitle>
              <CardDescription>Irreversible actions — proceed with caution</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-slate-800">Delete Account</p>
                  <p className="text-xs text-slate-500">Permanently delete your account and all data</p>
                </div>
                <Button
                  variant="outline"
                  className="border-red-200 text-red-600 hover:bg-red-50 text-xs"
                  onClick={() => toast({ title: "Not implemented", description: "Contact support to delete your account.", variant: "destructive" })}
                >
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
