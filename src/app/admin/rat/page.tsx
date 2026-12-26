'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function updateRat(formData: FormData) {
  const supabase = await createClient()

  const id = String(formData.get('id') || '').trim()
  const tahun_buku = Number(formData.get('tahun_buku'))
  const tanggal_acuan_kuorum = String(formData.get('tanggal_acuan_kuorum') || '').trim()
  const judul = String(formData.get('judul') || '').trim()
  const tanggal_pelaksanaan = String(formData.get('tanggal_pelaksanaan') || '').trim()
  const lokasi = String(formData.get('lokasi') || '').trim()
  const status = String(formData.get('status') || '').trim()

  if (!id || !tahun_buku || !tanggal_acuan_kuorum) {
    return { error: 'ID, tahun buku, dan tanggal acuan kuorum wajib diisi.' }
  }

  // Susun objek update sesuai kolom yang dikirim dari form
  const payload: Record<string, unknown> = {
    tahun_buku,
    tanggal_acuan_kuorum,
  }
  if (judul) payload.judul = judul
  if (tanggal_pelaksanaan) payload.tanggal_pelaksanaan = tanggal_pelaksanaan
  if (lokasi) payload.lokasi = lokasi
  if (status) payload.status = status

  const { error } = await supabase
    .from('rat')
    .update(payload)
    .eq('id', id)

  if (error) {
    return { error: `Gagal memperbarui pengaturan RAT: ${error.message}` }
  }

  revalidatePath('/admin/rat')
  revalidatePath('/admin')
  return { success: true }
}

export async function hapusRat(id: string) {
  if (!id) return { error: 'ID RAT tidak valid.' }

  const supabase = await createClient()
  const { error } = await supabase
    .from('rat')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: `Gagal menghapus data RAT: ${error.message}` }
  }

  revalidatePath('/admin/rat')
  revalidatePath('/admin')
  return { success: true }
}