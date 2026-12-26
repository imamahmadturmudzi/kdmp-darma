export default function AnggotaLoading() {
  return (
    <div className="space-y-5 animate-pulse">
      {/* Kartu Sapaan / Ringkasan Anggota */}
      <div className="rounded-2xl bg-gradient-to-r from-red-700/80 to-red-600/80 p-5 sm:p-6 space-y-3 shadow-sm">
        <div className="h-4 w-28 rounded bg-white/30" />
        <div className="h-7 w-56 rounded-lg bg-white/40" />
        <div className="h-3.5 w-40 rounded bg-white/25" />
      </div>

      {/* Kartu Info Simpanan / SHU */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-red-100 p-5 space-y-3 shadow-sm"
          >
            <div className="h-3.5 w-28 rounded bg-slate-200" />
            <div className="h-7 w-36 rounded-lg bg-slate-200" />
            <div className="h-3 w-44 rounded bg-slate-100" />
          </div>
        ))}
      </div>

      {/* Daftar Menu / Aktivitas */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 shadow-sm">
        <div className="h-5 w-36 rounded bg-slate-200 mb-4" />
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex items-center gap-3 p-3 rounded-xl bg-slate-50"
          >
            <div className="h-10 w-10 rounded-xl bg-red-100 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 rounded bg-slate-200" />
              <div className="h-3 w-1/3 rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}