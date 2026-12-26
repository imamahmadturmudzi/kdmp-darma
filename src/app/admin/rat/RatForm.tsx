'use client'

import { useActionState } from 'react'
import { simpanPengaturanRat } from './actions'
import { Loader2, Save } from 'lucide-react'

type RatData = {
  id: string
  tahun_buku: number
  tanggal_acuan_kuorum: string
  tanggal_rat: string
  jam_mulai: string
  tempat: string
  rat_ke: number
  status: string
}

export default function RatForm({ rat }: { rat: RatData }) {
  const [state, formAction, isPending] = useActionState(simpanPengaturanRat, {})

  return (
    <form action={formAction} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 max-w-2xl">
      <input type="hidden" name="id" value={rat.id} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Tanggal RAT</label>
          <input
            type="date"
            name="tanggal_rat"
            defaultValue={rat.tanggal_rat}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Jam Mulai</label>
          <input
            type="time"
            name="jam_mulai"
            defaultValue={rat.jam_mulai?.slice(0, 5)}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Tempat Pelaksanaan</label>
        <input
          type="text"
          name="tempat"
          defaultValue={rat.tempat}
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Penyelenggaraan</label>
          <select
            name="rat_ke"
            defaultValue={String(rat.rat_ke)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-red-500 focus:outline-none"
          >
            <option value="1">RAT Pertama (Kuorum &gt; 50%)</option>
            <option value="2">RAT Kedua (Kuorum ≥ 1/3)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Status RAT</label>
          <select
            name="status"
            defaultValue={rat.status}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-red-500 focus:outline-none"
          >
            <option value="persiapan">Persiapan</option>
            <option value="berlangsung">Sedang Berlangsung</option>
            <option value="selesai">Selesai</option>
          </select>
        </div>
      </div>

      {state.error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
          {state.success}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 transition disabled:opacity-60"
      >
        {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Simpan Pengaturan
      </button>
    </form>
  )
}