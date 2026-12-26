'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type SimpananActionState = {
  error?: string
  success?: string
}

export async function simpanDataSimpanan(
  _prevState: SimpananActionState,
  formData: FormData
): Promise<SimpananActionState> {
  const anggota_id = String(formData.get('anggota_id') || '')
  const tahun_buku = Number(formData.get('tahun_buku') || 0)
  const simpanan_pokok = Number(formData.get('simpanan_pokok') || 0)
  const simpanan_wajib = Number(formData.get('simpanan_wajib') || 0)
  const simpanan_sukarela = Number(formData.get('simpanan_sukarela') || 0)
  const estimasi_jasa_modal = Number(formData.get('estimasi_jasa_modal') || 0)
  const estimasi_jasa_usaha = Number(formData.get('estimasi_jasa_usaha') || 0)

  if (!anggota_id || !tahun_buku) {
    return { error: 'Anggota dan tahun buku wajib diisi.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi berakhir. Silakan login ulang.' }

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('koperasi_id, role')
    .eq('id', user.id)
    .single()

  if (!adminProfile || adminProfile.role !== 'admin_utama') {
    return { error: 'Hanya Admin Utama yang dapat mengubah data keuangan.' }
  }

  const { error } = await supabase
    .from('simpanan')
    .upsert(
      {
        koperasi_id: adminProfile.koperasi_id,
        anggota_id,
        tahun_buku,
        simpanan_pokok,
        simpanan_wajib,
        simpanan_sukarela,
        estimasi_jasa_modal,
        estimasi_jasa_usaha,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'anggota_id,tahun_buku' }
    )

  if (error) {
    return { error: `Gagal menyimpan: ${error.message}` }
  }

  revalidatePath('/admin/simpanan')
  revalidatePath('/anggota/shu')
  return { success: 'Data simpanan & SHU berhasil disimpan!' }
}

export async function hitungShuJasaModalOtomatis(
  _prevState: SimpananActionState,
  formData: FormData
): Promise<SimpananActionState> {
  const tahun_buku = Number(formData.get('tahun_buku') || 0)
  const total_shu_jasa_modal = Number(formData.get('total_shu_jasa_modal') || 0)
  const ikut_sukarela = formData.get('ikut_sukarela') === 'on'

  if (!tahun_buku || total_shu_jasa_modal <= 0) {
    return { error: 'Masukkan nominal Total SHU Jasa Modal lebih dari 0.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi berakhir. Silakan login ulang.' }

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('koperasi_id, role')
    .eq('id', user.id)
    .single()

  if (!adminProfile || adminProfile.role !== 'admin_utama') {
    return { error: 'Hanya Admin Utama yang dapat menghitung/membagikan SHU.' }
  }

  const { data: rows, error: fetchError } = await supabase
    .from('simpanan')
    .select('id, simpanan_pokok, simpanan_wajib, simpanan_sukarela')
    .eq('koperasi_id', adminProfile.koperasi_id)
    .eq('tahun_buku', tahun_buku)

  if (fetchError || !rows || rows.length === 0) {
    return { error: 'Belum ada data simpanan anggota pada tahun buku ini.' }
  }

  const hitungBasis = (r: {
    simpanan_pokok: number | string
    simpanan_wajib: number | string
    simpanan_sukarela: number | string
  }) =>
    Number(r.simpanan_pokok || 0) +
    Number(r.simpanan_wajib || 0) +
    (ikut_sukarela ? Number(r.simpanan_sukarela || 0) : 0)

  const totalBasis = rows.reduce((sum, r) => sum + hitungBasis(r), 0)

  if (totalBasis <= 0) {
    return { error: 'Total simpanan dasar seluruh anggota masih Rp 0.' }
  }

  // Hitung & update proporsional per anggota (dibulatkan ke rupiah terdekat)
  for (const r of rows) {
    const basisAnggota = hitungBasis(r)
    const bagianShu = Math.round((basisAnggota / totalBasis) * total_shu_jasa_modal)

    await supabase
      .from('simpanan')
      .update({
        estimasi_jasa_modal: bagianShu,
        updated_at: new Date().toISOString(),
      })
      .eq('id', r.id)
  }

  revalidatePath('/admin/simpanan')
  revalidatePath('/anggota/shu')
  return {
    success: `Berhasil membagi SHU Jasa Modal ke ${rows.length} anggota secara proporsional!`,
  }
}