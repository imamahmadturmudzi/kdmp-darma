'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type BahanActionState = {
  error?: string
  success?: string
}

export async function tambahBahanRat(
  _prevState: BahanActionState,
  formData: FormData
): Promise<BahanActionState> {
  const rat_id = String(formData.get('rat_id') || '')
  const kategori = String(formData.get('kategori') || 'Laporan').trim()
  const judul = String(formData.get('judul') || '').trim()
  const deskripsi = String(formData.get('deskripsi') || '').trim()
  const file_url = String(formData.get('file_url') || '').trim()
  const urutan = Number(formData.get('urutan') || 1)

  if (!rat_id || !judul || !file_url) {
    return { error: 'Judul dan Link PDF wajib diisi.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi berakhir.' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('koperasi_id, role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin_utama') {
    return { error: 'Hanya Admin Utama yang dapat mengelola dokumen RAT.' }
  }

  const { error } = await supabase.from('bahan_rat').insert({
    koperasi_id: profile.koperasi_id,
    rat_id,
    kategori,
    judul,
    deskripsi: deskripsi || null,
    file_url,
    urutan,
  })

  if (error) {
    return { error: `Gagal menyimpan dokumen: ${error.message}` }
  }

  revalidatePath('/admin/bahan')
  revalidatePath('/anggota/bahan')
  return { success: 'Dokumen berhasil ditambahkan!' }
}

export async function hapusBahanRat(formData: FormData) {
  const id = String(formData.get('id') || '')
  if (!id) return

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data: profile } = await supabase
    .from('profiles')
    .select('koperasi_id, role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin_utama') return

  await supabase
    .from('bahan_rat')
    .delete()
    .eq('id', id)
    .eq('koperasi_id', profile.koperasi_id)

  revalidatePath('/admin/bahan')
  revalidatePath('/anggota/bahan')
}

export async function editBahanRat(
  _prevState: BahanActionState,
  formData: FormData
): Promise<BahanActionState> {
  const id = String(formData.get('id') || '')
  const kategori = String(formData.get('kategori') || 'Laporan').trim()
  const judul = String(formData.get('judul') || '').trim()
  const deskripsi = String(formData.get('deskripsi') || '').trim()
  const file_url = String(formData.get('file_url') || '').trim()
  const urutan = Number(formData.get('urutan') || 1)

  if (!id || !judul || !file_url) {
    return { error: 'ID, Judul, dan Link PDF wajib diisi.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi berakhir.' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('koperasi_id, role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin_utama') {
    return { error: 'Hanya Admin Utama yang dapat mengedit dokumen RAT.' }
  }

  const { error } = await supabase
    .from('bahan_rat')
    .update({
      kategori,
      judul,
      deskripsi: deskripsi || null,
      file_url,
      urutan,
    })
    .eq('id', id)
    .eq('koperasi_id', profile.koperasi_id)

  if (error) {
    return { error: `Gagal memperbarui dokumen: ${error.message}` }
  }

  revalidatePath('/admin/bahan')
  revalidatePath('/anggota/bahan')
  return { success: 'Dokumen berhasil diperbarui!' }
}