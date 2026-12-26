import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ChatInput from './ChatInput'
import { MessageSquare, CheckCheck, Clock } from 'lucide-react'

export default async function AnggotaTanyaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: rat } = await supabase
    .from('rat')
    .select('id, tahun_buku, status')
    .order('tahun_buku', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data: list } = rat
    ? await supabase
        .from('pertanyaan')
        .select('id, anggota_id, isi_pertanyaan, jawaban, status, created_at')
        .eq('rat_id', rat.id)
        .order('created_at', { ascending: true })
    : { data: [] }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-120px)] bg-[#F3F4F6] md:rounded-2xl md:border md:border-slate-200 md:overflow-hidden shadow-sm">
      {/* Header Ruang Tanya */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3 shrink-0">
        <div className="h-9 w-9 rounded-full bg-red-100 text-red-700 flex items-center justify-center">
          <MessageSquare className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-slate-900 truncate">
            Tanya & Usul RAT {rat?.tahun_buku ?? ''}
          </h2>
          <p className="text-[11px] text-slate-500">
            Pesan Anda dikirim langsung ke Pengurus & Panitia RAT
          </p>
        </div>
      </div>

      {/* Area Chat Bubble */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-3">
        {list && list.length > 0 ? (
          list.map((item) => {
            const isMine = item.anggota_id === user.id
            const waktu = new Date(item.created_at).toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            })

            return (
              <div key={item.id} className="space-y-1.5">
                {/* Bubble Pertanyaan Anggota */}
                <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-3.5 py-2 shadow-sm text-sm ${
                      isMine
                        ? 'bg-red-600 text-white rounded-tr-sm'
                        : 'bg-white text-slate-900 border border-slate-200 rounded-tl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {item.isi_pertanyaan}
                    </p>
                    <div
                      className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                        isMine ? 'text-red-100' : 'text-slate-400'
                      }`}
                    >
                      <span>{waktu}</span>
                      {item.status === 'masuk' ? (
                        <Clock className="w-3 h-3" />
                      ) : (
                        <CheckCheck className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Bubble Jawaban Pengurus (jika sudah dijawab) */}
                {item.jawaban && (
                  <div className="flex justify-start">
                    <div className="max-w-[85%] sm:max-w-[70%] rounded-2xl rounded-tl-sm bg-white border border-red-100 px-3.5 py-2 shadow-sm text-sm">
                      <p className="text-[10px] font-bold text-red-700 mb-0.5">
                        Pengurus KDKMP
                      </p>
                      <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">
                        {item.jawaban}
                      </p>
                      <p className="text-[10px] text-emerald-600 font-medium mt-1">
                        {item.status === 'dibahas_rat'
                          ? 'Dibahas saat RAT'
                          : 'Dijawab pra-RAT'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <div className="h-12 w-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-3">
              <MessageSquare className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700">
              Belum ada pertanyaan
            </p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              Sampaikan pertanyaan atau usulan Anda seputar LPJ maupun program kerja koperasi di kolom bawah.
            </p>
          </div>
        )}
      </div>

      {/* Input Chat di Bawah */}
      {rat && <ChatInput ratId={rat.id} />}
    </div>
  )
}