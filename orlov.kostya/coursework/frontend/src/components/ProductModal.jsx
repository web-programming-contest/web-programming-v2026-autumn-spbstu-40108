import {useEffect} from 'react';
import {useCart} from '../context/CartContext';
import {priceLabel} from './ProductCard';

export default function ProductModal({product, onClose}) {
  const {items, changeQuantity} = useCart();
  const quantity = items.find((item) => item.id === product?.id)?.quantity || 0;

  useEffect(() => {
    if (!product) {
      return undefined;
    }
    function onKey(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className="product-modal"
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
      >
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
        >
          ×
        </button>
        <div className="modal-image">
          <img src={product.image} alt={product.name} />
        </div>
        <div className="modal-info">
          <div className="product-labels static">
            {product.isNew && <span className="label new">Новинка</span>}
            {product.isHit && <span className="label hit">Хит</span>}
          </div>
          <h2>{product.name}</h2>
          <p>{product.description}</p>
          <ul>
            {product.specifications.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="modal-buy">
            <strong>{priceLabel(product.price)}</strong>
            {quantity > 0 ? (
              <div className="quantity-control large">
                <button
                  type="button"
                  onClick={() => changeQuantity(product, quantity - 1)}
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => changeQuantity(product, quantity + 1)}
                >
                  +
                </button>
              </div>
            ) : (
              <button
                className="primary-button"
                type="button"
                onClick={() => changeQuantity(product, 1)}
              >
                В корзину
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
