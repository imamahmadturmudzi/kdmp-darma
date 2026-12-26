export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Judul */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-2">
          <div className="h-6 w-48 rounded-lg bg-slate-200" />
          <div className="h-4 w-72 rounded-md bg-slate-100" />
        </div>
        <div className="h-9 w-32 rounded-xl bg-red-100" />
      </div>

      {/* Kartu Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-24 rounded bg-slate-200" />
              <div className="h-8 w-8 rounded-lg bg-red-50" />
            </div>
            <div className="h-7 w-28 rounded-lg bg-slate-200" />
            <div className="h-3 w-36 rounded bg-slate-100" />
          </div>
        ))}
      </div>

      {/* Area Tabel / Konten Utama */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-red-700/40 via-red-500/40 to-red-200/40" />
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="h-5 w-40 rounded bg-slate-200" />
          <div className="h-8 w-28 rounded-lg bg-slate-100" />
        </div>
        <div className="p-5 space-y-3">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="flex items-center justify-between gap-4 py-2">
              <div className="h-4 w-1/3 rounded bg-slate-200" />
              <div className="h-4 w-1/4 rounded bg-slate-100" />
              <div className="h-4 w-1/5 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}