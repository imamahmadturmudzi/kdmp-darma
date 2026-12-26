import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/app/login/actions'
import {
  LayoutDashboard,
  Users,
  CalendarCog,
  Vote,
  Wallet,
  FileText,
  LogOut,
} from 'lucide-react'

const navItems = [
  { href: '/admin', label: 'Ringkasan', icon: LayoutDashboard },
  { href: '/admin/anggota', label: 'Anggota', icon: Users },
  { href: '/admin/rat', label: 'Pengaturan RAT', icon: CalendarCog },
  { href: '/admin/sidang', label: 'Sidang & Suara', icon: Vote },
  { href: '/admin/simpanan', label: 'Simpanan', icon: Wallet },
  { href: '/admin/bahan', label: 'Bahan RAT', icon: FileText },
]

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('nama_lengkap, role, koperasi:koperasi_id(nama)')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin_utama') redirect('/anggota')

  const namaKoperasi = Array.isArray(profile.koperasi)
    ? profile.koperasi[0]?.nama
    : (profile.koperasi as { nama?: string } | null)?.nama ?? 'KDKMP'

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:flex-col w-64 bg-white border-r border-slate-200/80 shadow-sm">
        {/* Aksen Garis Merah Putih di Atas Sidebar */}
        <div className="h-1.5 bg-gradient-to-r from-red-800 via-red-600 to-red-500" />

        <div className="p-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Logo KDKMP Darma"
              className="h-8 w-8 rounded-md bg-white object-contain p-0.5 shadow-sm shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 leading-tight truncate">
                {namaKoperasi}
              </p>
              <p className="text-[11px] font-medium text-red-700">Panel Admin RAT</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 transition-all duration-150"
              >
                <Icon className="w-4 h-4 text-slate-400 group-hover:text-red-600 transition-colors" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 bg-slate-50/60">
          <p className="text-xs font-bold text-slate-900 truncate">{profile.nama_lengkap}</p>
          <p className="text-[11px] text-slate-500 capitalize mb-3">
            {profile.role.replace('_', ' ')}
          </p>
          <form action={logout}>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition-all duration-150"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header Mobile Merah Putih */}
        <header className="md:hidden bg-gradient-to-r from-red-800 to-red-600 text-white px-4 py-3.5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="Logo KDKMP Darma"
              className="h-7 w-7 rounded-md bg-white object-contain p-0.5 shadow-sm shrink-0"
            />
            <span className="font-bold text-sm truncate">{namaKoperasi}</span>
          </div>
          <form action={logout}>
            <button
              type="submit"
              className="text-xs font-semibold bg-white/15 hover:bg-white/25 border border-white/30 rounded-lg px-2.5 py-1 transition"
            >
              Keluar
            </button>
          </form>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}