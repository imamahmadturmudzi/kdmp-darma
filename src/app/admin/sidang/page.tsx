import { createClient } from '@/lib/supabase/server'
import { JawabForm, TambahAgendaForm } from './SidangForms'
import { ubahStatusAgenda } from './actions'
import SidangTabs from './SidangTabs'
import { MessageSquare, Vote, CheckCheck, Clock, Users } from 'lucide-react'

export default async function AdminSidangPage() {
  const supabase = await createClient()

  const { data: rat } = await supabase
    .from('rat')
    .select('id, tahun_buku, status')
    .order('tahun_buku', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data: pertanyaanList } = rat
    ? await supabase
        .from('pertanyaan')
        .select('id, isi_pertanyaan, jawaban, status, tampil_terbuka, created_at, profiles:anggota_id(nama_lengkap, nomor_anggota)')
        .eq('rat_id', rat.id)
        .order('created_at', { ascending: false })
    : { data: [] }

  const { data: agendaList } = rat
    ? await supabase
        .from('agenda')
        .select('*')
        .eq('rat_id', rat.id)
        .order('nomor_urut', { ascending: true })
    : { data: [] }

  // Ambil rekap suara anonim dari tabel suara untuk seluruh agenda
  const agendaIds = (agendaList ?? []).map((a) => a.id)
  const { data: suaraList } =
    agendaIds.length > 0
      ? await supabase
          .from('suara')
          .select('agenda_id, pilihan')
          .in('agenda_id', agendaIds)
      : { data: [] }

  // Hitung suara per agenda
  const rekapSuara = new Map<
    string,
    { setuju: number; tidak_setuju: number; abstain: number; total: number }
  >()

  for (const s of suaraList ?? []) {
    const current = rekapSuara.get(s.agenda_id) ?? {
      setuju: 0,
      tidak_setuju: 0,
      abstain: 0,
      total: 0,
    }
    if (s.pilihan === 'setuju') current.setuju += 1
    if (s.pilihan === 'tidak_setuju') current.tidak_setuju += 1
    if (s.pilihan === 'abstain') current.abstain += 1
    current.total += 1
    rekapSuara.set(s.agenda_id, current)
  }

  const pertanyaanContent = (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <MessageSquare className="w-4 h-4 text-red-600" />
        Daftar Pertanyaan & Usul Anggota
      </div>

      {pertanyaanList && pertanyaanList.length > 0 ? (
        <div className="space-y-3">
          {pertanyaanList.map((p) => {
            const penanya = Array.isArray(p.profiles) ? p.profiles[0] : p.profiles
            const sudahDijawab = p.status !== 'masuk'
            return (
              <div key={p.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {penanya?.nama_lengkap ?? 'Anggota'}
                      {penanya?.nomor_anggota ? (
                        <span className="ml-1.5 font-mono text-red-700">
                          #{penanya.nomor_anggota}
                        </span>
                      ) : null}
                    </p>
                    <p className="text-sm text-slate-800 mt-1 whitespace-pre-wrap">
                      {p.isi_pertanyaan}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      sudahDijawab
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {sudahDijawab ? (
                      <>
                        <CheckCheck className="w-3 h-3" /> Dijawab
                      </>
                    ) : (
                      <>
                        <Clock className="w-3 h-3" /> Menunggu
                      </>
                    )}
                  </span>
                </div>

                <JawabForm
                  id={p.id}
                  jawabanAwal={p.jawaban}
                  statusAwal={p.status}
                  tampilTerbukaAwal={p.tampil_terbuka}
                />
              </div>
            )
          })}
        </div>
      ) : (
        <p className="text-xs text-slate-400 py-4 text-center">
          Belum ada pertanyaan masuk dari anggota.
        </p>
      )}
    </section>
  )

  const agendaContent = (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <Vote className="w-4 h-4 text-red-600" />
        Pengelolaan Agenda Sidang & Rekap Suara
      </div>

      {rat && (
        <TambahAgendaForm
          ratId={rat.id}
          nextUrut={(agendaList?.length ?? 0) + 1}
        />
      )}

      <div className="divide-y divide-slate-100">
        {agendaList && agendaList.length > 0 ? (
          agendaList.map((a) => {
            const hasil = rekapSuara.get(a.id) ?? {
              setuju: 0,
              tidak_setuju: 0,
              abstain: 0,
              total: 0,
            }
            const pct = (n: number) =>
              hasil.total > 0 ? Math.round((n / hasil.total) * 100) : 0

            return (
              <div key={a.id} className="py-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {a.nomor_urut}. {a.judul}
                    </p>
                    <p className="text-xs text-slate-500 capitalize">
                      {a.cara_keputusan} • {a.sifat_voting} • Status:{' '}
                      <span className="font-semibold text-red-700">
                        {a.status.replace('_', ' ')}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <form action={ubahStatusAgenda}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="status" value="dibuka" />
                      <button
                        type="submit"
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      >
                        Buka
                      </button>
                    </form>
                    <form action={ubahStatusAgenda}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="status" value="ditutup" />
                      <button
                        type="submit"
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100"
                      >
                        Tutup
                      </button>
                    </form>
                    <form action={ubahStatusAgenda}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="status" value="disahkan" />
                      <button
                        type="submit"
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-900 text-white hover:bg-slate-800"
                      >
                        Sahkan
                      </button>
                    </form>
                  </div>
                </div>

                {/* Rekap Hasil Suara (tampil jika cara_keputusan = voting atau sudah ada suara masuk) */}
                {(a.cara_keputusan === 'voting' || hasil.total > 0) && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">
                        Perolehan Suara Sementara
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
                        <Users className="w-3.5 h-3.5" />
                        {hasil.total} suara masuk
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {/* Setuju */}
                      <div className="bg-white rounded-lg border border-emerald-100 p-2.5">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-semibold text-emerald-700">Setuju</span>
                          <span className="font-bold text-slate-900">
                            {hasil.setuju} ({pct(hasil.setuju)}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-emerald-100 overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 transition-all"
                            style={{ width: `${pct(hasil.setuju)}%` }}
                          />
                        </div>
                      </div>

                      {/* Tolak */}
                      <div className="bg-white rounded-lg border border-red-100 p-2.5">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-semibold text-red-700">Tolak</span>
                          <span className="font-bold text-slate-900">
                            {hasil.tidak_setuju} ({pct(hasil.tidak_setuju)}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-red-100 overflow-hidden">
                          <div
                            className="h-full bg-red-600 transition-all"
                            style={{ width: `${pct(hasil.tidak_setuju)}%` }}
                          />
                        </div>
                      </div>

                      {/* Abstain */}
                      <div className="bg-white rounded-lg border border-slate-200 p-2.5">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-semibold text-slate-600">Abstain</span>
                          <span className="font-bold text-slate-900">
                            {hasil.abstain} ({pct(hasil.abstain)}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full bg-slate-600 transition-all"
                            style={{ width: `${pct(hasil.abstain)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        ) : (
          <p className="text-xs text-slate-400 py-4 text-center">
            Belum ada agenda sidang.
          </p>
        )}
      </div>
    </section>
  )

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Sidang & Tanya-Jawab</h1>
        <p className="text-sm text-slate-500">
          {rat
            ? `Kelola pertanyaan anggota dan agenda sidang RAT Tahun Buku ${rat.tahun_buku}.`
            : 'Belum ada jadwal RAT aktif.'}
        </p>
      </div>

      <SidangTabs
        jumlahPertanyaan={pertanyaanList?.length ?? 0}
        jumlahAgenda={agendaList?.length ?? 0}
        pertanyaanContent={pertanyaanContent}
        agendaContent={agendaContent}
      />
    </div>
  )
}