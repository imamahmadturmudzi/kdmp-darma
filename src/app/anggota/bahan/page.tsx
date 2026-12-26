import { createClient } from '@/lib/supabase/server'
import { FileText, ExternalLink, BookOpen, CheckCircle2 } from 'lucide-react'

export default async function AnggotaBahanPage() {
  const supabase = await createClient()

  const { data: rat } = await supabase
    .from('rat')
    .select('id, tahun_buku, rat_ke, tempat, status')
    .order('tahun_buku', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data: bahanList } = rat
    ? await supabase
        .from('bahan_rat')
        .select('*')
        .eq('rat_id', rat.id)
        .order('urutan', { ascending: true })
    : { data: [] }

  return (
    <div className="space-y-4 p-4 md:p-0 max-w-4xl">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-start gap-4">
        <div className="h-11 w-11 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
          <BookOpen className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-900">
            Bahan & Laporan RAT {rat?.tahun_buku ?? ''}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
            Pelajari dokumen resmi koperasi sebelum menghadiri rapat agar usulan dan keputusan saat sidang lebih tepat sasaran.
          </p>
        </div>
      </div>

      {/* Daftar Dokumen Asli */}
      {bahanList && bahanList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {bahanList.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between gap-3 hover:border-red-200 transition"
            >
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-red-700 bg-red-50 px-2 py-0.5 rounded-full">
                      {item.kategori}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700">
                      <CheckCircle2 className="w-3 h-3" /> Tersedia
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-slate-900 mt-1.5 leading-snug">
                    {item.judul}
                  </h2>
                  {item.deskripsi && (
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {item.deskripsi}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-[11px] font-medium text-slate-400">
                  Dokumen Resmi RAT
                </span>
                <a
                  href={item.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 text-xs font-semibold transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Buka / Unduh PDF
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
          Dokumen bahan RAT belum diunggah oleh Pengurus.
        </div>
      )}
    </div>
  )
}