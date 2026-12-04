'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getOrders, deleteOrder, type Order } from '@/lib/orders';
import styles from './OrdersPage.module.css';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => setOrders(getOrders());
    refresh();
    window.scrollTo({ top: 0 });
    window.addEventListener('orders-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('orders-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return (
    <section className={styles.section} aria-label="My orders">
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>
            My Orders
            {orders.length > 0 && <span className={styles.itemCount}>{orders.length}</span>}
          </h1>
        </div>

        {orders.length === 0 ? (
          <div className={styles.empty}>
            <svg width={48} height={48} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
              <rect x="8" y="2" width="8" height="4" rx="1" />
              <path d="M9 14h6" />
              <path d="M9 18h4" />
            </svg>
            <p className={styles.emptyText}>No orders yet</p>
            <p className={styles.emptySub}>Orders you place will appear here</p>
            <Link href="/products" className={styles.continueLink}>
              Browse products
            </Link>
          </div>
        ) : (
          <div className={styles.orders}>
            {orders.map((order) => {
              const isOpen = expanded === order.orderNumber;
              return (
                <div key={order.orderNumber} className={styles.orderCard}>
                  <button
                    type="button"
                    className={styles.orderHeader}
                    onClick={() => setExpanded(isOpen ? null : order.orderNumber)}
                    aria-expanded={isOpen}
                  >
                    <div className={styles.orderHeaderLeft}>
                      <span className={styles.orderNumber}>{order.orderNumber}</span>
                      <span className={styles.orderDate}>
                        {new Date(order.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className={styles.orderHeaderRight}>
                      <span className={styles.statusBadge}>{order.status}</span>
                      <span className={styles.orderTotal}>${order.total.toFixed(2)}</span>
                      <svg
                        width={16}
                        height={16}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </div>
                  </button>

                  {isOpen && (
                    <div className={styles.orderBody}>
                      <div className={styles.orderItems}>
                        {order.items.map((item) => (
                          <div key={item.id} className={styles.item}>
                            <div className={styles.itemImage}>
                              {item.image ? (
                                <img src={item.image} alt={item.name} width={48} height={48} />
                              ) : (
                                <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                  <rect x="3" y="3" width="18" height="18" rx="2" />
                                  <circle cx="8.5" cy="8.5" r="1.5" />
                                  <path d="m21 15-5-5L5 21" />
                                </svg>
                              )}
                            </div>
                            <div className={styles.itemInfo}>
                              <span className={styles.itemName}>{item.name}</span>
                              <span className={styles.itemMeta}>
                                ${item.price.toFixed(2)} &times; {item.quantity}
                              </span>
                            </div>
                            <span className={styles.itemTotal}>
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className={styles.orderMeta}>
                        <div className={styles.metaBlock}>
                          <h4 className={styles.metaTitle}>Shipping to</h4>
                          <p className={styles.metaText}>
                            {order.customer.name}
                            <br />
                            {order.customer.address}
                            <br />
                            {order.customer.city}, {order.customer.country}
                            <br />
                            {order.customer.phone}
                          </p>
                        </div>
                        <div className={styles.metaBlock}>
                          <h4 className={styles.metaTitle}>Payment</h4>
                          <p className={styles.metaText}>
                            {order.customer.payment === 'cod' ? 'Cash on delivery' : 'Card payment'}
                            <br />
                            {order.customer.email}
                          </p>
                        </div>
                        <div className={styles.metaBlock}>
                          <h4 className={styles.metaTitle}>Total</h4>
                          <p className={styles.metaText}>
                            {order.itemCount} item{order.itemCount === 1 ? '' : 's'}
                            <br />
                            <strong>${order.total.toFixed(2)}</strong>
                          </p>
                        </div>
                      </div>

                      <div className={styles.orderFooter}>
                        <button
                          type="button"
                          className={styles.deleteButton}
                          onClick={() => setPendingDelete(order.orderNumber)}
                        >
                          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18" />
                            <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                            <path d="M10 11v6M14 11v6" />
                          </svg>
                          Delete order
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {pendingDelete && (
        <div className={styles.dialogOverlay} role="presentation" onClick={() => setPendingDelete(null)}>
          <div
            className={styles.dialog}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-order-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="delete-order-title" className={styles.dialogTitle}>
              Delete order {pendingDelete}?
            </h2>
            <p className={styles.dialogText}>
              This will permanently remove the order from your order history. This action cannot be undone.
            </p>
            <div className={styles.dialogActions}>
              <button
                type="button"
                className={styles.dialogCancel}
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.dialogDelete}
                onClick={() => {
                  deleteOrder(pendingDelete);
                  setPendingDelete(null);
                  setExpanded(null);
                }}
              >
                Delete order
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
