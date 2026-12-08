export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      <aside className="w-56 border-r border-gray-200 p-4 text-sm">
        <p className="mb-4 text-xs uppercase text-gray-500">Admin</p>
        <nav className="space-y-1">
          <p className="rounded-md px-2 py-1.5 hover:bg-gray-100"><a href="/admin">Dashboard</a></p>
          <p className="rounded-md px-2 py-1.5 hover:bg-gray-100"><a href="/admin/facilities">Facilities</a></p>
          <p className="rounded-md px-2 py-1.5 hover:bg-gray-100"><a href="/admin/users">Users</a></p>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
