import type { Metadata } from 'next';
import OrdersPage from './OrdersPage';

export const metadata: Metadata = {
  title: 'My Orders - Africa Conglomerate',
};

export default function Orders() {
  return <OrdersPage />;
}
