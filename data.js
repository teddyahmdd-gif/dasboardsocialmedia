// Mock data for Instagram & TikTok Comment Monitoring Dashboard
// Designed to be easily replaced with real API responses (Instagram Graph API / TikTok API)

const MOCK_TREND_DATA = {
  labels: ['5 Des', '6 Des', '7 Des', '8 Des', '9 Des', '10 Des', '11 Des'],
  instagram: {
    positive: [42, 55, 48, 63, 71, 68, 84],
    neutral: [18, 22, 19, 25, 21, 24, 29],
    negative: [8, 12, 7, 15, 9, 11, 10],
  },
  tiktok: {
    positive: [65, 78, 92, 85, 110, 125, 142],
    neutral: [30, 35, 40, 38, 45, 52, 58],
    negative: [14, 19, 22, 17, 25, 18, 21],
  }
};

const MOCK_COMMENTS = [
  {
    id: 'ig-101',
    platform: 'instagram',
    username: '@nadia.putri99',
    avatarColor: 'bg-pink-500',
    postTitle: 'Reels: Tutorial Setup Meja Kerja Minimalis',
    comment: 'Suka banget sama lighting-nya kak! Boleh spill link lampu meja yang dipake?',
    sentiment: 'positive',
    likes: 48,
    timestamp: '10 menit lalu',
    replied: false,
    replyText: ''
  },
  {
    id: 'tt-201',
    platform: 'tiktok',
    username: '@rendy_tech',
    avatarColor: 'bg-cyan-500',
    postTitle: 'TikTok: Review Jujur Mic Wireless Murah',
    comment: 'Suaranya jernih banget padahal harganya di bawah 200rb, langsung checkout!',
    sentiment: 'positive',
    likes: 132,
    timestamp: '22 menit lalu',
    replied: true,
    replyText: 'Terima kasih banyak! Semoga awet ya mic-nya 🙌'
  },
  {
    id: 'ig-102',
    platform: 'instagram',
    username: '@budi.santoso21',
    avatarColor: 'bg-amber-500',
    postTitle: 'Feed: Promo Akhir Tahun Diskon 50%',
    comment: 'Min, kok pas mau checkout kode promonya gabisa dipake ya? Tolong dibantu.',
    sentiment: 'negative',
    likes: 15,
    timestamp: '35 menit lalu',
    replied: false,
    replyText: ''
  },
  {
    id: 'tt-202',
    platform: 'tiktok',
    username: '@sari_aesthetic',
    avatarColor: 'bg-violet-500',
    postTitle: 'TikTok: Day in My Life Content Creator',
    comment: 'Ini lokasinya di daerah mana ya kak? Cafe-nya keliatan cozy.',
    sentiment: 'neutral',
    likes: 19,
    timestamp: '1 jam lalu',
    replied: false,
    replyText: ''
  },
  {
    id: 'tt-203',
    platform: 'tiktok',
    username: '@kevin.wijaya',
    avatarColor: 'bg-rose-500',
    postTitle: 'TikTok: Review Jujur Mic Wireless Murah',
    comment: 'Pengiriman agak lama sih kemarin, paketku nyampe hampir seminggu.',
    sentiment: 'negative',
    likes: 27,
    timestamp: '2 jam lalu',
    replied: true,
    replyText: 'Mohon maaf atas keterlambatannya kak, kami akan evaluasi pihak ekspedisinya 🙏'
  },
  {
    id: 'ig-103',
    platform: 'instagram',
    username: '@dina_kurnia',
    avatarColor: 'bg-emerald-500',
    postTitle: 'Reels: Tutorial Setup Meja Kerja Minimalis',
    comment: 'Inspiratif banget kontennya, selalu ditunggu upload-an selanjutnya!',
    sentiment: 'positive',
    likes: 64,
    timestamp: '3 jam lalu',
    replied: false,
    replyText: ''
  },
  {
    id: 'tt-204',
    platform: 'tiktok',
    username: '@agus_gaming88',
    avatarColor: 'bg-blue-500',
    postTitle: 'TikTok: Tips Editing Video Cepat di HP',
    comment: 'Pakai aplikasi apa ini bang? CapCut atau Premiere Rush?',
    sentiment: 'neutral',
    likes: 11,
    timestamp: '4 jam lalu',
    replied: true,
    replyText: 'Pakai CapCut versi terbaru bang!'
  },
  {
    id: 'ig-104',
    platform: 'instagram',
    username: '@lisa.maulida',
    avatarColor: 'bg-indigo-500',
    postTitle: 'Feed: Promo Akhir Tahun Diskon 50%',
    comment: 'Adminnya fast respon, barangnya juga ori. Recommended seller!',
    sentiment: 'positive',
    likes: 39,
    timestamp: '5 jam lalu',
    replied: false,
    replyText: ''
  },
  {
    id: 'tt-205',
    platform: 'tiktok',
    username: '@fikri_hidayat',
    avatarColor: 'bg-orange-500',
    postTitle: 'TikTok: Tips Editing Video Cepat di HP',
    comment: 'Kurang jelas penjelasannya di bagian transisi, terlalu cepet.',
    sentiment: 'negative',
    likes: 8,
    timestamp: '6 jam lalu',
    replied: false,
    replyText: ''
  },
  {
    id: 'ig-105',
    platform: 'instagram',
    username: '@maya_s',
    avatarColor: 'bg-teal-500',
    postTitle: 'Reels: Tutorial Setup Meja Kerja Minimalis',
    comment: 'Ukuran mejanya berapa cm ya kak?',
    sentiment: 'neutral',
    likes: 5,
    timestamp: '7 jam lalu',
    replied: false,
    replyText: ''
  }
];
