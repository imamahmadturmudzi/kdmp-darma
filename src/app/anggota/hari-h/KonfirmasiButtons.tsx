'use client'

import { useActionState } from 'react'
import { simpanKonfirmasiHadir } from './actions'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'

export default function KonfirmasiButtons({
  ratId,
  statusSaatIni,
}: {
  ratId: string
  statusSaatIni: string
}) {
  const [state, formAction, isPending] = useActionState(simpanKonfirmasiHadir, {})

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5">
        <form action={formAction}>
          <input type="hidden" name="rat_id" value={ratId} />
          <input type="hidden" name="konfirmasi" value="hadir" />
          <button
            type="submit"
            disabled={isPending}
            className={`w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
              statusSaatIni === 'hadir'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
            } disabled:opacity-60`}
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            InsyaAllah Hadir
          </button>
        </form>

        <form action={formAction}>
          <input type="hidden" name="rat_id" value={ratId} />
          <input type="hidden" name="konfirmasi" value="berhalangan" />
          <button
            type="submit"
            disabled={isPending}
            className={`w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
              statusSaatIni === 'berhalangan'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'
            } disabled:opacity-60`}
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <XCircle className="w-4 h-4" />
            )}
            Berhalangan
          </button>
        </form>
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
    </div>
  )
}