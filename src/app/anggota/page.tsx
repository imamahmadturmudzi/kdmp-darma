import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import {
  Megaphone,
  FileText,
  MessageSquare,
  QrCode,
  Wallet,
  CheckCheck,
  ChevronRight,
  BadgeCheck,
} from 'lucide-react'

const ROLE_LABEL: Record<string, string> = {
  admin_utama: 'Admin Utama',
  ketua: 'Ketua',
  sekretaris: 'Sekretaris',
  bendahara: 'Bendahara',
  pengawas: 'Pengawas',
  pengurus: 'Pengurus',
  anggota: 'Anggota',
}

export default async function AnggotaBerandaPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = user
    ? await supabase
        .from('profiles')
        .select('nama_lengkap, nomor_anggota, role')
        .eq('id', user.id)
        .single()
    : { data: null }

  const labelJabatan = profile?.role
    ? ROLE_LABEL[profile.role] ?? profile.role
    : 'Anggota'

  const { data: rat } = await supabase
    .from('rat')
    .select('*')
    .order('tahun_buku', { ascending: false })
    .limit(1)
    .maybeSingle()

  const chatItems = [
    {
      href: '/anggota/hari-h',
      title: 'Undangan Resmi RAT',
      subtitle: rat
        ? `Tahun Buku ${rat.tahun_buku} • ${rat.tanggal_rat} di ${rat.tempat}`
        : 'Jadwal RAT akan diumumkan segera.',
      time:
        rat?.status === 'berlangsung'
          ? 'LIVE'
          : rat?.tanggal_rat?.slice(5) ?? 'Info',
      unread: true,
      icon: Megaphone,
      iconBg: 'bg-red-600 text-white',
    },
    {
      href: '/anggota/bahan',
      title: 'Bahan & Laporan RAT',
      subtitle: 'Laporan Pertanggungjawaban (LPJ) & Rencana Kerja',
      time: 'PDF',
      unread: false,
      icon: FileText,
      iconBg: 'bg-red-100 text-red-700',
    },
    {
      href: '/anggota/tanya',
      title: 'Tanya & Usul Anggota',
      subtitle: 'Sampaikan pertanyaan atau usulan sebelum & saat rapat',
      time: 'Aktif',
      unread: false,
      icon: MessageSquare,
      iconBg: 'bg-amber-100 text-amber-700',
    },
    {
      href: '/anggota/hari-h',
      title: 'Presensi & Voting Hari-H',
      subtitle: 'Tunjukkan QR Kehadiran & gunakan hak suara Anda',
      time: rat?.status === 'berlangsung' ? 'Buka' : 'Nanti',
      unread: rat?.status === 'berlangsung',
      icon: QrCode,
      iconBg: 'bg-slate-900 text-white',
    },
    {
      href: '/anggota/shu',
      title: 'Ringkasan Simpanan & SHU',
      subtitle: 'Cek simpanan pokok, wajib, dan estimasi pembagian SHU',
      time: 'Info',
      unread: false,
      icon: Wallet,
      iconBg: 'bg-emerald-100 text-emerald-700',
    },
  ]

  return (
    <div className="space-y-0 md:space-y-5">
      {/* Kartu Identitas & Jabatan Anggota */}
      {profile && (
        <div className="px-4 py-3.5 md:rounded-2xl bg-white border-b md:border border-slate-200 md:shadow-sm flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm md:text-base font-bold text-slate-900 truncate">
              {profile.nama_lengkap}
            </p>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              {profile.nomor_anggota && (
                <span className="font-mono text-[11px] font-semibold text-slate-500">
                  No. {profile.nomor_anggota}
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold">
                <BadgeCheck className="w-3 h-3" />
                {labelJabatan}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Strip Status ala Broadcast WhatsApp */}
      <div className="px-4 py-3.5 md:rounded-2xl bg-red-50/80 border-b md:border border-red-100 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-red-700 uppercase tracking-wide">
            Info RAT {rat?.tahun_buku ?? ''}
          </p>
          <p className="text-xs md:text-sm text-slate-700 truncate mt-0.5">
            {rat
              ? `Status: ${rat.status.toUpperCase()} • ${rat.tempat}`
              : 'Belum ada RAT aktif'}
          </p>
        </div>
        <span className="shrink-0 inline-flex items-center px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-bold">
          RAT ke-{rat?.rat_ke ?? 1}
        </span>
      </div>

      {/* Daftar Menu: Chat List di HP, Card Grid di Tablet/PC */}
      <div className="divide-y divide-slate-100 md:divide-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4 bg-white md:bg-transparent">
        {chatItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.title}
              href={item.href}
              className="flex items-center gap-3.5 px-4 py-3.5 md:p-5 md:bg-white md:rounded-2xl md:border md:border-slate-200 md:shadow-sm hover:bg-red-50/40 md:hover:border-red-300 md:hover:shadow-md transition"
            >
              <div
                className={`h-12 w-12 rounded-full shrink-0 flex items-center justify-center shadow-sm ${item.iconBg}`}
              >
                <Icon className="w-5 h-5" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900 truncate">
                    {item.title}
                  </h2>
                  <span
                    className={`text-[10px] font-semibold shrink-0 ${
                      item.unread ? 'text-red-600' : 'text-slate-400'
                    }`}
                  >
                    {item.time}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                    {!item.unread && (
                      <CheckCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                    )}
                    <span className="truncate">{item.subtitle}</span>
                  </p>

                  {item.unread ? (
                    <span className="h-2.5 w-2.5 rounded-full bg-red-600 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                  )}
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}