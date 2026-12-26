'use client'

import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'
import SimpananFormRow from './SimpananFormRow'

type AnggotaItem = {
  id: string
  nama_lengkap: string
  nomor_anggota: string | null
  dataAwal?: {
    simpanan_pokok: number
    simpanan_wajib: number
    simpanan_sukarela: number
    estimasi_jasa_modal: number
    estimasi_jasa_usaha: number
  }
}

export default function SimpananListClient({
  items,
  tahunBuku,
  readOnly = false,
}: {
  items: AnggotaItem[]
  tahunBuku: number
  readOnly?: boolean
}) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.nama_lengkap.toLowerCase().includes(q) ||
        (item.nomor_anggota ?? '').toLowerCase().includes(q)
    )
  }, [items, query])

  return (
    <div className="space-y-3">
      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama atau nomor anggota..."
          className="w-full sm:max-w-sm rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20"
        />
      </div>

      {/* List Form Anggota */}
      <div className="space-y-3">
        {filtered.length > 0 ? (
          filtered.map((a) => (
            <SimpananFormRow
              key={a.id}
              anggotaId={a.id}
              namaLengkap={a.nama_lengkap}
              nomorAnggota={a.nomor_anggota}
              tahunBuku={tahunBuku}
              dataAwal={a.dataAwal}
              readOnly={readOnly}
            />
          ))
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-400">
            Anggota dengan kata kunci &ldquo;{query}&rdquo; tidak ditemukan.
          </div>
        )}
      </div>
    </div>
  )
}