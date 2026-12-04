'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { addToCart } from '@/lib/cart';
import type { Product } from './ProductCard';
import styles from './PromoBanner.module.css';

const MAX_ITEMS = 8;

// Neutral stand-in for products without a photo.
const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#FAF0E7"/><g fill="none" stroke="#D8C7A5" stroke-width="6"><rect x="55" y="55" width="90" height="90" rx="10"/><circle cx="80" cy="80" r="8"/><path d="m135 135-25-25"/></g></svg>'
  );

interface HeroOrbitProps {
  selectedCategory: string | null;
}

export default function HeroOrbit({ selectedCategory }: HeroOrbitProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        const candidates = (Array.isArray(data) ? data : []).filter(
          (p: Product) => p.images?.[0]
        );

        const valid = await Promise.all(
          candidates.map(
            (p: Product) =>
              new Promise<Product | null>((resolve) => {
                const img = new window.Image();
                img.onload = () => resolve(p);
                img.onerror = () => resolve(null);
                img.src = p.images[0];
              })
          )
        );

        setProducts(valid.filter((p): p is Product => p !== null).slice(0, MAX_ITEMS));
      } catch {
        // hero still renders without products
      }
    }
    fetchProducts();
  }, []);

  const filtered =
    selectedCategory === null
      ? products
      : products.filter((p) => p.category?.slug === selectedCategory);
  const items = filtered.length ? filtered : products;
  const current = items[index % Math.max(items.length, 1)];
  const image = current?.images?.[0] || PLACEHOLDER;
  const count = items.length;

  useEffect(() => {
    setIndex(0);
  }, [selectedCategory]);

  useEffect(() => {
    if (count <= 1) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(timer);
  }, [count]);

  function go(direction: number) {
    setIndex((i) => (i + direction + count) % count);
  }

  return (
    <section className={styles.banner}>
      <div className={styles.right}>
        <AnimatePresence mode="wait">
          <motion.img
            key={current?.id ?? 'placeholder'}
            src={image}
            alt={current?.name ?? 'Featured product'}
            className={styles.productImage}
            initial={{ opacity: 0, scale: 1.08, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
          />
        </AnimatePresence>
        {/* orbit ring from the carousel concept */}
        <div className={styles.orbitRing} aria-hidden="true" />

        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous product"
              className={`${styles.navArrow} ${styles.navLeft}`}
              onClick={() => go(-1)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Next product"
              className={`${styles.navArrow} ${styles.navRight}`}
              onClick={() => go(1)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </>
        )}
      </div>

      <div className={styles.left}>
        <motion.div
          className={styles.content}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <p className={styles.tag}>
            <span className={styles.tagText}>
              {current?.category?.name ?? 'Featured'}
            </span>
            <span className={styles.stockBadge}>New Arrival</span>
          </p>
          <h1 className={styles.headline}>
            Shop Africa&apos;s <span className={styles.accentWord}>Best.</span>
          </h1>
          <AnimatePresence mode="wait">
            {current && (
              <motion.p
                key={current.id + '-price'}
                className={styles.priceLine}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                ${current.price.toFixed(2)}
                {current.compare_at_price ? (
                  <span className={styles.wasPrice}>
                    ${current.compare_at_price.toFixed(2)}
                  </span>
                ) : null}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        <AnimatePresence mode="wait">
          {current && (
            <motion.div
              key={current.id}
              className={styles.productPanel}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              {current.category?.name && (
                <p className={styles.productCategory}>{current.category.name}</p>
              )}
              <p className={styles.productName}>{current.name}</p>
              {current.description && (
                <p className={styles.productDesc}>{current.description}</p>
              )}
              <div className={styles.panelActions}>
                <Link href={`/products/${current.slug ?? ''}`} className={styles.dealLink}>
                  View product →
                </Link>
                <button
                  type="button"
                  className={styles.addButton}
                  onClick={() =>
                    addToCart(
                      {
                        id: current.id,
                        name: current.name,
                        slug: current.slug,
                        price: current.price,
                        images: current.images ?? [],
                      },
                      1
                    )
                  }
                >
                  Add to cart
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </section>
  );
}
