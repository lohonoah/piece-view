export type AccountSearchResult = {
  id: string
  kind: string
  title: string
  detail: string
  route: string
}

type SearchOrder = {
  id?: string
  status?: string
  payment?: string
  total?: number
  createdAt?: string
  items?: Array<{ name?: string; type?: string }>
}

type SearchAddress = {
  id?: string | number
  label?: string
  address?: string
  phone?: string
}

type SearchItem = {
  name?: string
  type?: string
  category?: string
  texture?: string
  length?: string
  route?: string
}

type SearchNotification = {
  id?: string
  title?: string
  message?: string
  time?: string
  route?: string
}

type AccountSearchInput = {
  query: string
  orders: readonly SearchOrder[]
  addresses: readonly SearchAddress[]
  cart: readonly SearchItem[]
  wishlist: readonly string[]
  products: readonly SearchItem[]
  notifications: readonly SearchNotification[]
  user: { name?: string; email?: string } | null
}

export function searchAccountActivity({
  query,
  orders,
  addresses,
  cart,
  wishlist,
  products,
  notifications,
  user,
}: AccountSearchInput): AccountSearchResult[] {
  const term = query.trim().toLocaleLowerCase()
  if (!term) return []

  const matches = (...values: Array<string | number | undefined>) =>
    values.filter(value => value !== undefined).join(' ').toLocaleLowerCase().includes(term)

  const results: AccountSearchResult[] = []

  orders.forEach(order => {
    const itemNames = (order.items || []).map(item => `${item.name || ''} ${item.type || ''}`).join(' ')
    if (!matches(order.id, order.status, order.payment, order.total, order.createdAt, itemNames)) return

    results.push({
      id: `order:${order.id || results.length}`,
      kind: 'Order',
      title: order.id || 'Order',
      detail: [order.status, order.payment, `${order.items?.length || 0} items`].filter(Boolean).join(' · '),
      route: '#/dashboard/orders',
    })
  })

  addresses.forEach((address, index) => {
    if (!matches(address.label, address.address, address.phone)) return
    results.push({
      id: `address:${address.id ?? index}`,
      kind: 'Saved address',
      title: address.label || 'Delivery address',
      detail: [address.address, address.phone].filter(Boolean).join(' · '),
      route: '#/dashboard/addresses',
    })
  })

  cart.forEach((item, index) => {
    if (!matches(item.name, item.type)) return
    results.push({
      id: `cart:${item.name || index}`,
      kind: 'Shopping bag',
      title: item.name || 'Cart item',
      detail: item.type || 'In your shopping bag',
      route: '#/cart',
    })
  })

  products.forEach((product, index) => {
    if (!product.name || !wishlist.includes(product.name) ||
      !matches(product.name, product.category, product.type, product.texture, product.length)) return
    results.push({
      id: `wishlist:${product.name || index}`,
      kind: 'Wishlist',
      title: product.name,
      detail: [product.category, product.type, product.texture, product.length].filter(Boolean).join(' · '),
      route: `#/shop/product/${encodeURIComponent(product.name)}`,
    })
  })

  notifications.forEach((notification, index) => {
    if (!matches(notification.title, notification.message, notification.time)) return
    results.push({
      id: `notification:${notification.id || index}`,
      kind: 'Notification',
      title: notification.title || 'Account update',
      detail: [notification.message, notification.time].filter(Boolean).join(' · '),
      route: notification.route || '#/dashboard/overview',
    })
  })

  if (user && matches(user.name, user.email)) {
    results.push({
      id: 'profile',
      kind: 'Profile',
      title: user.name || 'My account',
      detail: user.email || '',
      route: '#/dashboard/account',
    })
  }

  return results
}
