import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Users, CalendarCheck, Vote, Calendar, ArrowRight, ShieldCheck } from 'lucide-react'

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const { data: rat } = await supabase
    .from('rat')
    .select('*')
    .order('tahun_buku', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { count: totalAnggota } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'anggota')
    .eq('is_active', true)

  const { count: totalKonfirmasi } = rat
    ? await supabase
        .from('undangan')
        .select('*', { count: 'exact', head: true })
        .eq('rat_id', rat.id)
        .eq('konfirmasi', 'hadir')
    : { count: 0 }

  const { count: totalHadir } = rat
    ? await supabase
        .from('kehadiran')
        .select('*', { count: 'exact', head: true })
        .eq('rat_id', rat.id)
    : { count: 0 }

  const n = totalAnggota ?? 0
  const hadir = totalHadir ?? 0
  const targetKuorum =
    rat?.rat_ke === 2 ? Math.ceil(n / 3) : Math.floor(n / 2) + (n > 0 ? 1 : 0)
  const kuorumTercapai = n > 0 && hadir >= targetKuorum

  return (
    <div className="space-y-6">
      {/* Hero Banner Merah Putih */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-800 via-red-700 to-red-600 p-6 sm:p-7 text-white shadow-md shadow-red-900/10">
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide uppercase mb-2.5 backdrop-blur-sm">
              <ShieldCheck className="w-3.5 h-3.5" />
              Koperasi Desa Merah Putih
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Ringkasan RAT</h1>
            <p className="text-sm text-red-100 mt-1">
              {rat
                ? `Tahun Buku ${rat.tahun_buku} • RAT ke-${rat.rat_ke} • ${rat.tempat}`
                : 'Belum ada jadwal RAT aktif'}
            </p>
          </div>
          <Link
            href="/admin/rat"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-red-50 transition shadow-sm shrink-0"
          >
            Atur Jadwal RAT
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Kartu Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-red-600 p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold mb-2">
            <Users className="w-4 h-4 text-red-600" />
            Anggota Aktif
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{n}</p>
          <p className="text-[11px] text-slate-500 mt-1">Basis hitung kuorum</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-red-500 p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold mb-2">
            <CalendarCheck className="w-4 h-4 text-red-500" />
            Konfirmasi Hadir
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{totalKonfirmasi ?? 0}</p>
          <p className="text-[11px] text-slate-500 mt-1">Dari undangan digital</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-amber-500 p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold mb-2">
            <Vote className="w-4 h-4 text-amber-600" />
            Hadir / Kuorum
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {hadir} <span className="text-base font-medium text-slate-400">/ {targetKuorum}</span>
          </p>
          <p className={`text-[11px] mt-1 font-semibold ${kuorumTercapai ? 'text-emerald-600' : 'text-amber-600'}`}>
            {n === 0 ? 'Belum ada data anggota' : kuorumTercapai ? 'Kuorum Tercapai' : 'Belum Kuorum'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-slate-800 p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold mb-2">
            <Calendar className="w-4 h-4 text-slate-700" />
            Tanggal RAT
          </div>
          <p className="text-xl font-extrabold text-slate-900">
            {rat?.tanggal_rat ?? '-'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1.5 capitalize">
            Status: <span className="font-semibold text-red-700">{rat?.status ?? '-'}</span>
          </p>
        </div>
      </div>

      {/* Akses Cepat */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/admin/rat"
          className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-red-400 hover:shadow-md transition-all flex items-center justify-between"
        >
          <div>
            <h2 className="text-sm font-bold text-slate-900 group-hover:text-red-700 transition">
              Pengaturan Jadwal RAT
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Ubah tanggal, jam, tempat, status persiapan, atau RAT ke-1 / ke-2.
            </p>
          </div>
          <div className="h-9 w-9 rounded-full bg-red-50 flex items-center justify-center group-hover:bg-red-600 transition">
            <ArrowRight className="w-4 h-4 text-red-600 group-hover:text-white transition" />
          </div>
        </Link>

        <Link
          href="/admin/anggota"
          className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-red-400 hover:shadow-md transition-all flex items-center justify-between"
        >
          <div>
            <h2 className="text-sm font-bold text-slate-900 group-hover:text-red-700 transition">
              Kelola Anggota
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Lihat daftar anggota aktif yang menjadi dasar perhitungan kuorum & SHU.
            </p>
          </div>
          <div className="h-9 w-9 rounded-full bg-red-50 flex items-center justify-center group-hover:bg-red-600 transition">
            <ArrowRight className="w-4 h-4 text-red-600 group-hover:text-white transition" />
          </div>
        </Link>
      </div>
    </div>
  )
}