'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type KonfirmasiState = {
  error?: string
  success?: string
}

export async function simpanKonfirmasiHadir(
  _prevState: KonfirmasiState,
  formData: FormData
): Promise<KonfirmasiState> {
  const rat_id = String(formData.get('rat_id') || '')
  const konfirmasi = String(formData.get('konfirmasi') || '')

  if (!rat_id || !['hadir', 'berhalangan'].includes(konfirmasi)) {
    return { error: 'Pilihan konfirmasi tidak valid.' }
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

  const now = new Date().toISOString()

  const { error } = await supabase
    .from('undangan')
    .upsert(
      {
        koperasi_id: profile.koperasi_id,
        rat_id,
        anggota_id: user.id,
        konfirmasi,
        konfirmasi_at: now,
        dibuka_at: now,
      },
      { onConflict: 'rat_id,anggota_id' }
    )

  if (error) {
    return { error: `Gagal menyimpan: ${error.message}` }
  }

  revalidatePath('/anggota/hari-h')
  revalidatePath('/admin')
  return {
    success:
      konfirmasi === 'hadir'
        ? 'Terima kasih! Anda tercatat akan HADIR.'
        : 'Terima kasih atas konfirmasinya.',
  }
}

export async function kirimSuara(
  _prevState: KonfirmasiState,
  formData: FormData
): Promise<KonfirmasiState> {
  const agenda_id = String(formData.get('agenda_id') || '')
  const pilihan = String(formData.get('pilihan') || '')

  if (!agenda_id || !['setuju', 'tidak_setuju', 'abstain'].includes(pilihan)) {
    return { error: 'Pilihan suara tidak valid.' }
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

  // 1. Cek apakah agenda masih dibuka untuk voting
  const { data: agenda } = await supabase
    .from('agenda')
    .select('id, status')
    .eq('id', agenda_id)
    .single()

  if (!agenda || agenda.status !== 'dibuka') {
    return { error: 'Voting untuk agenda ini sedang tidak dibuka.' }
  }

  // 2. Catat di tabel pemilih (mencegah double voting lewat unique constraint)
  const { error: pemilihError } = await supabase.from('pemilih').insert({
    koperasi_id: profile.koperasi_id,
    agenda_id,
    anggota_id: user.id,
  })

  if (pemilihError) {
    if (pemilihError.code === '23505') {
      return { error: 'Anda sudah menggunakan hak suara untuk agenda ini.' }
    }
    return { error: `Gagal mencatat hak pilih: ${pemilihError.message}` }
  }

  // 3. Simpan isi suara secara anonim (tanpa anggota_id)
  const { error: suaraError } = await supabase.from('suara').insert({
    koperasi_id: profile.koperasi_id,
    agenda_id,
    pilihan,
  })

  if (suaraError) {
    return { error: `Gagal menyimpan suara: ${suaraError.message}` }
  }

  revalidatePath('/anggota/hari-h')
  revalidatePath('/admin/sidang')
  return { success: 'Terima kasih! Suara Anda telah tercatat secara sah.' }
}