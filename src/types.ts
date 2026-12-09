export type PaymentMethod = 'Pay on delivery' | 'Bank Transfer' | 'Paystack'
export type PaymentStatus =
  | 'Not required'
  | 'Awaiting confirmation'
  | 'Pending'
  | 'Paid'
  | 'Failed'

export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Out for delivery'
  | 'Completed'
  | 'Cancelled'

export type WigCustomOptions = {
  capSize: 'Small' | 'Medium' | 'Large'
  density: '150%' | '180%' | '210%'
  laceType: 'Ultra HD Swiss Lace' | 'Medium Brown HD Lace'
}

export type CartItem = {
  id?: number
  cartKey?: string
  name: string
  type?: string
  texture?: string
  length?: string
  price: number
  image?: string
  quantity: number
  customOptions?: WigCustomOptions
  stock_quantity?: number
  active?: boolean
}

export type TransferDetails = {
  senderName: string
  senderBank: string
  transactionReference: string
}
