'use client'

import { useState, useActionState } from 'react'
import { loginAnggota, loginAdmin } from './actions'
import { ShieldCheck, User, Loader2 } from 'lucide-react'

const initialState = { error: undefined }

export default function LoginPage() {
  const [tab, setTab] = useState<'anggota' | 'admin'>('anggota')
  const [anggotaState, anggotaAction, isAnggotaPending] = useActionState(loginAnggota, initialState)
  const [adminState, adminAction, isAdminPending] = useActionState(loginAdmin, initialState)

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-white to-slate-100 px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg shadow-red-900/5 border border-red-100 overflow-hidden">
        {/* Aksen Garis Merah Putih di Atas Kartu */}
        <div className="h-2 bg-gradient-to-r from-red-800 via-red-600 to-red-500" />

        <div className="p-6 sm:p-8">
          <div className="text-center mb-6">
            <img
              src="/logo.png"
              alt="Logo KDKMP Darma"
              className="h-16 w-16 mx-auto mb-3 rounded-2xl bg-white object-contain p-1.5 shadow-sm border border-slate-100"
            />
            <h1 className="text-xl font-bold text-slate-900">Portal KDKMP Darma</h1>
            <p className="text-sm text-slate-500 mt-1">
              Masuk untuk mengakses layanan anggota & RAT
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => setTab('anggota')}
              className={`flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition ${
                tab === 'anggota'
                  ? 'bg-white text-red-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-4 h-4" />
              Anggota
            </button>
            <button
              type="button"
              onClick={() => setTab('admin')}
              className={`flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition ${
                tab === 'admin'
                  ? 'bg-white text-red-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Utama
            </button>
          </div>

          {tab === 'anggota' ? (
            <form action={anggotaAction} className="space-y-4">
              <input type="hidden" name="kode_koperasi" value="kdkmp-darma" />

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nomor Anggota
                </label>
                <input
                  name="nomor_anggota"
                  type="text"
                  required
                  placeholder="Contoh: 0001"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  PIN (6 Angka)
                </label>
                <input
                  name="pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="••••••"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tracking-widest focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20"
                />
              </div>

              {anggotaState?.error && (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {anggotaState.error}
                </p>
              )}

              <button
                type="submit"
                disabled={isAnggotaPending}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-700 to-red-600 hover:from-red-800 hover:to-red-700 text-white font-semibold py-2.5 text-sm shadow-sm shadow-red-600/20 transition disabled:opacity-60"
              >
                {isAnggotaPending && <Loader2 className="w-4 h-4 animate-spin" />}
                Masuk sebagai Anggota
              </button>
            </form>
          ) : (
            <form action={adminAction} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email Admin Utama
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="admin@kdmp.id"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Kata Sandi
                </label>
                <input
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/20"
                />
              </div>

              {adminState?.error && (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {adminState.error}
                </p>
              )}

              <button
                type="submit"
                disabled={isAdminPending}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 text-sm transition disabled:opacity-60"
              >
                {isAdminPending && <Loader2 className="w-4 h-4 animate-spin" />}
                Masuk Panel Admin
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  )
}