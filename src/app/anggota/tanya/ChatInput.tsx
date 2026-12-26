'use client'

import { useActionState, useRef, useEffect } from 'react'
import { kirimPertanyaan } from './actions'
import { Send, Loader2 } from 'lucide-react'

export default function ChatInput({ ratId }: { ratId: string }) {
  const [state, formAction, isPending] = useActionState(kirimPertanyaan, {})
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset()
    }
  }, [state.success])

  return (
    <div className="bg-slate-100 border-t border-slate-200 px-3 py-2.5">
      {state.error && (
        <p className="text-[11px] text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1 mb-2">
          {state.error}
        </p>
      )}
      <form ref={formRef} action={formAction} className="flex items-end gap-2">
        <input type="hidden" name="rat_id" value={ratId} />
        <textarea
          name="isi_pertanyaan"
          rows={1}
          required
          placeholder="Ketik pertanyaan atau usulan..."
          className="flex-1 resize-none rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20 max-h-28"
        />
        <button
          type="submit"
          disabled={isPending}
          className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-red-700 to-red-600 hover:from-red-800 hover:to-red-700 text-white flex items-center justify-center shadow-sm transition disabled:opacity-60"
          title="Kirim"
        >
          {isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4 -ml-0.5" />
          )}
        </button>
      </form>
    </div>
  )
}