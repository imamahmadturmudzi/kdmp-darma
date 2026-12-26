'use client'

import { useActionState } from 'react'
import { jawabPertanyaan, tambahAgenda } from './actions'
import { Loader2, Send, Plus } from 'lucide-react'

export function JawabForm({
  id,
  jawabanAwal,
  statusAwal,
  tampilTerbukaAwal,
}: {
  id: string
  jawabanAwal: string | null
  statusAwal: string
  tampilTerbukaAwal: boolean
}) {
  const [state, formAction, isPending] = useActionState(jawabPertanyaan, {})

  return (
    <form action={formAction} className="space-y-2.5 mt-3 pt-3 border-t border-slate-100">
      <input type="hidden" name="id" value={id} />

      <textarea
        name="jawaban"
        rows={2}
        required
        defaultValue={jawabanAwal ?? ''}
        placeholder="Tulis jawaban resmi pengurus..."
        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <select
            name="status"
            defaultValue={statusAwal === 'masuk' ? 'dijawab_prarat' : statusAwal}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white focus:border-red-600 focus:outline-none"
          >
            <option value="dijawab_prarat">Dijawab pra-RAT</option>
            <option value="dibahas_rat">Dibahas saat RAT</option>
          </select>

          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              name="tampil_terbuka"
              defaultChecked={tampilTerbukaAwal}
              className="rounded border-slate-300 text-red-600 focus:ring-red-600"
            />
            Tampilkan ke semua anggota
          </label>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-3.5 py-1.5 transition disabled:opacity-60"
        >
          {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          Kirim Jawaban
        </button>
      </div>

      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state.success && <p className="text-xs text-emerald-600 font-medium">{state.success}</p>}
    </form>
  )
}

export function TambahAgendaForm({ ratId, nextUrut }: { ratId: string; nextUrut: number }) {
  const [state, formAction, isPending] = useActionState(tambahAgenda, {})

  return (
    <form action={formAction} className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
      <input type="hidden" name="rat_id" value={ratId} />
      <p className="text-xs font-bold text-slate-800">Tambah Agenda Sidang</p>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
        <input
          name="nomor_urut"
          type="number"
          min={1}
          defaultValue={nextUrut}
          required
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
        />
        <input
          name="judul"
          type="text"
          required
          placeholder="Contoh: Pengesahan LPJ 2026"
          className="sm:col-span-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <select
            name="cara_keputusan"
            defaultValue="mufakat"
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="mufakat">Musyawarah Mufakat</option>
            <option value="voting">Voting</option>
          </select>
          <select
            name="sifat_voting"
            defaultValue="terbuka"
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="terbuka">Terbuka</option>
            <option value="tertutup">Tertutup (Anonim)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3.5 py-2 transition disabled:opacity-60"
        >
          {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          Tambah Agenda
        </button>
      </div>

      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state.success && <p className="text-xs text-emerald-600 font-medium">{state.success}</p>}
    </form>
  )
}