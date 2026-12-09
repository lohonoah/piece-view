export type BankTransferConfig = {
  bankName: string
  accountNumber: string
  accountName: string
}

export const bankTransferConfig: BankTransferConfig = {
  bankName: (import.meta.env.VITE_PIECE_VIEW_BANK_NAME || '').trim(),
  accountNumber: (import.meta.env.VITE_PIECE_VIEW_ACCOUNT_NUMBER || '').trim(),
  accountName: (import.meta.env.VITE_PIECE_VIEW_ACCOUNT_NAME || '').trim(),
}

export const bankTransferIsConfigured =
  Boolean(bankTransferConfig.bankName &&
    bankTransferConfig.accountNumber &&
    bankTransferConfig.accountName)

export type PaystackMode = 'test' | 'live'

/**
 * Paystack is only offered when the deployment opts in with `VITE_PAYSTACK_ENABLED=true`
 * *and* names a mode we recognise. An unset or misspelled mode stays off rather than
 * guessing, so a half-configured deployment cannot take money.
 */
export function isPaystackCheckoutEnabled(enabled: string | undefined, mode: string | undefined) {
  return enabled === 'true' && (mode === 'test' || mode === 'live')
}

/** Used for labelling only; anything that is not explicitly live is treated as test. */
export function paystackMode(mode: string | undefined): PaystackMode {
  return mode === 'live' ? 'live' : 'test'
}
