import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import SimpananListClient from './SimpananListClient'
import KalkulatorShuModal from './KalkulatorShuModal'
import { Wallet, TrendingUp, PiggyBank } from 'lucide-react'

const formatRupiah = (nominal: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(nominal)

export default async function AdminSimpananPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Hanya Admin Utama yang dapat mengakses halaman ini
  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('koperasi_id, role')
    .eq('id', user.id)
    .single()

  if (!adminProfile || adminProfile.role !== 'admin_utama') {
    redirect('/anggota')
  }

  const { data: rat } = await supabase
    .from('rat')
    .select('tahun_buku')
    .order('tahun_buku', { ascending: false })
    .limit(1)
    .maybeSingle()

  const tahunBuku = rat?.tahun_buku ?? new Date().getFullYear()

  const adminClient = createAdminClient()

  const { data: anggotaList } = await adminClient
    .from('profiles')
    .select('id, nama_lengkap, nomor_anggota')
    .eq('koperasi_id', adminProfile.koperasi_id)
    .neq('role', 'admin_utama')
    .order('nomor_anggota', { ascending: true })

  const { data: simpananList } = await adminClient
    .from('simpanan')
    .select('*')
    .eq('koperasi_id', adminProfile.koperasi_id)
    .eq('tahun_buku', tahunBuku)

  const simpananMap = new Map(
    (simpananList ?? []).map((s) => [s.anggota_id, s])
  )

  // Hitung ringkasan total koperasi
  let totalPokok = 0
  let totalWajib = 0
  let totalSukarela = 0
  let totalShu = 0

  for (const s of simpananList ?? []) {
    totalPokok += Number(s.simpanan_pokok ?? 0)
    totalWajib += Number(s.simpanan_wajib ?? 0)
    totalSukarela += Number(s.simpanan_sukarela ?? 0)
    totalShu +=
      Number(s.estimasi_jasa_modal ?? 0) + Number(s.estimasi_jasa_usaha ?? 0)
  }

  const grandTotalSimpanan = totalPokok + totalWajib + totalSukarela

  const items = (anggotaList ?? []).map((a) => {
    const s = simpananMap.get(a.id)
    return {
      id: a.id,
      nama_lengkap: a.nama_lengkap,
      nomor_anggota: a.nomor_anggota,
      dataAwal: s
        ? {
            simpanan_pokok: Number(s.simpanan_pokok),
            simpanan_wajib: Number(s.simpanan_wajib),
            simpanan_sukarela: Number(s.simpanan_sukarela),
            estimasi_jasa_modal: Number(s.estimasi_jasa_modal),
            estimasi_jasa_usaha: Number(s.estimasi_jasa_usaha),
          }
        : undefined,
    }
  })

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Wallet className="w-5 h-5 text-red-600" />
          Simpanan & SHU Anggota
        </h1>
        <p className="text-sm text-slate-500">
          Kelola saldo simpanan dan estimasi SHU Tahun Buku {tahunBuku}. Perubahan langsung tampil di portal masing-masing anggota.
        </p>
      </div>

      {/* Ringkasan Total Koperasi */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-gradient-to-br from-red-800 to-red-600 text-white rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-semibold text-red-100 flex items-center gap-1.5">
            <Wallet className="w-4 h-4" /> Total Simpanan Terkumpul
          </p>
          <p className="text-2xl font-extrabold mt-1">
            {formatRupiah(grandTotalSimpanan)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <PiggyBank className="w-4 h-4 text-amber-600" /> Rincian (P / W / S)
          </p>
          <p className="text-xs text-slate-700 mt-1.5 space-y-0.5">
            <span className="block">Pokok: <b>{formatRupiah(totalPokok)}</b></span>
            <span className="block">Wajib: <b>{formatRupiah(totalWajib)}</b></span>
            <span className="block">Sukarela: <b>{formatRupiah(totalSukarela)}</b></span>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-600" /> Total Estimasi SHU
          </p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">
            {formatRupiah(totalShu)}
          </p>
        </div>
      </div>

      {/* Kalkulator SHU Jasa Modal Otomatis */}
      <KalkulatorShuModal tahunBuku={tahunBuku} />

      {/* Daftar & Pencarian Anggota */}
      <SimpananListClient items={items} tahunBuku={tahunBuku} />
    </div>
  )
}