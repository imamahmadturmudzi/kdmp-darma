'use client'

import { useActionState, useEffect, useRef } from 'react'
import { tambahBahanRat } from './actions'
import { Plus, Loader2, CheckCircle2 } from 'lucide-react'

export default function TambahBahanForm({
  ratId,
  nextUrut,
}: {
  ratId: string
  nextUrut: number
}) {
  const [state, formAction, isPending] = useActionState(tambahBahanRat, {})
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.success) formRef.current?.reset()
  }, [state.success])

  return (
    <form
      ref={formRef}
      action={formAction}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3"
    >
      <input type="hidden" name="rat_id" value={ratId} />
      <p className="text-sm font-bold text-slate-900">Tambah Dokumen / Bahan RAT</p>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Urutan
          </label>
          <input
            name="urutan"
            type="number"
            min={1}
            defaultValue={nextUrut}
            required
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Kategori
          </label>
          <select
            name="kategori"
            defaultValue="Laporan"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
          >
            <option value="Sidang">Sidang / Tatib</option>
            <option value="Laporan">Laporan (LPJ)</option>
            <option value="Pengawasan">Pengawasan</option>
            <option value="Perencanaan">RK & RAPB</option>
            <option value="Lampiran">Lampiran Lain</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Judul Dokumen
          </label>
          <input
            name="judul"
            type="text"
            required
            placeholder="Contoh: LPJ Pengurus Tahun Buku 2026"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Link PDF (Google Drive / URL Publik)
          </label>
          <input
            name="file_url"
            type="url"
            required
            placeholder="https://drive.google.com/file/d/..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Deskripsi Singkat (Opsional)
          </label>
          <input
            name="deskripsi"
            type="text"
            placeholder="Ringkasan kegiatan usaha & neraca"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
          />
        </div>
      </div>

      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state.success && (
        <p className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5" /> {state.success}
        </p>
      )}

      <div className="pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 transition disabled:opacity-60"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Simpan Dokumen
        </button>
      </div>
    </form>
  )
}