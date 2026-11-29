'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getCart, getCartTotal, removeFromCart, updateCartQuantity, type CartItem } from '@/lib/cart';
import styles from './CartSection.module.css';

interface CartSectionProps {
  onClose?: () => void;
  onCheckout: () => void;
}

export default function CartSection({ onClose, onCheckout }: CartSectionProps) {
  const router = useRouter();
  const handleClose =
    onClose ??
    (() => {
      if (window.history.length > 1) {
        router.back();
      } else {
        router.push('/products');
      }
    });
  const [items, setItems] = useState<CartItem[]>([]);

  const refresh = () => setItems(getCart());

  useEffect(() => {
    refresh();
    window.scrollTo({ top: 0 });
    const onCartUpdated = () => refresh();
    window.addEventListener('cart-updated', onCartUpdated);
    window.addEventListener('storage', onCartUpdated);
    return () => {
      window.removeEventListener('cart-updated', onCartUpdated);
      window.removeEventListener('storage', onCartUpdated);
    };
  }, []);

  const total = getCartTotal();

  return (
    <section className={styles.section} aria-label="Shopping cart">
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.title}>
            Your Cart
            {items.length > 0 && <span className={styles.itemCount}>{items.length}</span>}
          </h2>
          <button className={styles.closeButton} onClick={handleClose} aria-label="Close cart">
            <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className={styles.body}>
          {items.length === 0 ? (
            <div className={styles.empty}>
              <svg width={48} height={48} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <p className={styles.emptyText}>Your cart is empty</p>
              <p className={styles.emptySub}>Add products to get started</p>
              <Link href="/products" className={styles.continueLink} onClick={handleClose}>
                Browse products
              </Link>
            </div>
          ) : (
            <>
              <div className={styles.layout}>
                <div className={styles.items}>
                  {items.map((item) => (
                  <div key={item.id} className={styles.item}>
                    <Link href={`/products/${item.slug}`} className={styles.itemImage} onClick={handleClose}>
                      {item.image ? (
                        <img src={item.image} alt={item.name} width={56} height={56} />
                      ) : (
                        <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <rect x="3" y="3" width="18" height="18" rx="2" />
                          <circle cx="8.5" cy="8.5" r="1.5" />
                          <path d="m21 15-5-5L5 21" />
                        </svg>
                      )}
                    </Link>
                    <div className={styles.itemInfo}>
                      <Link href={`/products/${item.slug}`} className={styles.itemName} onClick={handleClose}>
                        {item.name}
                      </Link>
                      <p className={styles.itemMeta}>
                        ${item.price.toFixed(2)} each
                      </p>
                      <p className={styles.itemTotal}>${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                    <div className={styles.itemActions}>
                      <div className={styles.qtyControl}>
                      <button
                        className={styles.qtyButton}
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        disabled={item.quantity <= 1}
                      >
                        <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                          <path d="M5 12h14" />
                        </svg>
                      </button>
                      <span className={styles.qtyValue}>{item.quantity}</span>
                      <button
                        className={styles.qtyButton}
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </button>
                      </div>
                      <button
                        className={styles.removeButton}
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 6h18" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  ))}
                </div>

                <aside className={styles.summary}>
                  <h3 className={styles.summaryTitle}>Order Summary</h3>
                  <div className={styles.subtotalRow}>
                    <span className={styles.subtotalLabel}>Subtotal</span>
                    <span className={styles.subtotalValue}>${total.toFixed(2)}</span>
                  </div>
                  <button className={styles.checkoutButton} onClick={onCheckout}>
                    Checkout
                  </button>
                  <Link href="/products" className={styles.continueLink} onClick={handleClose}>
                    Continue shopping
                  </Link>
                </aside>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
