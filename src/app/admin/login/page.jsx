"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, EyeSlash, LockKey } from "@phosphor-icons/react";

export default function AdminLoginPage() {
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/admin/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || "Login failed.");
                setLoading(false);
                return;
            }

            router.push("/admin");
            router.refresh();
        } catch {
            setError("Unable to reach server.");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col justify-center items-center px-6 py-12">
            <div className="w-full max-w-md">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-xs text-secondaryWhite hover:text-primaryYellow mb-6 transition-colors"
                >
                    <ArrowLeft size={14} />
                    Back to Kayfolios
                </Link>

                <div className="bg-surface border-2 border-primaryWhite p-6 sm:p-8 shadow-brutal-yellow">
                    <div className="flex items-center gap-2.5 mb-2">
                        <span className="p-2 bg-primaryYellow text-background">
                            <LockKey size={18} weight="bold" />
                        </span>
                        <div>
                            <span className="text-[11px] uppercase tracking-wider text-primaryYellow font-bold block">
                                Kayfolios Studio
                            </span>
                            <h1 className="text-xl font-bold text-primaryWhite">Admin Login</h1>
                        </div>
                    </div>

                    <p className="text-xs text-secondaryWhite mt-3 mb-6 leading-relaxed">
                        Sign in to write, edit, and publish blog articles directly from the
                        dashboard.
                    </p>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div>
                            <label
                                htmlFor="admin-password"
                                className="block text-xs font-semibold text-primaryWhite mb-2"
                            >
                                Admin Password
                            </label>
                            <div className="relative">
                                <input
                                    id="admin-password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoFocus
                                    placeholder="Enter admin password..."
                                    className="w-full bg-surfaceDark text-primaryWhite text-sm px-3.5 py-2.5 pr-10 border-2 border-primaryWhite/40 focus:border-primaryYellow focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label="Toggle visibility"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondaryWhite hover:text-primaryYellow"
                                >
                                    {showPassword ? <EyeSlash size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <p className="text-xs text-red-400 bg-red-950/40 border border-red-400/50 px-3 py-2">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-1 w-full py-2.5 px-4 bg-primaryYellow text-background font-bold text-sm border-2 border-primaryYellow shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform duration-150 disabled:opacity-60"
                        >
                            {loading ? "Verifying..." : "Sign In to Dashboard"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
