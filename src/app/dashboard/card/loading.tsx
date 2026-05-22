export default function CardLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin h-8 w-8 border-2 border-[var(--theme-primary)] border-t-transparent rounded-full" />
    </div>
  );
}
