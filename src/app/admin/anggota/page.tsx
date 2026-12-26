import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import TambahAnggotaForm from './TambahAnggotaForm'
import EditAnggotaModal from './EditAnggotaModal'
import { catatKehadiran, batalKehadiran, ubahRoleAnggota } from './actions'
import { CheckCircle2, RotateCcw } from 'lucide-react'
import DeleteAnggotaButton from './DeleteAnggotaButton'

export default async function AdminAnggotaPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!adminProfile || adminProfile.role !== 'admin_utama') {
    redirect('/anggota')
  }

  const { data: rat } = await supabase
    .from('rat')
    .select('id, tahun_buku')
    .order('tahun_buku', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data: anggotaList } = await supabase
    .from('profiles')
    .select('id, nomor_anggota, nama_lengkap, dusun, role, is_active')
    .neq('role', 'admin_utama')
    .order('nomor_anggota', { ascending: true })

  const { data: hadirList } = rat
    ? await supabase
        .from('kehadiran')
        .select('anggota_id, metode')
        .eq('rat_id', rat.id)
    : { data: [] }

  const hadirMap = new Map((hadirList ?? []).map((h) => [h.anggota_id, h.metode]))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Data Anggota & Check-in Hari-H</h1>
        <p className="text-sm text-slate-500">
          Kelola daftar anggota, label jabatan, koreksi salah input, serta pencatatan kehadiran RAT.
        </p>
      </div>

      <TambahAnggotaForm />

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">
            Total Terdaftar ({anggotaList?.length ?? 0})
          </h2>
          {rat && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Hadir RAT {rat.tahun_buku}: {hadirMap.size} orang
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3">No. Anggota</th>
                <th className="px-5 py-3">Nama Lengkap</th>
                <th className="px-5 py-3">Dusun</th>
                <th className="px-5 py-3">Jabatan</th>
                <th className="px-5 py-3">Check-in Hari-H</th>
                <th className="px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {anggotaList && anggotaList.length > 0 ? (
                anggotaList.map((a) => {
                  const metodeHadir = hadirMap.get(a.id)
                  return (
                    <tr key={a.id} className="hover:bg-red-50/30 transition">
                      <td className="px-5 py-3 font-mono font-semibold text-red-700">
                        {a.nomor_anggota ?? '-'}
                      </td>
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {a.nama_lengkap}
                      </td>
                      <td className="px-5 py-3 text-slate-600">{a.dusun ?? '-'}</td>

                      {/* Kolom Atur Label Jabatan */}
                      <td className="px-5 py-3">
                        <form action={ubahRoleAnggota} className="flex items-center gap-1.5">
                          <input type="hidden" name="anggota_id" value={a.id} />
                          <select
                            name="role_baru"
                            defaultValue={a.role}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 focus:border-red-600 focus:outline-none"
                          >
                            <option value="anggota">Anggota</option>
                            <option value="pengurus">Pengurus</option>
                            <option value="ketua">Ketua</option>
                            <option value="sekretaris">Sekretaris</option>
                            <option value="bendahara">Bendahara</option>
                            <option value="pengawas">Pengawas</option>
                          </select>
                          <button
                            type="submit"
                            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-semibold transition"
                          >
                            Set
                          </button>
                        </form>
                      </td>

                      {/* Kolom Check-in Hari-H */}
                      <td className="px-5 py-3">
                        {!rat ? (
                          <span className="text-xs text-slate-400">Belum ada RAT</span>
                        ) : metodeHadir ? (
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold capitalize">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Hadir ({metodeHadir})
                            </span>
                            <form action={batalKehadiran}>
                              <input type="hidden" name="rat_id" value={rat.id} />
                              <input type="hidden" name="anggota_id" value={a.id} />
                              <button
                                type="submit"
                                title="Batalkan kehadiran"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            </form>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <form action={catatKehadiran}>
                              <input type="hidden" name="rat_id" value={rat.id} />
                              <input type="hidden" name="anggota_id" value={a.id} />
                              <input type="hidden" name="metode" value="luring" />
                              <button
                                type="submit"
                                className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition"
                              >
                                Luring
                              </button>
                            </form>
                            <form action={catatKehadiran}>
                              <input type="hidden" name="rat_id" value={rat.id} />
                              <input type="hidden" name="anggota_id" value={a.id} />
                              <input type="hidden" name="metode" value="daring" />
                              <button
                                type="submit"
                                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                              >
                                Daring
                              </button>
                            </form>
                          </div>
                        )}
                      </td>

                      {/* Kolom Edit & Reset PIN */}
                      <td className="px-5 py-3">
                        <EditAnggotaModal
                          anggota={{
                            id: a.id,
                            nomor_anggota: a.nomor_anggota,
                            nama_lengkap: a.nama_lengkap,
                            dusun: a.dusun,
                          }}
                        />
                      </td>
                      {/* Kolom Edit, Reset PIN & Hapus */}
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <EditAnggotaModal
                            anggota={{
                              id: a.id,
                              nomor_anggota: a.nomor_anggota,
                              nama_lengkap: a.nama_lengkap,
                              dusun: a.dusun,
                            }}
                          />
                          <DeleteAnggotaButton
                            anggotaId={a.id}
                            namaLengkap={a.nama_lengkap}
                          />
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    Belum ada anggota terdaftar. Tambahkan anggota pertama lewat form di atas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}