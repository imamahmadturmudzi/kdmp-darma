import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Wallet, PiggyBank, TrendingUp, Info, ShieldCheck } from 'lucide-react'

const formatRupiah = (nominal: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(nominal)

export default async function AnggotaShuPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('nama_lengkap, nomor_anggota')
    .eq('id', user.id)
    .single()

  const { data: rat } = await supabase
    .from('rat')
    .select('tahun_buku, status')
    .order('tahun_buku', { ascending: false })
    .limit(1)
    .maybeSingle()

  const tahunBuku = rat?.tahun_buku ?? new Date().getFullYear()

  // Ambil data simpanan & estimasi SHU milik anggota yang sedang login
  const { data: simpanan } = await supabase
    .from('simpanan')
    .select(
      'simpanan_pokok, simpanan_wajib, simpanan_sukarela, estimasi_jasa_modal, estimasi_jasa_usaha'
    )
    .eq('anggota_id', user.id)
    .eq('tahun_buku', tahunBuku)
    .maybeSingle()

  const simpananPokok = Number(simpanan?.simpanan_pokok ?? 0)
  const simpananWajib = Number(simpanan?.simpanan_wajib ?? 0)
  const simpananSukarela = Number(simpanan?.simpanan_sukarela ?? 0)
  const totalSimpanan = simpananPokok + simpananWajib + simpananSukarela
  const estimasiShuJasaModal = Number(simpanan?.estimasi_jasa_modal ?? 0)
  const estimasiShuJasaUsaha = Number(simpanan?.estimasi_jasa_usaha ?? 0)
  const totalEstimasiShu = estimasiShuJasaModal + estimasiShuJasaUsaha

  return (
    <div className="space-y-4 p-4 md:p-0 max-w-3xl">
      {/* Kartu Utama Saldo Simpanan */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-800 via-red-700 to-red-600 p-5 sm:p-6 text-white shadow-md shadow-red-900/10">
        <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
        <div className="relative">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-100">
              <Wallet className="w-4 h-4" />
              Total Simpanan Anggota
            </div>
            <span className="text-[10px] font-bold bg-white/15 px-2.5 py-0.5 rounded-full">
              TB {tahunBuku}
            </span>
          </div>

          <p className="text-3xl font-extrabold tracking-tight">
            {formatRupiah(totalSimpanan)}
          </p>

          <p className="text-xs text-red-100 mt-2">
            {profile?.nama_lengkap ?? 'Anggota'}
            {profile?.nomor_anggota ? ` • No. ${profile.nomor_anggota}` : ''}
          </p>
        </div>
      </div>

      {/* Rincian Simpanan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1.5">
            <ShieldCheck className="w-4 h-4 text-red-600" />
            Simpanan Pokok
          </div>
          <p className="text-lg font-bold text-slate-900">
            {formatRupiah(simpananPokok)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1.5">
            <PiggyBank className="w-4 h-4 text-amber-600" />
            Simpanan Wajib
          </div>
          <p className="text-lg font-bold text-slate-900">
            {formatRupiah(simpananWajib)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1.5">
            <Wallet className="w-4 h-4 text-slate-700" />
            Simpanan Sukarela
          </div>
          <p className="text-lg font-bold text-slate-900">
            {formatRupiah(simpananSukarela)}
          </p>
        </div>
      </div>

      {/* Kartu Estimasi SHU */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            Estimasi Sisa Hasil Usaha (SHU)
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wide bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
            Menunggu RAT
          </span>
        </div>

        <div className="p-5 space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Jasa Modal (berdasar simpanan)</span>
            <span className="font-semibold text-slate-900">
              {formatRupiah(estimasiShuJasaModal)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Jasa Usaha (berdasar transaksi)</span>
            <span className="font-semibold text-slate-900">
              {formatRupiah(estimasiShuJasaUsaha)}
            </span>
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="font-bold text-slate-900">Total Estimasi SHU</span>
            <span className="text-lg font-extrabold text-emerald-700">
              {formatRupiah(totalEstimasiShu)}
            </span>
          </div>
        </div>
      </div>

      {/* Catatan Info */}
      <div className="rounded-xl bg-red-50/70 border border-red-100 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
        <Info className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
        <p>
          Nominal final simpanan dan pembagian SHU Tahun Buku{' '}
          <span className="font-semibold">{tahunBuku}</span> akan
          diperbarui secara otomatis setelah data buku besar diunggah oleh
          Pengurus dan disahkan dalam forum RAT.
        </p>
      </div>
    </div>
  )
}