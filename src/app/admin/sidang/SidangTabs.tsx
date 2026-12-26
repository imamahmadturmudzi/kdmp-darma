'use client'

import { useState } from 'react'
import { MessageSquare, Vote } from 'lucide-react'

export default function SidangTabs({
  jumlahPertanyaan,
  jumlahAgenda,
  pertanyaanContent,
  agendaContent,
}: {
  jumlahPertanyaan: number
  jumlahAgenda: number
  pertanyaanContent: React.ReactNode
  agendaContent: React.ReactNode
}) {
  const [activeTab, setActiveTab] = useState<'pertanyaan' | 'agenda'>('pertanyaan')

  return (
    <div className="space-y-4">
      {/* Navigasi Tab Merah Putih */}
      <div className="inline-flex p-1 bg-slate-200/70 rounded-xl gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('pertanyaan')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
            activeTab === 'pertanyaan'
              ? 'bg-white text-red-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Pertanyaan & Usul
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
              activeTab === 'pertanyaan'
                ? 'bg-red-100 text-red-700'
                : 'bg-slate-300/60 text-slate-700'
            }`}
          >
            {jumlahPertanyaan}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('agenda')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
            activeTab === 'agenda'
              ? 'bg-white text-red-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Vote className="w-4 h-4" />
          Agenda Sidang
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
              activeTab === 'agenda'
                ? 'bg-red-100 text-red-700'
                : 'bg-slate-300/60 text-slate-700'
            }`}
          >
            {jumlahAgenda}
          </span>
        </button>
      </div>

      {/* Konten Tab Aktif */}
      <div>
        {activeTab === 'pertanyaan' ? pertanyaanContent : agendaContent}
      </div>
    </div>
  )
}