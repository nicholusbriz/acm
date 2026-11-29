'use client';

import { useEffect, useState } from 'react';
import CartSection from './CartSection';
import CartSteps from './CartSteps';
import CheckoutForm from './CheckoutForm';
import OrderComplete from './OrderComplete';

type CartView = 'cart' | 'checkout' | 'complete';

export default function CartPage() {
  const [view, setView] = useState<CartView>('cart');
  const [orderNumber, setOrderNumber] = useState('');

  useEffect(() => {
    const sync = () =>
      setView(window.location.hash === '#checkout' ? 'checkout' : 'cart');
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  const showCheckout = () => {
    setView('checkout');
    window.location.hash = 'checkout';
  };

  const backToCart = () => {
    setView('cart');
    if (window.location.hash) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
  };

  const completeOrder = (number: string) => {
    setOrderNumber(number);
    setView('complete');
    if (window.location.hash) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
  };

  return (
    <>
      <CartSteps
        view={view}
        onCart={backToCart}
        onCheckout={showCheckout}
      />
      {view === 'checkout' ? (
        <CheckoutForm onBack={backToCart} onComplete={completeOrder} />
      ) : view === 'complete' ? (
        <OrderComplete orderNumber={orderNumber} />
      ) : (
        <CartSection onCheckout={showCheckout} />
      )}
    </>
  );
}
