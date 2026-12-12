import {useEffect, useState} from 'react';
import {api} from '../api';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';

function Carousel({title, description, icon, products}) {
  const [start, setStart] = useState(0);
  const [selected, setSelected] = useState(null);
  const visible = products.length
    ? Array.from(
        {length: Math.min(3, products.length)},
        (_, index) => products[(start + index) % products.length],
      )
    : [];

  return (
    <section className="carousel">
      <div className="carousel-intro">
        <img src={icon} alt="" />
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <button
        className="arrow prev"
        type="button"
        aria-label={`Предыдущие: ${title}`}
        disabled={!products.length}
        onClick={() =>
          setStart((start - 1 + products.length) % products.length)
        }
      >
        ‹
      </button>
      <div className="carousel-list">
        {visible.map((product, index) => (
          <ProductCard
            product={product}
            onOpen={setSelected}
            key={`${product.id}-${index}`}
          />
        ))}
      </div>
      <button
        className="arrow next"
        type="button"
        aria-label={`Следующие: ${title}`}
        disabled={!products.length}
        onClick={() => setStart((start + 1) % products.length)}
      >
        ›
      </button>
      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

export default function HomePage() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api
      .goods('')
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);

  const hits = products.filter((product) => product.isHit);
  const news = products.filter((product) => product.isNew);

  return (
    <>
      <img
        className="banner"
        src="/assets/design/banner.jpg"
        alt="Скидка 10% на умного робота Red solution Reddy Air"
      />
      <Carousel
        title="Хиты продаж"
        description="Тысячи покупателей уже одобрили эти товары. Самые популярные, проверенные и надежные гаджеты!"
        icon="/assets/design/fire.svg"
        products={hits.length ? hits : products}
      />
      <Carousel
        title="Новинки"
        description="Их только произвели — они уже у нас! Все самое новое и свежее на рынке электроники."
        icon="/assets/design/sparkle.svg"
        products={news.length ? news : products}
      />
      <h2 className="home-section-title">Преимущества</h2>
      <section className="advantages" aria-label="Преимущества">
        <article className="advantage">
          <img src="/assets/design/rocket.svg" alt="" />
          <h3>Утром заказали, вечером&nbsp;получили</h3>
        </article>
        <article className="advantage">
          <img src="/assets/design/money.svg" alt="" />
          <h3>С товаром что-то не так? Вернем деньги</h3>
        </article>
        <article className="advantage">
          <img src="/assets/design/certificate.svg" alt="" />
          <h3>Только оригинальные товары</h3>
        </article>
      </section>
      <h2 className="home-section-title">Работаем 24/7</h2>
      <section className="contacts" aria-label="Контакты">
        <p className="contact">
          <img src="/assets/design/phone.svg" alt="" />8 (800) 678-34-24
        </p>
        <p className="contact">
          <img src="/assets/design/mail.svg" alt="" />
          gadget@hub.ru
        </p>
        <p className="contact">
          <img src="/assets/design/pin.svg" alt="" />
          Санкт-Петербург, ул. Барочная, д.7, корпус 2
        </p>
      </section>
    </>
  );
}
