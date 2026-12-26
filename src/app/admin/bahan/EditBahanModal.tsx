'use client'

import { useState, useActionState, useEffect } from 'react'
import { editBahanRat } from './actions'
import { Pencil, X, Save, Loader2, CheckCircle2 } from 'lucide-react'

type BahanProps = {
  id: string
  kategori: string
  judul: string
  deskripsi: string | null
  file_url: string
  urutan: number
}

export default function EditBahanModal({ bahan }: { bahan: BahanProps }) {
  const [open, setOpen] = useState(false)
  const [state, formAction, isPending] = useActionState(editBahanRat, {})

  useEffect(() => {
    if (state.success) {
      const t = setTimeout(() => setOpen(false), 900)
      return () => clearTimeout(t)
    }
  }, [state.success])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 px-3 py-1.5 text-xs font-semibold transition"
        title="Edit dokumen"
      >
        <Pencil className="w-3.5 h-3.5" />
        Edit
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            {/* Header */}
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Edit Dokumen RAT
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Edit */}
            <form action={formAction} className="p-5 space-y-3">
              <input type="hidden" name="id" value={bahan.id} />

              <div className="grid grid-cols-3 gap-2.5">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kategori
                  </label>
                  <select
                    name="kategori"
                    defaultValue={bahan.kategori}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
                  >
                    <option value="Laporan">Laporan</option>
                    <option value="Tata Tertib">Tata Tertib</option>
                    <option value="Pengawas">Pengawas</option>
                    <option value="Rencana Kerja">Rencana Kerja</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Urutan
                  </label>
                  <input
                    name="urutan"
                    type="number"
                    min={1}
                    defaultValue={bahan.urutan}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Judul Dokumen
                </label>
                <input
                  name="judul"
                  type="text"
                  required
                  defaultValue={bahan.judul}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Deskripsi (Opsional)
                </label>
                <input
                  name="deskripsi"
                  type="text"
                  defaultValue={bahan.deskripsi ?? ''}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Link File PDF
                </label>
                <input
                  name="file_url"
                  type="url"
                  required
                  defaultValue={bahan.file_url}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>

              {state.error && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {state.error}
                </p>
              )}
              {state.success && (
                <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {state.success}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-60"
                >
                  {isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}