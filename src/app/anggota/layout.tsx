import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/app/login/actions'
import {
  Home,
  FileText,
  MessageSquare,
  QrCode,
  Wallet,
  ShieldCheck,
  User,
  LogOut,
} from 'lucide-react'

const navItems = [
  { href: '/anggota', label: 'Beranda', icon: Home },
  { href: '/anggota/bahan', label: 'Bahan', icon: FileText },
  { href: '/anggota/tanya', label: 'Tanya', icon: MessageSquare },
  { href: '/anggota/hari-h', label: 'Hari-H', icon: QrCode },
  { href: '/anggota/shu', label: 'SHU', icon: Wallet },
]

export default async function AnggotaLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('nama_lengkap, nomor_anggota, role, koperasi:koperasi_id(nama)')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')

  const namaKoperasi = Array.isArray(profile.koperasi)
    ? profile.koperasi[0]?.nama
    : (profile.koperasi as { nama?: string } | null)?.nama ?? 'KDKMP'

  const isPengurus = profile.role !== 'anggota'
  const isAdminUtama = profile.role === 'admin_utama'

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top App Bar Merah Putih (Full Width di PC/Tablet maupun HP) */}
      <header className="sticky top-0 z-20 bg-gradient-to-r from-red-800 via-red-700 to-red-600 text-white px-4 lg:px-6 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <Link href="/anggota/profil" className="min-w-0 hover:opacity-90 transition">
            <div className="flex items-center gap-2">
              <img
                src="/logo.png"
                alt="Logo KDKMP Darma"
                className="h-7 w-7 rounded-md bg-white object-contain p-0.5 shadow-sm shrink-0"
              />
              <h1 className="font-bold text-base truncate tracking-tight">
                {namaKoperasi}
              </h1>
            </div>
            <p className="text-[11px] text-red-100 truncate mt-0.5">
              {profile.nama_lengkap}
              {profile.nomor_anggota ? ` • No. ${profile.nomor_anggota}` : ''}
              {isPengurus ? ` • ${profile.role.replace('_', ' ')}` : ''}
            </p>
          </Link>

          <div className="flex items-center gap-1.5 shrink-0">
            {isAdminUtama && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 px-3 py-1.5 text-xs font-semibold transition"
                title="Buka Panel Admin"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}

            <Link
              href="/anggota/profil"
              className="p-2 rounded-full hover:bg-white/15 transition"
              title="Profil & Ganti PIN"
            >
              <User className="w-4 h-4" />
            </Link>

            <form action={logout}>
              <button
                type="submit"
                className="p-2 rounded-full hover:bg-white/15 transition"
                title="Keluar"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Body Wrapper: 1 kolom di HP, Sidebar + Konten di Tablet/PC */}
      <div className="flex-1 w-full max-w-7xl mx-auto flex">
        {/* Sidebar Desktop & Tablet */}
        <aside className="hidden md:flex md:flex-col w-60 lg:w-64 shrink-0 bg-white border-r border-slate-200 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700 transition"
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            )
          })}
        </aside>

        {/* Konten Utama */}
        <main className="flex-1 min-w-0 bg-white md:bg-slate-50 pb-20 md:pb-8">
          <div className="md:p-6 lg:p-8">{children}</div>
        </main>
      </div>

      {/* Bottom Navigation Bar (Hanya tampil di HP) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t border-slate-200 px-1 py-1.5 shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
        <div className="grid grid-cols-5">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center py-1 rounded-xl text-slate-600 hover:text-red-700 hover:bg-red-50/70 transition"
              >
                <div className="p-1">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-semibold leading-none mt-0.5">
                  {item.label}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}