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

export async function hapusRat(id: string) {
  if (!id) return { error: 'ID RAT tidak valid.' }

  const supabase = await createClient()
  const { error } = await supabase
    .from('rat')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: `Gagal menghapus RAT: ${error.message}` }
  }

  revalidatePath('/admin/rat')
  revalidatePath('/admin')
  return { success: true }
}