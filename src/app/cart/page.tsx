import type { Metadata } from 'next';
import CartPage from './CartPage';

export const metadata: Metadata = {
  title: 'Your Cart - Africa Conglomerate',
};

export default function Cart() {
  return <CartPage />;
}
