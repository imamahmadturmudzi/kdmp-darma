'use client'

import { useActionState, useEffect, useRef } from 'react'
import { gantiPinAnggota } from './actions'
import { Lock, Loader2 } from 'lucide-react'

export default function GantiPinForm() {
  const [state, formAction, isPending] = useActionState(gantiPinAnggota, {})
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.success) formRef.current?.reset()
  }, [state.success])

  return (
    <form
      ref={formRef}
      action={formAction}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4"
    >
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <Lock className="w-4 h-4 text-red-600" />
        Ubah PIN Keamanan
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            PIN Baru (6 Angka)
          </label>
          <input
            name="pin_baru"
            type="password"
            inputMode="numeric"
            maxLength={6}
            required
            placeholder="••••••"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tracking-widest focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Ulangi PIN Baru
          </label>
          <input
            name="konfirmasi_pin"
            type="password"
            inputMode="numeric"
            maxLength={6}
            required
            placeholder="••••••"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tracking-widest focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20"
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
        className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 transition disabled:opacity-60"
      >
        {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
        Simpan PIN Baru
      </button>
    </form>
  )
}