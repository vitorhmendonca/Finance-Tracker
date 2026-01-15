import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { User, Moon, Sun, Bell, Shield, LogOut, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTheme } from "@/components/theme/ThemeProvider";

export default function Settings() {
    const { theme, toggleTheme } = useTheme();
    const [notifications, setNotifications] = useState(true);

    const { data: user } = useQuery({
        queryKey: ["currentUser"],
        queryFn: () => base44.auth.me(),
    });

    const handleLogout = () => {
        base44.auth.logout();
    };

    const getInitials = (name) => {
        if (!name) return "U";
        return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="max-w-2xl mx-auto p-6 lg:p-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Settings</h1>
                    <p className="text-slate-500 mt-1">Manage your account preferences</p>
                </div>

                {/* Profile Section */}
                <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-6">
                    <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-4">Profile</h2>
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarFallback className="bg-slate-900 text-white text-lg font-semibold">
                                {getInitials(user?.full_name)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <p className="text-lg font-semibold text-slate-900">{user?.full_name || "User"}</p>
                            <p className="text-slate-500">{user?.email}</p>
                        </div>
                        <Button variant="outline" className="rounded-xl">
                            Edit
                        </Button>
                    </div>
                </div>

                {/* Preferences */}
                <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-6">
                    <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-4">Preferences</h2>

                    <div className="space-y-4">
                        {/* Dark Mode */}
                        <div className="flex items-center justify-between py-2">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700">
                                    {theme === "dark" ? <Moon className="w-5 h-5 text-slate-600 dark:text-slate-300" /> : <Sun className="w-5 h-5 text-slate-600" />}
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900 dark:text-slate-100">Dark Mode</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">Switch to dark theme</p>
                                </div>
                            </div>
                            <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
                        </div>

                        <Separator />

                        {/* Notifications */}
                        <div className="flex items-center justify-between py-2">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-slate-100">
                                    <Bell className="w-5 h-5 text-slate-600" />
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900">Notifications</p>
                                    <p className="text-sm text-slate-500">Get spending alerts</p>
                                </div>
                            </div>
                            <Switch checked={notifications} onCheckedChange={setNotifications} />
                        </div>
                    </div>
                </div>

                {/* Security */}
                <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-6">
                    <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-4">Security</h2>

                    <button className="w-full flex items-center justify-between py-3 hover:bg-slate-50 -mx-3 px-3 rounded-xl transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-slate-100">
                                <Shield className="w-5 h-5 text-slate-600" />
                            </div>
                            <div className="text-left">
                                <p className="font-medium text-slate-900">Change Password</p>
                                <p className="text-sm text-slate-500">Update your password</p>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-400" />
                    </button>
                </div>

                {/* Data & Privacy */}
                <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-6">
                    <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-4">Data & Privacy</h2>

                    <div className="space-y-2">
                        <button className="w-full flex items-center justify-between py-3 hover:bg-slate-50 -mx-3 px-3 rounded-xl transition-colors">
                            <div className="text-left">
                                <p className="font-medium text-slate-900">Export Data</p>
                                <p className="text-sm text-slate-500">Download all your transactions</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-400" />
                        </button>

                        <button className="w-full flex items-center justify-between py-3 hover:bg-slate-50 -mx-3 px-3 rounded-xl transition-colors">
                            <div className="text-left">
                                <p className="font-medium text-slate-900">Privacy Policy</p>
                                <p className="text-sm text-slate-500">How we handle your data</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-400" />
                        </button>
                    </div>
                </div>

                {/* Logout */}
                <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full h-12 rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                >
                    <LogOut className="w-4 h-4 mr-2" />
                    Log Out
                </Button>

                {/* Version */}
                <p className="text-center text-sm text-slate-400 mt-8">
                    Finance Tracker v1.0.0
                </p>
            </div>
        </div>
    );
}