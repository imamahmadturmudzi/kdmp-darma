'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export type AnggotaActionState = {
  error?: string
  success?: string
}

export async function tambahAnggota(
  _prevState: AnggotaActionState,
  formData: FormData
): Promise<AnggotaActionState> {
  const nomor_anggota = String(formData.get('nomor_anggota') || '').trim().toUpperCase()
  const nama_lengkap = String(formData.get('nama_lengkap') || '').trim()
  const dusun = String(formData.get('dusun') || '').trim()
  const pin = String(formData.get('pin') || '123456').trim()

  if (!nomor_anggota || !nama_lengkap) {
    return { error: 'Nomor anggota dan nama lengkap wajib diisi.' }
  }
  if (!/^\d{6}$/.test(pin)) {
    return { error: 'PIN awal harus 6 digit angka.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi berakhir. Silakan login ulang.' }

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('koperasi_id, role, koperasi:koperasi_id(kode_unik)')
    .eq('id', user.id)
    .single()

  if (!adminProfile || adminProfile.role !== 'admin_utama') {
    return { error: 'Hanya Admin Utama yang dapat menambah anggota.' }
  }

  const kodeKoperasi = Array.isArray(adminProfile.koperasi)
    ? adminProfile.koperasi[0]?.kode_unik
    : (adminProfile.koperasi as { kode_unik?: string } | null)?.kode_unik ?? 'kdkmp-darma'

  const syntheticEmail = `${nomor_anggota.toLowerCase()}@${kodeKoperasi}.kdmp.local`

  const adminClient = createAdminClient()

  // 1. Buat akun di Supabase Auth
  const { data: newUser, error: authError } = await adminClient.auth.admin.createUser({
    email: syntheticEmail,
    password: pin,
    email_confirm: true,
  })

  if (authError || !newUser.user) {
    return { error: `Gagal membuat akun: ${authError?.message ?? 'Terjadi kesalahan.'}` }
  }

  // 2. Simpan ke tabel profiles
  const { error: profileError } = await adminClient.from('profiles').insert({
    id: newUser.user.id,
    koperasi_id: adminProfile.koperasi_id,
    nomor_anggota,
    nama_lengkap,
    dusun: dusun || null,
    role: 'anggota',
    wajib_ganti_pin: true,
    is_active: true,
  })

  if (profileError) {
    await adminClient.auth.admin.deleteUser(newUser.user.id)
    return { error: `Gagal menyimpan profil: ${profileError.message}` }
  }

  revalidatePath('/admin')
  revalidatePath('/admin/anggota')
  return { success: `Anggota ${nama_lengkap} (${nomor_anggota}) berhasil ditambahkan dengan PIN awal ${pin}.` }
}

export async function catatKehadiran(formData: FormData) {
  const rat_id = String(formData.get('rat_id') || '')
  const anggota_id = String(formData.get('anggota_id') || '')
  const metode = String(formData.get('metode') || 'luring')

  if (!rat_id || !anggota_id) return

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data: profile } = await supabase
    .from('profiles')
    .select('koperasi_id, role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin_utama') return

  await supabase.from('kehadiran').upsert(
    {
      koperasi_id: profile.koperasi_id,
      rat_id,
      anggota_id,
      metode: metode === 'daring' ? 'daring' : 'luring',
      dicatat_oleh: user.id,
      waktu_hadir: new Date().toISOString(),
    },
    { onConflict: 'rat_id,anggota_id' }
  )

  revalidatePath('/admin')
  revalidatePath('/admin/anggota')
  revalidatePath('/anggota/hari-h')
}

export async function batalKehadiran(formData: FormData) {
  const rat_id = String(formData.get('rat_id') || '')
  const anggota_id = String(formData.get('anggota_id') || '')
  if (!rat_id || !anggota_id) return

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin_utama') return

  await supabase
    .from('kehadiran')
    .delete()
    .eq('rat_id', rat_id)
    .eq('anggota_id', anggota_id)

  revalidatePath('/admin')
  revalidatePath('/admin/anggota')
  revalidatePath('/anggota/hari-h')
}

export async function ubahRoleAnggota(formData: FormData) {
  const anggota_id = String(formData.get('anggota_id') || '')
  const role_baru = String(formData.get('role_baru') || 'anggota')

  const roleValid = ['anggota', 'pengurus', 'ketua', 'sekretaris', 'bendahara', 'pengawas']
  if (!anggota_id || !roleValid.includes(role_baru)) return

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  // 1. Verifikasi hak akses: hanya Admin Utama yang boleh mengubah label jabatan
  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('koperasi_id, role')
    .eq('id', user.id)
    .single()

  if (!adminProfile || adminProfile.role !== 'admin_utama') {
    console.error('Akses ditolak: hanya Admin Utama yang dapat mengubah jabatan.')
    return
  }

  // 2. Eksekusi update memakai createAdminClient (bebas blokir RLS)
  const adminClient = createAdminClient()

  const { error } = await adminClient
    .from('profiles')
    .update({ role: role_baru })
    .eq('id', anggota_id)
    .eq('koperasi_id', adminProfile.koperasi_id)

  if (error) {
    console.error('Gagal ubah jabatan:', error.message)
    return
  }

  revalidatePath('/admin/anggota')
  revalidatePath('/anggota')
}

