import type { CartItem } from './cart';

export interface OrderItem extends CartItem {}

export interface Order {
  orderNumber: string;
  items: OrderItem[];
  total: number;
  itemCount: number;
  createdAt: string;
  status: 'Processing';
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    payment: string;
  };
}

const ORDERS_KEY = 'africa-conglomerate-orders';
const ORDERS_EVENT = 'orders-updated';

export function getOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOrder(order: Order) {
  const orders = getOrders();
  orders.unshift(order);
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  window.dispatchEvent(new Event(ORDERS_EVENT));
}

export function deleteOrder(orderNumber: string) {
  const orders = getOrders().filter((o) => o.orderNumber !== orderNumber);
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  window.dispatchEvent(new Event(ORDERS_EVENT));
}
