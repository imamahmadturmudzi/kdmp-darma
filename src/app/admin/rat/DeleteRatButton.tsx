'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Loader2 } from 'lucide-react'
import { hapusRat } from './actions'

export default function DeleteRatButton({
  ratId,
  tahunBuku,
}: {
  ratId: string
  tahunBuku: number | string
}) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    setError(null)
    startTransition(async () => {
      const res = await hapusRat(ratId)
      if (res?.error) {
        setError(res.error)
      } else {
        setConfirming(false)
        router.refresh()
      }
    })
  }

  return (
    <div className="rounded-2xl border border-red-200 bg-red-50/60 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-red-900">Hapus Pengaturan RAT</h2>
          <p className="text-xs text-red-700/90 mt-0.5">
            Hapus data RAT Tahun Buku {tahunBuku} jika sudah selesai dilaksanakan atau terjadi kekeliruan input.
          </p>
        </div>

        {!confirming ? (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Hapus RAT
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isPending}
              onClick={() => setConfirming(false)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 px-3.5 py-2 text-xs font-semibold text-white transition disabled:opacity-60"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Ya, Hapus Permanen
            </button>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-3 text-xs text-red-700 bg-white border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
    </div>
  )
}