import { createClient } from '@/lib/supabase/server'
import RatForm from './RatForm'
import DeleteRatButton from './DeleteRatButton'

export default async function AdminRatPage() {
  const supabase = await createClient()

  const { data: rat } = await supabase
    .from('rat')
    .select('*')
    .order('tahun_buku', { ascending: false })
    .limit(1)
    .maybeSingle()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Pengaturan RAT</h1>
        <p className="text-sm text-slate-500">
          {rat
            ? `Tahun Buku ${rat.tahun_buku} • Acuan Kuorum per ${rat.tanggal_acuan_kuorum}`
            : 'Data RAT belum tersedia.'}
        </p>
      </div>

      {rat && (
        <>
          <RatForm rat={rat} />
          <DeleteRatButton ratId={rat.id} tahunBuku={rat.tahun_buku} />
        </>
      )}
    </div>
  )
}