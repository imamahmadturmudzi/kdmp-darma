import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import TambahBahanForm from './TambahBahanForm'
import EditBahanModal from './EditBahanModal'
import { hapusBahanRat } from './actions'
import { FileText, ExternalLink, Trash2 } from 'lucide-react'

export default async function AdminBahanPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!adminProfile || adminProfile.role !== 'admin_utama') {
    redirect('/anggota')
  }

  const { data: rat } = await supabase
    .from('rat')
    .select('id, tahun_buku')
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
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Bahan & Dokumen RAT</h1>
        <p className="text-sm text-slate-500">
          Kelola tautan PDF resmi (Tata Tertib, LPJ, Laporan Pengawas, RK/RAPB) agar dapat diunduh anggota.
        </p>
      </div>

      {rat ? (
        <TambahBahanForm
          ratId={rat.id}
          nextUrut={(bahanList?.length ?? 0) + 1}
        />
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-800">
          Belum ada jadwal RAT aktif. Buat dulu di menu Pengaturan RAT.
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        <div className="px-5 py-3.5 text-sm font-bold text-slate-900">
          Daftar Dokumen Terbit ({bahanList?.length ?? 0})
        </div>

        {bahanList && bahanList.length > 0 ? (
          bahanList.map((b) => (
            <div
              key={b.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-red-700 bg-red-50 px-2 py-0.5 rounded-full">
                    {b.kategori}
                  </span>
                  <p className="text-sm font-bold text-slate-900 mt-1 truncate">
                    {b.urutan}. {b.judul}
                  </p>
                  {b.deskripsi && (
                    <p className="text-xs text-slate-500 truncate">{b.deskripsi}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={b.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Buka
                </a>
                <EditBahanModal
                  bahan={{
                    id: b.id,
                    kategori: b.kategori,
                    judul: b.judul,
                    deskripsi: b.deskripsi,
                    file_url: b.file_url,
                    urutan: b.urutan,
                  }}
                />
                <form action={hapusBahanRat}>
                  <input type="hidden" name="id" value={b.id} />
                  <button
                    type="submit"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                    title="Hapus dokumen"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          ))
        ) : (
          <p className="p-8 text-center text-xs text-slate-400">
            Belum ada dokumen yang ditambahkan.
          </p>
        )}
      </div>
    </div>
  )
}