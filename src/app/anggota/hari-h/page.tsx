import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import KonfirmasiButtons from './KonfirmasiButtons'
import VotingCard from './VotingCard'
import { Calendar, Clock, MapPin, CheckCheck, QrCode, Vote } from 'lucide-react'

export default async function AnggotaHariHPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: rat } = await supabase
    .from('rat')
    .select('*')
    .order('tahun_buku', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data: undangan } = rat
    ? await supabase
        .from('undangan')
        .select('konfirmasi, konfirmasi_at')
        .eq('rat_id', rat.id)
        .eq('anggota_id', user.id)
        .maybeSingle()
    : { data: null }

  const { data: kehadiran } = rat
    ? await supabase
        .from('kehadiran')
        .select('metode, waktu_hadir')
        .eq('rat_id', rat.id)
        .eq('anggota_id', user.id)
        .maybeSingle()
    : { data: null }

  const { data: agendaList } = rat
    ? await supabase
        .from('agenda')
        .select('id, nomor_urut, judul, cara_keputusan, sifat_voting, status')
        .eq('rat_id', rat.id)
        .neq('status', 'belum_dibuka')
        .order('nomor_urut', { ascending: true })
    : { data: [] }

  const { data: pemilihList } =
    agendaList && agendaList.length > 0
      ? await supabase
          .from('pemilih')
          .select('agenda_id')
          .eq('anggota_id', user.id)
          .in(
            'agenda_id',
            agendaList.map((a) => a.id)
          )
      : { data: [] }

  const sudahMemilihSet = new Set((pemilihList ?? []).map((p) => p.agenda_id))

  if (!rat) {
    return (
      <div className="p-6 text-center text-sm text-slate-500">
        Belum ada jadwal RAT yang diterbitkan.
      </div>
    )
  }

  return (
    <div className="space-y-4 p-4 md:p-0 max-w-2xl">
      {/* Kartu Undangan Resmi */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-red-800 to-red-600 px-5 py-4 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-red-100">
            Undangan Resmi • RAT ke-{rat.rat_ke}
          </p>
          <h1 className="text-lg font-extrabold mt-0.5">
            Rapat Anggota Tahunan {rat.tahun_buku}
          </h1>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-2.5 text-sm text-slate-700">
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-red-600 shrink-0" />
              <span className="font-medium">{rat.tanggal_rat}</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-red-600 shrink-0" />
              <span>Pukul {rat.jam_mulai?.slice(0, 5)} WIB s.d. selesai</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-red-600 shrink-0" />
              <span className="font-medium">{rat.tempat}</span>
            </div>
          </div>

          <hr className="border-slate-100" />

          <div>
            <p className="text-xs font-bold text-slate-900 mb-2">
              Konfirmasi Kehadiran Anda
            </p>
            <KonfirmasiButtons
              ratId={rat.id}
              statusSaatIni={undangan?.konfirmasi ?? 'menunggu'}
            />
          </div>
        </div>
      </div>

      {/* Kartu Status Presensi Hari-H */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-4">
        <div
          className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
            kehadiran
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-slate-100 text-slate-500'
          }`}
        >
          {kehadiran ? (
            <CheckCheck className="w-6 h-6" />
          ) : (
            <QrCode className="w-6 h-6" />
          )}
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            {kehadiran ? 'Anda Sudah Tercatat Hadir' : 'Presensi Hari-H'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {kehadiran
              ? `Hadir secara ${kehadiran.metode} • Masuk perhitungan kuorum`
              : 'Tunjukkan nomor anggota Anda ke meja panitia saat Hari-H RAT.'}
          </p>
        </div>
      </div>

      {/* Bagian Voting / Pemungutan Suara */}
      <div className="pt-2 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 px-1">
          <Vote className="w-4 h-4 text-red-600" />
          Pemungutan Suara Sidang
        </div>

        {agendaList && agendaList.length > 0 ? (
          agendaList.map((agenda) => (
            <VotingCard
              key={agenda.id}
              agenda={agenda}
              sudahMemilih={sudahMemilihSet.has(agenda.id)}
            />
          ))
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center text-xs text-slate-500">
            Belum ada agenda pemungutan suara yang dibuka oleh pimpinan sidang.
          </div>
        )}
      </div>
    </div>
  )
}