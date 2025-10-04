export default function Home() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Selamat datang di Tryout Pro</h1>
      <p className="text-sm text-gray-600">Latihan ujian online dengan bank soal & mesin ujian yang stabil.</p>
      <div className="space-x-2">
        <a className="btn btn-primary" href="/login">Mulai</a>
        <a className="btn" href="/dashboard">Dashboard</a>
      </div>
    </div>
  )
}
