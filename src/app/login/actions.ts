'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type LoginState = {
  error?: string
}

export async function loginAnggota(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const kodeKoperasi = String(formData.get('kode_koperasi') || '').trim().toLowerCase()
  const nomorAnggota = String(formData.get('nomor_anggota') || '').trim().toUpperCase()
  const pin = String(formData.get('pin') || '').trim()

  if (!kodeKoperasi || !nomorAnggota || !pin) {
    return { error: 'Kode koperasi, nomor anggota, dan PIN wajib diisi.' }
  }

  if (!/^\d{6}$/.test(pin)) {
    return { error: 'PIN harus berupa 6 digit angka.' }
  }

  const syntheticEmail = `${nomorAnggota.toLowerCase()}@${kodeKoperasi}.kdmp.local`
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithPassword({
    email: syntheticEmail,
    password: pin,
  })

  if (error || !data.user) {
    return { error: 'Nomor anggota atau PIN tidak sesuai.' }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_active, wajib_ganti_pin')
    .eq('id', data.user.id)
    .single()

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut()
    return { error: 'Akun anggota tidak aktif. Hubungi Pengurus KDMP.' }
  }

  redirect('/anggota')
}

export async function loginAdmin(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get('email') || '').trim().toLowerCase()
  const password = String(formData.get('password') || '')

  if (!email || !password) {
    return { error: 'Email dan kata sandi wajib diisi.' }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error || !data.user) {
    return { error: 'Email atau kata sandi salah.' }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', data.user.id)
    .single()

  if (!profile || !profile.is_active || profile.role === 'anggota') {
    await supabase.auth.signOut()
    return { error: 'Akun ini tidak memiliki akses ke panel Admin.' }
  }

  redirect('/admin')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}