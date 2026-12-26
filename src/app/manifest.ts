import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'KDKMP Darma - Portal Anggota & RAT',
    short_name: 'KDKMP Darma',
    description: 'Portal resmi anggota, simpanan, SHU, dan RAT KDKMP Darma.',
    start_url: '/anggota',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#b91c1c',
    orientation: 'portrait',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  }
}