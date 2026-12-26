'use client'

import { useState, useActionState, useEffect } from 'react'
import { editAnggota, resetPinAnggota } from './actions'
import { Pencil, X, Save, Loader2, KeyRound, CheckCircle2 } from 'lucide-react'

type AnggotaProps = {
  id: string
  nomor_anggota: string | null
  nama_lengkap: string
  dusun: string | null
}

export default function EditAnggotaModal({ anggota }: { anggota: AnggotaProps }) {
  const [open, setOpen] = useState(false)
  const [state, formAction, isPending] = useActionState(editAnggota, {})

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
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-semibold transition"
        title="Edit data atau reset PIN"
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
                Edit Anggota: {anggota.nama_lengkap}
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Form Edit Identitas */}
              <form action={formAction} className="space-y-3">
                <input type="hidden" name="anggota_id" value={anggota.id} />

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nomor Anggota
                  </label>
                  <input
                    name="nomor_anggota"
                    type="text"
                    required
                    defaultValue={anggota.nomor_anggota ?? ''}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-red-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    name="nama_lengkap"
                    type="text"
                    required
                    defaultValue={anggota.nama_lengkap}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Dusun
                  </label>
                  <input
                    name="dusun"
                    type="text"
                    defaultValue={anggota.dusun ?? ''}
                    placeholder="Contoh: Dusun Pahing"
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

                <div className="flex justify-end gap-2 pt-1">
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

              {/* Form Reset PIN Cepat */}
              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                  Reset PIN Anggota (Jika Lupa / Salah Input)
                </p>
                <form
                  action={async (fd) => {
                    await resetPinAnggota(fd)
                    setOpen(false)
                  }}
                  className="flex items-center gap-2"
                >
                  <input type="hidden" name="anggota_id" value={anggota.id} />
                  <input
                    name="pin_baru"
                    type="text"
                    maxLength={6}
                    pattern="\d{6}"
                    defaultValue="123456"
                    placeholder="6 digit PIN"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-mono focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold whitespace-nowrap"
                  >
                    Reset PIN
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}