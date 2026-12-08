import { Suspense } from 'react';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <h1 className="text-3xl font-bold tracking-tight">HealthGrid BD</h1>
      <p className="mt-2 text-muted">Bangladesh Unified Healthcare Operating System</p>
      <div className="mt-6 flex gap-4">
        <Link
          href="/login"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          Login
        </Link>
        <Link
          href="/admin"
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-100"
        >
          Admin
        </Link>
      </div>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </main>
  );
}

function Footer() {
  return (
    <p className="mt-12 text-xs text-gray-500">
      MIT licensed · Self + AI + Open Source · v0.1.0
    </p>
  );
}
