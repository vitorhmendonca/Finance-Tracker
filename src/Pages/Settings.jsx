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
        <div className="min-h-screen bg-background">
            <div className="max-w-2xl mx-auto p-6 lg:p-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Settings</h1>
                    <p className="text-muted-foreground mt-1">Manage your account preferences</p>
                </div>

                {/* Profile Section */}
                <div className="bg-card rounded-2xl border border-border p-6 mb-6">
                    <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-4">Profile</h2>
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                                {getInitials(user?.full_name)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <p className="text-lg font-semibold text-foreground">{user?.full_name || "User"}</p>
                            <p className="text-muted-foreground">{user?.email}</p>
                        </div>
                        <Button variant="outline" className="rounded-xl border-border text-foreground hover:bg-accent">
                            Edit
                        </Button>
                    </div>
                </div>

                {/* Preferences */}
                <div className="bg-card rounded-2xl border border-border p-6 mb-6">
                    <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-4">Preferences</h2>

                    <div className="space-y-4">
                        {/* Dark Mode */}
                        <div className="flex items-center justify-between py-2">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-accent">
                                    {theme === "dark" ? <Moon className="w-5 h-5 text-foreground" /> : <Sun className="w-5 h-5 text-foreground" />}
                                </div>
                                <div>
                                    <p className="font-medium text-foreground">Dark Mode</p>
                                    <p className="text-sm text-muted-foreground">Switch to dark theme</p>
                                </div>
                            </div>
                            <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
                        </div>

                        <Separator className="bg-border" />

                        {/* Notifications */}
                        <div className="flex items-center justify-between py-2">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-accent">
                                    <Bell className="w-5 h-5 text-foreground" />
                                </div>
                                <div>
                                    <p className="font-medium text-foreground">Notifications</p>
                                    <p className="text-sm text-muted-foreground">Get spending alerts</p>
                                </div>
                            </div>
                            <Switch checked={notifications} onCheckedChange={setNotifications} />
                        </div>
                    </div>
                </div>

                {/* Security */}
                <div className="bg-card rounded-2xl border border-border p-6 mb-6">
                    <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-4">Security</h2>

                    <button className="w-full flex items-center justify-between py-3 hover:bg-accent -mx-3 px-3 rounded-xl transition-colors text-foreground">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-accent">
                                <Shield className="w-5 h-5 text-foreground" />
                            </div>
                            <div className="text-left">
                                <p className="font-medium text-foreground">Change Password</p>
                                <p className="text-sm text-muted-foreground">Update your password</p>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </button>
                </div>

                {/* Data & Privacy */}
                <div className="bg-card rounded-2xl border border-border p-6 mb-6">
                    <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-4">Data & Privacy</h2>

                    <div className="space-y-2">
                        <button className="w-full flex items-center justify-between py-3 hover:bg-accent -mx-3 px-3 rounded-xl transition-colors text-foreground">
                            <div className="text-left">
                                <p className="font-medium text-foreground">Export Data</p>
                                <p className="text-sm text-muted-foreground">Download all your transactions</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-muted-foreground" />
                        </button>

                        <button className="w-full flex items-center justify-between py-3 hover:bg-accent -mx-3 px-3 rounded-xl transition-colors text-foreground">
                            <div className="text-left">
                                <p className="font-medium text-foreground">Privacy Policy</p>
                                <p className="text-sm text-muted-foreground">How we handle your data</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-muted-foreground" />
                        </button>
                    </div>
                </div>

                {/* Logout */}
                <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full h-12 rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-900/50 dark:hover:bg-rose-950/20"
                >
                    <LogOut className="w-4 h-4 mr-2" />
                    Log Out
                </Button>

                {/* Version */}
                <p className="text-center text-sm text-muted-foreground mt-8">
                    Finance Tracker v1.0.0
                </p>
            </div>
        </div>
    );
}