"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Compass, TrendingUp, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { cn } from "@/lib/utils/cn";

const links = [
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/trending", label: "Trending", icon: TrendingUp },
];

interface NavbarProps {
  user?: { username?: string } | null;
}

export function Navbar({ user }: NavbarProps) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[var(--theme-bg)]/80 backdrop-blur-xl"
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl" aria-hidden>
            ✦
          </span>
          <span className="font-bold bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)] bg-clip-text text-transparent">
            AniSoul
          </span>
        </Link>

        <div className="hidden sm:flex items-center gap-6">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-1.5 text-sm text-[var(--theme-muted)] hover:text-[var(--theme-primary)] transition-colors"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {user?.username ? (
            <>
              <Link href="/dashboard">
                <Button variant="glass" size="sm">
                  <User className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/auth/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link href="/auth/signup">
                <Button variant="primary" size="sm">
                  <Sparkles className="h-4 w-4" />
                  Create Soul
                </Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      <div className="flex sm:hidden justify-center gap-4 pb-2 px-4 border-t border-white/5 sm:border-0">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={cn("text-xs text-[var(--theme-muted)] py-1")}
          >
            {label}
          </Link>
        ))}
      </div>
    </motion.header>
  );
}
