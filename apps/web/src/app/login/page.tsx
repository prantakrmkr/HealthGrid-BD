export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <form className="w-full max-w-sm space-y-4 rounded-lg border border-gray-200 p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Sign in</h1>
        <label className="block">
          <span className="text-sm text-gray-700">Email</span>
          <input type="email" name="email" required className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2" />
        </label>
        <label className="block">
          <span className="text-sm text-gray-700">Password</span>
          <input type="password" name="password" required className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2" />
        </label>
        <button type="submit" className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500">
          Sign in
        </button>
      </form>
    </main>
  );
}