export async function editAnggota(
  _prevState: AnggotaActionState,
  formData: FormData
): Promise<AnggotaActionState> {
  const anggota_id = String(formData.get('anggota_id') || '')
  const nomor_anggota = String(formData.get('nomor_anggota') || '').trim().toUpperCase()
  const nama_lengkap = String(formData.get('nama_lengkap') || '').trim()
  const dusun = String(formData.get('dusun') || '').trim()

  if (!anggota_id || !nomor_anggota || !nama_lengkap) {
    return { error: 'ID, nomor anggota, dan nama lengkap wajib diisi.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi berakhir. Silakan login ulang.' }

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('koperasi_id, role, koperasi:koperasi_id(kode_unik)')
    .eq('id', user.id)
    .single()

  if (!adminProfile || adminProfile.role !== 'admin_utama') {
    return { error: 'Hanya Admin Utama yang dapat mengedit data anggota.' }
  }

  const adminClient = createAdminClient()

  // Update profil di database
  const { error: updateError } = await adminClient
    .from('profiles')
    .update({
      nomor_anggota,
      nama_lengkap,
      dusun: dusun || null,
    })
    .eq('id', anggota_id)
    .eq('koperasi_id', adminProfile.koperasi_id)

  if (updateError) {
    return { error: `Gagal mengedit profil: ${updateError.message}` }
  }

  // Sinkronkan email sintetis di Supabase Auth jika nomor anggota berubah
  const kodeKoperasi = Array.isArray(adminProfile.koperasi)
    ? adminProfile.koperasi[0]?.kode_unik
    : (adminProfile.koperasi as { kode_unik?: string } | null)?.kode_unik ?? 'kdkmp-darma'
  const syntheticEmail = `${nomor_anggota.toLowerCase()}@${kodeKoperasi}.kdmp.local`

  const { error: authError } = await adminClient.auth.admin.updateUserById(anggota_id, {
    email: syntheticEmail,
    email_confirm: true,
  })

  if (authError) {
    return { error: `Profil tersimpan, tapi gagal sinkron login: ${authError.message}` }
  }

  revalidatePath('/admin')
  revalidatePath('/admin/anggota')
  return { success: `Data ${nama_lengkap} (${nomor_anggota}) berhasil diperbarui!` }
}

export async function resetPinAnggota(formData: FormData) {
  const anggota_id = String(formData.get('anggota_id') || '')
  const pin_baru = String(formData.get('pin_baru') || '123456').trim()

  if (!anggota_id || !/^\d{6}$/.test(pin_baru)) return

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('koperasi_id, role')
    .eq('id', user.id)
    .single()

  if (!adminProfile || adminProfile.role !== 'admin_utama') return

  const adminClient = createAdminClient()
  await adminClient.auth.admin.updateUserById(anggota_id, {
    password: pin_baru,
  })
  await adminClient
    .from('profiles')
    .update({ wajib_ganti_pin: true })
    .eq('id', anggota_id)
    .eq('koperasi_id', adminProfile.koperasi_id)

  revalidatePath('/admin/anggota')
}

'use server'

export async function updateAnggota(formData: FormData) {
  const supabase = await createClient()

  const id = String(formData.get('id') || '').trim()
  const nama_lengkap = String(formData.get('nama_lengkap') || '').trim()
  const nomor_anggota = String(formData.get('nomor_anggota') || '').trim()
  const no_hp = String(formData.get('no_hp') || '').trim()
  const alamat = String(formData.get('alamat') || '').trim()
  const status = String(formData.get('status') || 'aktif') // contoh: aktif | nonaktif | keluar

  if (!id || !nama_lengkap || !nomor_anggota) {
    return { error: 'ID, nama lengkap, dan nomor anggota wajib diisi.' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      nama_lengkap,
      nomor_anggota,
      no_hp: no_hp || null,
      alamat: alamat || null,
      status,
    })
    .eq('id', id)

  if (error) {
    return { error: `Gagal memperbarui anggota: ${error.message}` }
  }

  revalidatePath('/admin/anggota')
  revalidatePath('/admin')
  return { success: true }
}

export async function hapusAnggota(anggotaId: string) {
  if (!anggotaId) return { error: 'ID anggota tidak valid.' }

  const supabase = await createClient()

  // Cek otorisasi admin_utama
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi login berakhir.' }

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!adminProfile || adminProfile.role !== 'admin_utama') {
    return { error: 'Tidak memiliki akses untuk menghapus anggota.' }
  }

  // Hapus data profil anggota
  const { error: deleteError } = await supabase
    .from('profiles')
    .delete()
    .eq('id', anggotaId)

  if (deleteError) {
    return {
      error: deleteError.code === '23503'
        ? 'Anggota ini memiliki riwayat simpanan/kehadiran/suara. Nonaktifkan statusnya atau hapus riwayat terkait terlebih dahulu.'
        : `Gagal menghapus anggota: ${deleteError.message}`,
    }
  }

  revalidatePath('/admin/anggota')
  revalidatePath('/admin')
  return { success: true }
}