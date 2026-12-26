'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type ProfilState = {
  error?: string
  success?: string
}

export async function gantiPinAnggota(
  _prevState: ProfilState,
  formData: FormData
): Promise<ProfilState> {
  const pinBaru = String(formData.get('pin_baru') || '').trim()
  const konfirmasiPin = String(formData.get('konfirmasi_pin') || '').trim()

  if (!/^\d{6}$/.test(pinBaru)) {
    return { error: 'PIN baru harus tepat 6 digit angka.' }
  }
  if (pinBaru !== konfirmasiPin) {
    return { error: 'Konfirmasi PIN tidak cocok.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi berakhir. Silakan login ulang.' }

  // 1. Update password (PIN) di Supabase Auth
  const { error: authError } = await supabase.auth.updateUser({
    password: pinBaru,
  })

  if (authError) {
    return { error: `Gagal memperbarui PIN: ${authError.message}` }
  }

  // 2. Tandai wajib_ganti_pin = false di tabel profiles
  await supabase
    .from('profiles')
    .update({ wajib_ganti_pin: false })
    .eq('id', user.id)

  revalidatePath('/anggota/profil')
  return { success: 'PIN Anda berhasil diperbarui!' }
}