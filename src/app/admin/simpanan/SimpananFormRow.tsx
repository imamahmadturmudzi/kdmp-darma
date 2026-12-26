'use client'

import { useActionState } from 'react'
import { simpanDataSimpanan } from './actions'
import { Save, Loader2, CheckCircle2, Lock } from 'lucide-react'

type SimpananData = {
  simpanan_pokok: number
  simpanan_wajib: number
  simpanan_sukarela: number
  estimasi_jasa_modal: number
  estimasi_jasa_usaha: number
}

export default function SimpananFormRow({
  anggotaId,
  namaLengkap,
  nomorAnggota,
  tahunBuku,
  dataAwal,
  readOnly = false,
}: {
  anggotaId: string
  namaLengkap: string
  nomorAnggota: string | null
  tahunBuku: number
  dataAwal?: SimpananData
  readOnly?: boolean
}) {
  const [state, formAction, isPending] = useActionState(simpanDataSimpanan, {})

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-red-600 focus:outline-none disabled:bg-slate-50 disabled:text-slate-600 disabled:cursor-not-allowed'
  const shuInputClass =
    'w-full rounded-lg border border-emerald-300 px-2.5 py-1.5 text-sm focus:border-emerald-600 focus:outline-none disabled:bg-emerald-50/40 disabled:text-emerald-800 disabled:cursor-not-allowed'

  return (
    <form
      action={formAction}
      className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3"
    >
      <input type="hidden" name="anggota_id" value={anggotaId} />
      <input type="hidden" name="tahun_buku" value={tahunBuku} />

      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div>
          <span className="font-mono text-xs font-bold text-red-700 mr-2">
            {nomorAnggota ?? '-'}
          </span>
          <span className="text-sm font-bold text-slate-900">{namaLengkap}</span>
        </div>

        {readOnly ? (
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
            <Lock className="w-3 h-3" />
            Lihat Saja
          </span>
        ) : (
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-3 py-1.5 transition disabled:opacity-60"
          >
            {isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            Simpan
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            Pokok (Rp)
          </label>
          <input
            name="simpanan_pokok"
            type="number"
            min={0}
            disabled={readOnly}
            defaultValue={dataAwal?.simpanan_pokok ?? 0}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            Wajib (Rp)
          </label>
          <input
            name="simpanan_wajib"
            type="number"
            min={0}
            disabled={readOnly}
            defaultValue={dataAwal?.simpanan_wajib ?? 0}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            Sukarela (Rp)
          </label>
          <input
            name="simpanan_sukarela"
            type="number"
            min={0}
            disabled={readOnly}
            defaultValue={dataAwal?.simpanan_sukarela ?? 0}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-emerald-700 mb-1">
            SHU Jasa Modal
          </label>
          <input
            name="estimasi_jasa_modal"
            type="number"
            min={0}
            disabled={readOnly}
            defaultValue={dataAwal?.estimasi_jasa_modal ?? 0}
            className={shuInputClass}
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-emerald-700 mb-1">
            SHU Jasa Usaha
          </label>
          <input
            name="estimasi_jasa_usaha"
            type="number"
            min={0}
            disabled={readOnly}
            defaultValue={dataAwal?.estimasi_jasa_usaha ?? 0}
            className={shuInputClass}
          />
        </div>
      </div>

      {!readOnly && state.error && <p className="text-xs text-red-600">{state.error}</p>}
      {!readOnly && state.success && (
        <p className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5" /> {state.success}
        </p>
      )}
    </form>
  )
}