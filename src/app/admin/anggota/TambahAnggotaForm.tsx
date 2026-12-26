'use client'

import { useActionState } from 'react'
import { tambahAnggota } from './actions'
import { Loader2, UserPlus } from 'lucide-react'

export default function TambahAnggotaForm() {
  const [state, formAction, isPending] = useActionState(tambahAnggota, {})

  return (
    <form
      action={formAction}
      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
    >
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <UserPlus className="w-4 h-4 text-red-600" />
        Tambah Anggota Baru
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            No. Anggota
          </label>
          <input
            name="nomor_anggota"
            type="text"
            required
            placeholder="Contoh: 0001"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20"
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
            placeholder="Sesuai KTP"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Dusun / RT-RW (Opsional)
          </label>
          <input
            name="dusun"
            type="text"
            placeholder="Dusun Pahing"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            PIN Awal (6 Angka)
          </label>
          <input
            name="pin"
            type="text"
            inputMode="numeric"
            maxLength={6}
            defaultValue="123456"
            required
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tracking-widest focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20"
          />
        </div>
      </div>

      {state.error && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
          {state.success}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-700 to-red-600 hover:from-red-800 hover:to-red-700 text-white text-sm font-semibold px-4 py-2 transition disabled:opacity-60"
      >
        {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
        Daftarkan Anggota
      </button>
    </form>
  )
}