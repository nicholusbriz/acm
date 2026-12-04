'use client';

import Link from 'next/link';
import styles from './CheckoutForm.module.css';

interface OrderCompleteProps {
  orderNumber: string;
}

export default function OrderComplete({ orderNumber }: OrderCompleteProps) {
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
