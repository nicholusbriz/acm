'use client';

import styles from './CartSteps.module.css';

type CartView = 'cart' | 'checkout' | 'complete';

interface CartStepsProps {
  view: CartView;
  onCart: () => void;
  onCheckout: () => void;
}

export default function CartSteps({ view, onCart, onCheckout }: CartStepsProps) {
  const isCart = view === 'cart';
  const isCheckout = view === 'checkout';
  const isComplete = view === 'complete';

  return (
    <div className={styles.steps}>
      <div className={styles.stepper}>
        <button
          type="button"
          className={`${styles.step} ${isCart ? styles.stepActive : ''}`}
          onClick={onCart}
          disabled={isCart}
        >
          <span className={styles.stepIcon}>
            <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </span>
          <span className={styles.stepLabel}>Cart</span>
        </button>

        <span className={`${styles.connector} ${isCheckout || isComplete ? styles.connectorDone : ''}`} />

        <button
          type="button"
          className={`${styles.step} ${isCheckout ? styles.stepActive : ''}`}
          onClick={onCheckout}
          disabled={isCheckout || isComplete}
        >
          <span className={styles.stepIcon}>
            <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <path d="M2 10h20" />
            </svg>
          </span>
          <span className={styles.stepLabel}>Checkout</span>
        </button>

        <span className={`${styles.connector} ${isComplete ? styles.connectorDone : ''}`} />

        <button
          type="button"
          className={`${styles.step} ${isComplete ? styles.stepActive : ''}`}
          disabled
        >
          <span className={styles.stepIcon}>
            <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <path d="m9 11 3 3L22 4" />
            </svg>
          </span>
          <span className={styles.stepLabel}>Complete</span>
        </button>
      </div>
    </div>
  );
}
