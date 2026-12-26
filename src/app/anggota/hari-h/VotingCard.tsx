'use client'

import { useActionState } from 'react'
import { kirimSuara } from './actions'
import { CheckCircle2, XCircle, MinusCircle, Loader2, ShieldCheck, Vote } from 'lucide-react'

type AgendaItem = {
  id: string
  nomor_urut: number
  judul: string
  cara_keputusan: string
  sifat_voting: string
  status: string
}

export default function VotingCard({
  agenda,
  sudahMemilih,
}: {
  agenda: AgendaItem
  sudahMemilih: boolean
}) {
  const [state, formAction, isPending] = useActionState(kirimSuara, {})
  const selesai = sudahMemilih || Boolean(state.success)

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide bg-red-50 text-red-700 px-2 py-0.5 rounded-full">
              <Vote className="w-3 h-3" /> Agenda #{agenda.nomor_urut}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wide bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
              {agenda.sifat_voting === 'tertutup' ? 'Anonim / Rahasia' : 'Terbuka'}
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900">{agenda.judul}</h3>
        </div>

        <span
          className={`shrink-0 text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize ${
            agenda.status === 'dibuka'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {agenda.status.replace('_', ' ')}
        </span>
      </div>

      {selesai ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Anda sudah menggunakan hak suara untuk agenda ini.</span>
        </div>
      ) : agenda.status === 'dibuka' ? (
        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <form action={formAction}>
              <input type="hidden" name="agenda_id" value={agenda.id} />
              <input type="hidden" name="pilihan" value="setuju" />
              <button
                type="submit"
                disabled={isPending}
                className="w-full flex flex-col items-center justify-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-200 text-emerald-700 py-2.5 text-xs font-bold transition disabled:opacity-60"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Setuju
              </button>
            </form>

            <form action={formAction}>
              <input type="hidden" name="agenda_id" value={agenda.id} />
              <input type="hidden" name="pilihan" value="tidak_setuju" />
              <button
                type="submit"
                disabled={isPending}
                className="w-full flex flex-col items-center justify-center gap-1 rounded-xl bg-red-50 hover:bg-red-600 hover:text-white border border-red-200 text-red-700 py-2.5 text-xs font-bold transition disabled:opacity-60"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                Tolak
              </button>
            </form>

            <form action={formAction}>
              <input type="hidden" name="agenda_id" value={agenda.id} />
              <input type="hidden" name="pilihan" value="abstain" />
              <button
                type="submit"
                disabled={isPending}
                className="w-full flex flex-col items-center justify-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-700 hover:text-white border border-slate-200 text-slate-700 py-2.5 text-xs font-bold transition disabled:opacity-60"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <MinusCircle className="w-4 h-4" />}
                Abstain
              </button>
            </form>
          </div>

          {agenda.sifat_voting === 'tertutup' && (
            <p className="text-[11px] text-slate-500">
              Pilihan Anda disimpan terpisah tanpa identitas sehingga dijamin rahasia.
            </p>
          )}
        </div>
      ) : (
        <p className="text-xs text-slate-500 italic">
          Voting untuk agenda ini sudah {agenda.status.replace('_', ' ')}.
        </p>
      )}

      {state.error && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}
    </div>
  )
}