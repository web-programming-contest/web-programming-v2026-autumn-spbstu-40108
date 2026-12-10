import React from 'react';
import {useCart} from '../context/CartContext';
import {Star, ShoppingCart, Plus, Minus} from 'lucide-react';

export function ProductCard({product, onOpenModal}) {
  const {addToCart, updateQuantity, getItemQuantity} = useCart();
  const quantity = getItemQuantity(product.id);

  const handleCardClick = (e) => {
    // If click was on button/qty controls, don't trigger modal
    if (e.target.closest('button') || e.target.closest('.qty-control')) {
      return;
    }
    onOpenModal(product);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product, 1);
  };

  const handleIncrement = (e) => {
    e.stopPropagation();
    updateQuantity(product.id, 1);
  };

  const handleDecrement = (e) => {
    e.stopPropagation();
    updateQuantity(product.id, -1);
  };

  return (
    <div className="product-card" onClick={handleCardClick}>
      {/* Badges: Хит / Новинка */}
      <div className="product-badges">
        {product.isNew && <span className="badge badge-new">Новинка</span>}
        {product.isHit && <span className="badge badge-hit">Хит</span>}
      </div>

      {/* Image */}
      <div className="product-img-wrap">
        <img
          src={`/images/goods/${product.image}`}
          alt={product.name}
          loading="lazy"
        />
      </div>

      {/* Price */}
      <div className="product-price">
        {product.price.toLocaleString('ru-RU')} ₽
      </div>

      {/* Title */}
      <div className="product-title" title={product.name}>
        {product.name}
      </div>

      {/* Rating */}
      <div className="product-rating">
        <Star size={15} className="rating-star" />
        <span>{product.rating}</span>
      </div>

      {/* Footer / Cart Action */}
      <div className="product-card-footer">
        {quantity > 0 ? (
          <div className="qty-control" onClick={(e) => e.stopPropagation()}>
            <button
              className="qty-btn"
              onClick={handleDecrement}
              title="Уменьшить"
            >
              <Minus size={14} />
            </button>
            <span className="qty-val">{quantity}</span>
            <button
              className="qty-btn"
              onClick={handleIncrement}
              title="Увеличить"
            >
              <Plus size={14} />
            </button>
          </div>
        ) : (
          <button className="btn-primary" onClick={handleAddToCart}>
            <ShoppingCart size={16} />
            <span>В корзину</span>
          </button>
        )}
      </div>
    </div>
  );
}
