export type StoreSettings = {
  bankName: string
  accountNumber: string
  accountName: string
  whatsappNumber: string
  supportEmail: string
  promoCodes: Record<string, { type: 'percent' | 'flat'; value: number; minOrder?: number; label: string }>
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  bankName: 'Guaranty Trust Bank (GTBank)',
  accountNumber: '0123456789',
  accountName: 'PIECE VIEW CONCIERGE',
  whatsappNumber: '2348000000000',
  supportEmail: 'concierge@pieceview.com',
  promoCodes: {
    WELCOME10: { type: 'percent', value: 10, label: '10% Welcome Discount' },
    PIECEVIP: { type: 'flat', value: 15000, minOrder: 100000, label: '₦15,000 VIP Privilege Discount' },
    LAUNCH5: { type: 'percent', value: 5, label: '5% Launch Celebration Discount' },
  },
}

export function getStoreSettings(): StoreSettings {
  try {
    const saved = localStorage.getItem('pieceview_store_settings')
    if (saved) {
      const parsed = JSON.parse(saved)
      return {
        ...DEFAULT_STORE_SETTINGS,
        ...parsed,
        promoCodes: { ...DEFAULT_STORE_SETTINGS.promoCodes, ...(parsed.promoCodes || {}) },
      }
    }
  } catch {}
  return DEFAULT_STORE_SETTINGS
}

export function saveStoreSettings(settings: Partial<StoreSettings>): StoreSettings {
  const current = getStoreSettings()
  const updated = { ...current, ...settings }
  try {
    localStorage.setItem('pieceview_store_settings', JSON.stringify(updated))
  } catch {}
  return updated
}
