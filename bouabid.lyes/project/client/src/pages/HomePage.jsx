import React from 'react';
import {Carousel} from '../components/Carousel';
import {
  Flame,
  Sparkles,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';

export function HomePage({goods, onOpenModal}) {
  const hits = goods.filter((item) => item.isHit);
  const news = goods.filter((item) => item.isNew);

  return (
    <div className="container">
      {/* Hero Banner */}
      <div className="hero-banner">
        <div className="hero-content">
          <span className="hero-sale-tag">-10% SUPER SALE</span>
          <h1 className="hero-title">
            Умный робот-друг Red solution Reddy Air
          </h1>
          <p className="hero-subtitle">
            Персональный умный компаньон с голосовым управлением, камерой HD и
            функциями видеонаблюдения за домом.
          </p>
          <div className="hero-prices">
            <span className="hero-price-current">27 990 ₽</span>
            <span className="hero-price-old">31 100 ₽</span>
          </div>
          <button
            className="btn-primary"
            onClick={() => {
              const robot = goods.find(
                (g) =>
                  g.name.includes('Reddy') || g.name.includes('робот-друг'),
              );
              if (robot) {
                onOpenModal(robot);
              }
            }}
          >
            Подробнее о товаре
          </button>
        </div>

        <div className="hero-image-wrap">
          <img
            src="/images/goods/robot_reddy.png"
            alt="Red solution Reddy Air"
          />
        </div>
      </div>

      {/* Carousel: Хиты продаж */}
      <Carousel
        title="Хиты продаж"
        subtitle="Тысячи покупателей уже одобрили эти товары. Самые популярные, проверенные и надежные гаджеты!"
        icon={<Flame size={24} color="#FF3366" />}
        products={hits}
        onOpenModal={onOpenModal}
      />

      {/* Carousel: Новинки */}
      <Carousel
        title="Новинки"
        subtitle="Их только произвели — они уже у нас! Все самое новое и свежее на рынке электроники"
        icon={<Sparkles size={24} color="#00C853" />}
        products={news}
        onOpenModal={onOpenModal}
      />

      {/* Advantages Section */}
      <section className="advantages-section">
        <h2 className="section-heading">Преимущества</h2>
        <div className="advantages-grid">
          <div className="advantage-card">
            <div className="advantage-icon-wrap">
              <Clock size={32} />
            </div>
            <h3>Утром заказали, вечером получили</h3>
          </div>

          <div className="advantage-card">
            <div className="advantage-icon-wrap">
              <ShieldCheck size={32} />
            </div>
            <h3>С товаром что-то не так? Вернем деньги</h3>
          </div>

          <div className="advantage-card">
            <div className="advantage-icon-wrap">
              <CheckCircle2 size={32} />
            </div>
            <h3>Только оригинальные товары</h3>
          </div>
        </div>
      </section>

      {/* 24/7 Contacts Section */}
      <section className="contact-section">
        <h2 className="section-heading">Работаем 24/7</h2>
        <div className="contact-grid">
          <div className="contact-item">
            <div className="contact-icon">
              <Phone size={22} />
            </div>
            <div className="contact-text">
              <strong>8 (800) 678-34-24</strong>
              <span>Бесплатный звонок по России</span>
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-icon">
              <Mail size={22} />
            </div>
            <div className="contact-text">
              <strong>gadget@hub.ru</strong>
              <span>Служба заботы о клиентах</span>
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-icon">
              <MapPin size={22} />
            </div>
            <div className="contact-text">
              <strong>Санкт-Петербург</strong>
              <span>ул. Барочная, д.7, корпус 2</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
