"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import Link from "next/link";
import React, { useState } from "react";

export default function SignIn() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return setError("Email is required");
    if (!password) return setError("Password is required");

    setLoading(true);
    const res = await signIn(email, password);
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      router.push("/");
    }
  }

  return (
    <div className="w-md border rounded-xl p-5 flex flex-col gap-3">
      <div className="space-y-2">
        <p className="text-center text-2xl">Sign In</p>
        <p className="text-xs text-muted-foreground text-center">
          Use your email and password to log in
        </p>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              placeholder="Enter email"
              type="email"
              id="email"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              placeholder="**********"
              type="password"
              id="password"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="text-xs text-red-500 text-center">{error}</p>}
          <Button disabled={loading} type="submit">
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </div>
      </form>
      <div className="text-center text-xs text-muted-foreground">
        Don't have an account?{" "}
        <Link
          href="/auth/register"
          className="text-foreground hover:underline font-semibold"
        >
          Sign up
        </Link>
      </div>
    </div>
  );
}
