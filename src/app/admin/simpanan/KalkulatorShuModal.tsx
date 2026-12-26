'use client'

import { useActionState } from 'react'
import { hitungShuJasaModalOtomatis } from './actions'
import { Calculator, Loader2, CheckCircle2 } from 'lucide-react'

export default function KalkulatorShuModal({ tahunBuku }: { tahunBuku: number }) {
  const [state, formAction, isPending] = useActionState(
    hitungShuJasaModalOtomatis,
    {}
  )

  return (
    <form
      action={formAction}
      className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-4 sm:p-5 space-y-3"
    >
      <input type="hidden" name="tahun_buku" value={tahunBuku} />

      <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
        <Calculator className="w-4 h-4 text-emerald-700" />
        Kalkulator SHU Jasa Modal Otomatis
      </div>

      <p className="text-xs text-emerald-800/80 leading-relaxed">
        Masukkan total alokasi dana <b>SHU Jasa Modal</b> sesuai AD/ART atau keputusan RAT, lalu sistem akan membagikannya secara otomatis dan proporsional ke seluruh anggota.
      </p>

      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-emerald-900 mb-1">
            Total Alokasi SHU Jasa Modal (Rp)
          </label>
          <input
            name="total_shu_jasa_modal"
            type="number"
            min={1}
            required
            placeholder="Contoh: 5000000"
            className="w-full rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold px-4 py-2 transition disabled:opacity-60 shrink-0"
        >
          {isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Calculator className="w-4 h-4" />
          )}
          Hitung & Bagikan
        </button>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-emerald-900 cursor-pointer">
        <input
          type="checkbox"
          name="ikut_sukarela"
          className="rounded border-emerald-400 text-emerald-700 focus:ring-emerald-600"
        />
        Sertakan <b>Simpanan Sukarela</b> dalam perhitungan (default: hanya Pokok + Wajib)
      </label>

      {state.error && <p className="text-xs text-red-700 font-medium">{state.error}</p>}
      {state.success && (
        <p className="inline-flex items-center gap-1.5 text-xs text-emerald-800 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          {state.success}
        </p>
      )}
    </form>
  )
}