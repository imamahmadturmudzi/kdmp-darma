'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type TanyaState = {
  error?: string
  success?: string
}

export async function kirimPertanyaan(
  _prevState: TanyaState,
  formData: FormData
): Promise<TanyaState> {
  const isi_pertanyaan = String(formData.get('isi_pertanyaan') || '').trim()
  const rat_id = String(formData.get('rat_id') || '')

  if (!rat_id) {
    return { error: 'Belum ada jadwal RAT aktif.' }
  }
  if (!isi_pertanyaan || isi_pertanyaan.length < 5) {
    return { error: 'Pertanyaan atau usulan minimal 5 karakter.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi berakhir. Silakan login ulang.' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('koperasi_id')
    .eq('id', user.id)
    .single()

  if (!profile) return { error: 'Profil tidak ditemukan.' }

  const { error } = await supabase.from('pertanyaan').insert({
    koperasi_id: profile.koperasi_id,
    rat_id,
    anggota_id: user.id,
    isi_pertanyaan,
    status: 'masuk',
    tampil_terbuka: false,
  })

  if (error) {
    return { error: `Gagal mengirim: ${error.message}` }
  }

  revalidatePath('/anggota/tanya')
  return { success: 'Terkirim!' }
}