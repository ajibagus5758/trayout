export default function AdminDashboard() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Admin Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-4">
          <div className="text-sm text-gray-500">Total Tryout</div>
          <div className="mt-1 text-2xl font-semibold">—</div>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <div className="text-sm text-gray-500">Bank Soal</div>
          <div className="mt-1 text-2xl font-semibold">—</div>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <div className="text-sm text-gray-500">Peserta Aktif</div>
          <div className="mt-1 text-2xl font-semibold">—</div>
        </div>
      </div>
      <div className="rounded-lg border bg-white p-4">
        <div className="text-sm text-gray-500 mb-2">Aktivitas Terakhir</div>
        <ul className="text-sm list-disc ml-5 space-y-1">
          <li>Contoh aktivitas admin</li>
          <li>—</li>
        </ul>
      </div>
    </div>
  )
}
