import {useCart} from '../context/CartContext';

export function priceLabel(price) {
  return `${new Intl.NumberFormat('ru-RU').format(price)} ₽`;
}

export default function ProductCard({product, onOpen}) {
  const {items, changeQuantity} = useCart();
  const cartItem = items.find((item) => item.id === product.id);
  const quantity = cartItem?.quantity || 0;

  return (
    <article className="product-card">
      <button
        className="product-open"
        type="button"
        onClick={() => onOpen(product)}
        aria-label={`Подробнее о ${product.name}`}
      >
        <div className="product-image">
          <img src={product.image} alt={product.name} />
          <div className="product-labels">
            {product.isNew && <span className="label new">Новинка</span>}
            {product.isHit && <span className="label hit">Хит</span>}
          </div>
        </div>
        <h3 className="product-title">{product.name}</h3>
      </button>
      <div className="rating" aria-label={`Рейтинг ${product.rating}`}>
        <img src="/assets/design/star.svg" alt="" />
        <span>{product.rating.toLocaleString('ru-RU')}</span>
      </div>
      <div className="product-bottom">
        <strong>{priceLabel(product.price)}</strong>
        <div className="buy">
          <button
            className={`primary-button add-button${quantity > 0 ? ' in-cart' : ''}`}
            type="button"
            onClick={() => changeQuantity(product, quantity + 1)}
            aria-label={`Добавить ${product.name} в корзину`}
          >
            {quantity > 0 ? `В корзине ${quantity} шт.` : 'В корзину'}
          </button>
          {quantity > 0 && (
            <div className="quantity-control">
              <button
                type="button"
                onClick={() => changeQuantity(product, quantity - 1)}
                aria-label="Уменьшить количество"
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => changeQuantity(product, quantity + 1)}
                aria-label="Увеличить количество"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
