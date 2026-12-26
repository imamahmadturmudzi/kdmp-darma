import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import GantiPinForm from './GantiPinForm'
import { User, MapPin, ShieldCheck, Hash } from 'lucide-react'

export default async function AnggotaProfilPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('nama_lengkap, nomor_anggota, dusun, role, is_active')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')

  const inisial = profile.nama_lengkap
    .split(' ')
    .map((n: string) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="space-y-4 p-4 md:p-0 max-w-2xl">
      {/* Kartu Foto & Identitas Profil */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
        <div className="h-20 w-20 rounded-full bg-gradient-to-br from-red-700 to-red-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md shrink-0">
          {inisial}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-extrabold text-slate-900 truncate">
            {profile.nama_lengkap}
          </h1>
          <p className="text-xs text-red-700 font-semibold capitalize mt-0.5">
            {profile.role.replace('_', ' ')} • {profile.is_active ? 'Anggota Aktif' : 'Nonaktif'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Foto profil dapat ditambahkan setelah penyimpanan foto diaktifkan.
          </p>
        </div>
      </div>

      {/* Detail Informasi */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        <div className="px-5 py-3.5 flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-slate-500">
            <Hash className="w-4 h-4 text-red-600" /> Nomor Anggota
          </span>
          <span className="font-mono font-bold text-slate-900">
            {profile.nomor_anggota ?? '-'}
          </span>
        </div>
        <div className="px-5 py-3.5 flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-slate-500">
            <User className="w-4 h-4 text-red-600" /> Nama Lengkap
          </span>
          <span className="font-semibold text-slate-900">
            {profile.nama_lengkap}
          </span>
        </div>
        <div className="px-5 py-3.5 flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-slate-500">
            <MapPin className="w-4 h-4 text-red-600" /> Dusun / Alamat
          </span>
          <span className="font-semibold text-slate-900">
            {profile.dusun ?? '-'}
          </span>
        </div>
        <div className="px-5 py-3.5 flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-slate-500">
            <ShieldCheck className="w-4 h-4 text-red-600" /> Peran Akun
          </span>
          <span className="font-semibold text-slate-900 capitalize">
            {profile.role.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Form Ganti PIN */}
      <GantiPinForm />
    </div>
  )
}