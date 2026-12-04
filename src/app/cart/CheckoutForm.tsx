'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { clearCart, getCart, getCartTotal, type CartItem } from '@/lib/cart';
import { saveOrder } from '@/lib/orders';
import styles from './CheckoutForm.module.css';

export default function CheckoutForm({
  onBack,
  onComplete,
}: {
  onBack?: () => void;
  onComplete?: (orderNumber: string) => void;
}) {
  const router = useRouter();
  const handleBack = onBack ?? (() => router.push('/cart'));
  const [items, setItems] = useState<CartItem[]>([]);
  const [placed, setPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  useEffect(() => {
    setItems(getCart());
    const onCartUpdated = () => setItems(getCart());
    window.addEventListener('cart-updated', onCartUpdated);
    window.addEventListener('storage', onCartUpdated);
    return () => {
      window.removeEventListener('cart-updated', onCartUpdated);
      window.removeEventListener('storage', onCartUpdated);
    };
  }, []);

  const total = getCartTotal();
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const orderItems = getCart();
    const number = `AC-${Date.now().toString(36).toUpperCase()}`;

    saveOrder({
      orderNumber: number,
      items: orderItems,
      total,
      itemCount,
      createdAt: new Date().toISOString(),
      status: 'Processing',
      customer: {
        name: String(data.get('name') ?? ''),
        email: String(data.get('email') ?? ''),
        phone: String(data.get('phone') ?? ''),
        address: String(data.get('address') ?? ''),
        city: String(data.get('city') ?? ''),
        country: String(data.get('country') ?? ''),
        payment: String(data.get('payment') ?? 'card'),
      },
    });

    clearCart();
    if (onComplete) {
      onComplete(number);
      return;
    }
    setOrderNumber(number);
    setPlaced(true);
    window.scrollTo({ top: 0 });
  };

  if (placed) {
    return (
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.success}>
            <div className={styles.successIcon}>
              <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <path d="m9 11 3 3L22 4" />
              </svg>
            </div>
            <h2 className={styles.successTitle}>Order placed!</h2>
            <p className={styles.successText}>
              Thank you for your order. Your order number is{' '}
              <strong>{orderNumber}</strong>.
            </p>
            <div className={styles.successActions}>
              <Link href="/orders" className={styles.continueButton}>
                View my orders
              </Link>
              <Link href="/products" className={styles.backLink}>
                Continue shopping
              </Link>
              <Link href="/" className={styles.backLink}>
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.empty}>
            <h2 className={styles.emptyTitle}>Nothing to check out</h2>
            <p className={styles.emptyText}>Your cart is empty.</p>
            <button type="button" className={styles.continueButton} onClick={handleBack}>
              Back to cart
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h1 className={styles.pageTitle}>Checkout</h1>

        <div className={styles.layout}>
          <form id="checkout-form" className={styles.form} onSubmit={handleSubmit}>
            <fieldset className={styles.fieldset}>
              <legend className={styles.legend}>Contact Information</legend>
              <div className={styles.field}>
                <label htmlFor="checkout-name" className={styles.label}>Full name</label>
                <input id="checkout-name" name="name" type="text" required className={styles.input} placeholder="Turyamureba Nicholus" />
              </div>
              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label htmlFor="checkout-email" className={styles.label}>Email</label>
                  <input id="checkout-email" name="email" type="email" required className={styles.input} placeholder="turyamurebanicholus@gmail.com" />
                </div>
                <div className={styles.field}>
                  <label htmlFor="checkout-phone" className={styles.label}>Phone</label>
                  <input id="checkout-phone" name="phone" type="tel" required className={styles.input} placeholder="+256761996296" />
                </div>
              </div>
            </fieldset>

            <fieldset className={styles.fieldset}>
              <legend className={styles.legend}>Shipping Address</legend>
              <div className={styles.field}>
                <label htmlFor="checkout-address" className={styles.label}>Street address</label>
                <input id="checkout-address" name="address" type="text" required className={styles.input} placeholder="Kampala, Uganda" />
              </div>
              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label htmlFor="checkout-city" className={styles.label}>City</label>
                  <input id="checkout-city" name="city" type="text" required className={styles.input} placeholder="Kampala" />
                </div>
                <div className={styles.field}>
                  <label htmlFor="checkout-country" className={styles.label}>Country</label>
                  <input id="checkout-country" name="country" type="text" required className={styles.input} placeholder="Uganda" />
                </div>
              </div>
            </fieldset>

            <fieldset className={styles.fieldset}>
              <legend className={styles.legend}>Payment Method</legend>
              <div className={styles.paymentOptions}>
                <label className={styles.paymentOption}>
                  <input type="radio" name="payment" value="card" defaultChecked />
                  <span>Card payment</span>
                </label>
                <label className={styles.paymentOption}>
                  <input type="radio" name="payment" value="cod" />
                  <span>Cash on delivery</span>
                </label>
              </div>
            </fieldset>

          </form>

          <aside className={styles.summary}>
            <h2 className={styles.summaryTitle}>Order Summary</h2>
            <div className={styles.summaryItems}>
              {items.map((item) => (
                <div key={item.id} className={styles.summaryItem}>
                  <span className={styles.summaryItemName}>
                    {item.name} <span className={styles.summaryItemQty}>&times;{item.quantity}</span>
                  </span>
                  <span className={styles.summaryItemPrice}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div className={styles.subtotalRow}>
              <span className={styles.subtotalLabel}>Items ({itemCount})</span>
              <span className={styles.subtotalValue}>${total.toFixed(2)}</span>
            </div>
            <div className={styles.subtotalRow}>
              <span className={styles.subtotalLabel}>Shipping</span>
              <span className={styles.subtotalValue}>Calculated at delivery</span>
            </div>
            <div className={`${styles.subtotalRow} ${styles.totalRow}`}>
              <span className={styles.totalLabel}>Total</span>
              <span className={styles.totalValue}>${total.toFixed(2)}</span>
            </div>
            <div className={styles.formActions}>
              <button type="submit" form="checkout-form" className={styles.placeOrderButton}>
                Place order &middot; ${total.toFixed(2)}
              </button>
              <button type="button" className={styles.backToCart} onClick={handleBack}>
                ← Back to cart
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
