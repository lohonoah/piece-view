import { getCartProductQuantity } from '../commerce'
import type { CartItem, WigCustomOptions } from '../types'
import { getCartItemKey } from '../wigCustomization'

/** Per-piece purchase ceiling, mirrored by the `place_customer_order` function. */
export const PURCHASE_LIMIT = 20

type CartInput = {
  cart: CartItem[]
  item: {
    name: string
    type?: string
    texture?: string
    length?: string
    price: number
    image?: string
    stock_quantity?: number
    active?: boolean
  }
  quantity?: number
  customOptions?: WigCustomOptions
  setCart: (items: CartItem[]) => void
  setNotice: (message: string) => void
}

export function addToCart({ cart, item, quantity = 1, customOptions, setCart, setNotice }: CartInput): void {
  const purchaseLimit = Math.min(item.stock_quantity ?? 0, PURCHASE_LIMIT)
  const alreadyInBag = getCartProductQuantity(cart, item.name)

  if (purchaseLimit <= alreadyInBag) {
    setNotice(
      alreadyInBag
        ? 'You have reached the purchase limit for this piece'
        : 'That piece is out of stock',
    )
    return
  }

  const wanted = Math.max(1, Math.min(quantity, purchaseLimit - alreadyInBag))
  const entry: CartItem = {
    name: item.name,
    type: item.type,
    texture: item.texture,
    length: item.length,
    price: item.price,
    image: item.image,
    quantity: wanted,
    stock_quantity: item.stock_quantity,
    active: item.active,
    customOptions,
    cartKey: getCartItemKey({ name: item.name, customOptions }),
  }

  const key = getCartItemKey(entry)
  const existing = cart.find(row => getCartItemKey(row) === key)
  const next = existing
    ? cart.map(row => (getCartItemKey(row) === key ? { ...row, quantity: (row.quantity || 1) + wanted } : row))
    : [...cart, entry]

  setCart(next)
  localStorage.setItem('pieceview_cart', JSON.stringify(next))
  setNotice(`${item.name} added to your bag`)
}

type WishlistInput = {
  wishlist: string[]
  name: string
  setWishlist: (items: string[]) => void
  setNotice: (message: string) => void
}

export function toggleWishlistItem({ wishlist, name, setWishlist, setNotice }: WishlistInput): void {
  const saved = wishlist.includes(name)
  const next = saved ? wishlist.filter(item => item !== name) : [...wishlist, name]
  setWishlist(next)
  localStorage.setItem('pieceview_wishlist', JSON.stringify(next))
  setNotice(saved ? 'Removed from wishlist' : 'Saved to wishlist')
}
