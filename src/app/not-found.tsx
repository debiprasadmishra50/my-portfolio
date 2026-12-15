import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-4xl font-bold text-blue-700">Page not found</h1>
      <p className="text-muted">The page you are looking for does not exist.</p>
      <Link href="/" className="rounded-full bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700">
        Back to home
      </Link>
    </main>
  );
}
