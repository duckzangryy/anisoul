import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-8 mt-auto">
      <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--theme-muted)]">
        <p>
          <span className="text-[var(--theme-primary)]">✦</span> AniSoul — your anime identity capsule
        </p>
        <div className="flex gap-6">
          <Link href="/explore" className="hover:text-[var(--theme-text)] transition">
            Explore
          </Link>
          <Link href="/trending" className="hover:text-[var(--theme-text)] transition">
            Trending
          </Link>
        </div>
      </div>
    </footer>
  );
}
