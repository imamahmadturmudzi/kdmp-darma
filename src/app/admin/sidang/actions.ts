'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type SidangActionState = {
  error?: string
  success?: string
}

export async function jawabPertanyaan(
  _prevState: SidangActionState,
  formData: FormData
): Promise<SidangActionState> {
  const id = String(formData.get('id') || '')
  const jawaban = String(formData.get('jawaban') || '').trim()
  const status = String(formData.get('status') || 'dijawab_prarat')
  const tampil_terbuka = formData.get('tampil_terbuka') === 'on'

  if (!id || !jawaban) {
    return { error: 'Jawaban wajib diisi.' }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('pertanyaan')
    .update({
      jawaban,
      status,
      tampil_terbuka,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) {
    return { error: `Gagal menyimpan jawaban: ${error.message}` }
  }

  revalidatePath('/admin/sidang')
  revalidatePath('/anggota/tanya')
  return { success: 'Jawaban berhasil dikirim!' }
}

export async function tambahAgenda(
  _prevState: SidangActionState,
  formData: FormData
): Promise<SidangActionState> {
  const rat_id = String(formData.get('rat_id') || '')
  const nomor_urut = Number(formData.get('nomor_urut') || 1)
  const judul = String(formData.get('judul') || '').trim()
  const cara_keputusan = String(formData.get('cara_keputusan') || 'mufakat')
  const sifat_voting = String(formData.get('sifat_voting') || 'terbuka')

  if (!rat_id || !judul) {
    return { error: 'Judul agenda wajib diisi.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi berakhir.' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('koperasi_id')
    .eq('id', user.id)
    .single()

  if (!profile) return { error: 'Profil tidak ditemukan.' }

  const { error } = await supabase.from('agenda').insert({
    koperasi_id: profile.koperasi_id,
    rat_id,
    nomor_urut,
    judul,
    cara_keputusan,
    sifat_voting,
    status: 'belum_dibuka',
  })

  if (error) {
    return { error: `Gagal menambah agenda: ${error.message}` }
  }

  revalidatePath('/admin/sidang')
  return { success: 'Agenda sidang ditambahkan.' }
}

export async function ubahStatusAgenda(formData: FormData) {
  const id = String(formData.get('id') || '')
  const status = String(formData.get('status') || '')
  if (!id || !status) return

  const supabase = await createClient()
  await supabase
    .from('agenda')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)

  revalidatePath('/admin/sidang')
}