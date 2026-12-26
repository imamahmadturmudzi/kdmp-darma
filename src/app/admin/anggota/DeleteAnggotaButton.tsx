'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Loader2 } from 'lucide-react'
import { hapusAnggota } from './actions'

export default function DeleteAnggotaButton({
  anggotaId,
  namaLengkap,
}: {
  anggotaId: string
  namaLengkap: string
}) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    setError(null)
    startTransition(async () => {
      const res = await hapusAnggota(anggotaId)
      if (res?.error) {
        setError(res.error)
      } else {
        setConfirming(false)
        router.refresh()
      }
    })
  }

  return (
    <div className="flex flex-col items-start gap-1">
      {!confirming ? (
        <button
          type="button"
          onClick={() => {
            setError(null)
            setConfirming(true)
          }}
          title={`Hapus ${namaLengkap}`}
          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Hapus
        </button>
      ) : (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="inline-flex items-center gap-1 rounded-lg bg-red-600 hover:bg-red-700 px-2.5 py-1.5 text-xs font-semibold text-white transition disabled:opacity-60"
          >
            {isPending && <Loader2 className="w-3 h-3 animate-spin" />}
            Ya, Hapus
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => setConfirming(false)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition"
          >
            Batal
          </button>
        </div>
      )}

      {error && (
        <p className="text-[11px] text-red-600 max-w-[200px] leading-tight">
          {error}
        </p>
      )}
    </div>
  )
}