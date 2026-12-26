'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type RatActionState = {
  error?: string
  success?: string
}

export async function simpanPengaturanRat(
  _prevState: RatActionState,
  formData: FormData
): Promise<RatActionState> {
  const ratId = String(formData.get('id') || '')
  const tanggal_rat = String(formData.get('tanggal_rat') || '')
  const jam_mulai = String(formData.get('jam_mulai') || '08:00')
  const tempat = String(formData.get('tempat') || '').trim()
  const rat_ke = Number(formData.get('rat_ke') || 1)
  const status = String(formData.get('status') || 'persiapan')

  if (!ratId || !tanggal_rat || !tempat) {
    return { error: 'Tanggal RAT dan tempat wajib diisi.' }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('rat')
    .update({
      tanggal_rat,
      jam_mulai,
      tempat,
      rat_ke,
      status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', ratId)

  if (error) {
    return { error: `Gagal menyimpan: ${error.message}` }
  }

  revalidatePath('/admin')
  revalidatePath('/admin/rat')
  return { success: 'Pengaturan RAT berhasil diperbarui.' }
}

'use server'

export async function updateRat(formData: FormData) {
  const supabase = await createClient()

  const id = String(formData.get('id') || '').trim()
  const judul = String(formData.get('judul') || '').trim()
  const tahun_buku = Number(formData.get('tahun_buku') || new Date().getFullYear())
  const tanggal = String(formData.get('tanggal') || '').trim()
  const lokasi = String(formData.get('lokasi') || '').trim()
  const status = String(formData.get('status') || 'terjadwal') // contoh: terjadwal | berlangsung | selesai

  if (!id || !judul) {
    return { error: 'ID dan judul RAT wajib diisi.' }
  }

  const { error } = await supabase
    .from('rat') // sesuaikan dengan nama tabel RAT kamu (mis. rat_sessions / pengaturan_rat)
    .update({
      judul,
      tahun_buku,
      tanggal: tanggal || null,
      lokasi: lokasi || null,
      status,
    })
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
    .from('rat') // sesuaikan dengan nama tabel RAT kamu
    .delete()
    .eq('id', id)

  if (error) {
    return { error: `Gagal menghapus RAT: ${error.message}` }
  }

  revalidatePath('/admin/rat')
  revalidatePath('/admin')
  return { success: true }
}