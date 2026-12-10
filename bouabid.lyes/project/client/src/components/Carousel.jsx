import React, {useState} from 'react';
import {ProductCard} from './ProductCard';
import {ChevronLeft, ChevronRight} from 'lucide-react';

export function Carousel({title, subtitle, icon, products, onOpenModal}) {
  const [startIndex, setStartIndex] = useState(0);

  if (!products || products.length === 0) {
    return null;
  }

  const visibleCount = 3;
  const total = products.length;

  const handleNext = () => {
    // Looped carousel
    setStartIndex((prev) => (prev + 1) % total);
  };

  const handlePrev = () => {
    // Looped carousel
    setStartIndex((prev) => (prev - 1 + total) % total);
  };

  // Get current 3 items wrapped around
  const visibleProducts = [];
  for (let i = 0; i < visibleCount; i++) {
    const idx = (startIndex + i) % total;
    visibleProducts.push(products[idx]);
  }

  return (
    <section className="carousel-section">
      <div className="carousel-header">
        <div className="carousel-title-group">
          <h2>
            {icon}
            <span>{title}</span>
          </h2>
          {subtitle && <p>{subtitle}</p>}
        </div>

        <div className="carousel-arrows">
          <button
            className="carousel-arrow-btn"
            onClick={handlePrev}
            title="Назад"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            className="carousel-arrow-btn"
            onClick={handleNext}
            title="Вперед"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="carousel-track">
        {visibleProducts.map((product, i) => (
          <ProductCard
            key={`${product.id}-${startIndex}-${i}`}
            product={product}
            onOpenModal={onOpenModal}
          />
        ))}
      </div>
    </section>
  );
}
