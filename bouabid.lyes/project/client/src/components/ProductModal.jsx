import React, {useEffect} from 'react';
import {useCart} from '../context/CartContext';
import {X, Star, ShoppingCart, Plus, Minus} from 'lucide-react';

export function ProductModal({product, onClose}) {
  const {addToCart, updateQuantity, getItemQuantity} = useCart();
  const quantity = product ? getItemQuantity(product.id) : 0;

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!product) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button
          className="modal-close-btn"
          onClick={onClose}
          title="Закрыть (Esc)"
        >
          <X size={20} />
        </button>

        <div className="modal-body">
          {/* Left: Image */}
          <div className="modal-img-wrap">
            <img src={`/images/goods/${product.image}`} alt={product.name} />
          </div>

          {/* Right: Info */}
          <div className="modal-info">
            {(product.isNew || product.isHit) && (
              <div className="modal-badges">
                {product.isNew && (
                  <span className="badge badge-new">Новинка</span>
                )}
                {product.isHit && <span className="badge badge-hit">Хит</span>}
              </div>
            )}

            <h2>{product.name}</h2>

            <div className="modal-rating">
              <Star size={16} className="rating-star" />
              <span>{product.rating}</span>
            </div>

            <p className="modal-desc">{product.description}</p>

            {/* Characteristics */}
            {product.specs && Object.keys(product.specs).length > 0 && (
              <div>
                <div className="modal-specs-title">Характеристики</div>
                <div className="modal-specs-list">
                  {Object.entries(product.specs).map(([key, val]) => (
                    <div key={key} className="modal-spec-row">
                      <span className="spec-name">{key}</span>
                      <span className="spec-value">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Price & Cart Actions */}
            <div className="modal-price-action">
              <div className="modal-price">
                {product.price.toLocaleString('ru-RU')} ₽
              </div>

              {quantity > 0 ? (
                <div
                  style={{display: 'flex', alignItems: 'center', gap: '12px'}}
                >
                  <div className="qty-control">
                    <button
                      className="qty-btn"
                      onClick={() => updateQuantity(product.id, -1)}
                      title="Уменьшить"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="qty-val">{quantity}</span>
                    <button
                      className="qty-btn"
                      onClick={() => updateQuantity(product.id, 1)}
                      title="Увеличить"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <button
                    className="btn-pink"
                    onClick={() => updateQuantity(product.id, 1)}
                  >
                    В корзине {quantity} шт.
                  </button>
                </div>
              ) : (
                <button
                  className="btn-primary"
                  onClick={() => addToCart(product, 1)}
                >
                  <ShoppingCart size={18} />
                  <span>В корзину</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
