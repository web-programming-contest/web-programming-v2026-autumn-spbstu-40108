import {Link, NavLink, Outlet, useLocation} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {useCart} from '../context/CartContext';

export default function AppLayout() {
  const {user, logout} = useAuth();
  const {count} = useCart();
  const location = useLocation();

  return (
    <div className="app-shell">
      <header className="header">
        <div className="header-inner">
          <Link className="logo" to="/" aria-label="Gadget Hub — на главную">
            <img src="/assets/design/logo.svg" alt="Gadget Hub" />
          </Link>
          <nav className="main-nav" aria-label="Основная навигация">
            <NavLink
              className={({isActive}) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
              to="/catalog"
            >
              <img src="/assets/design/catalog.svg" alt="" /> Каталог
            </NavLink>
            {user && (
              <Link className="nav-link" to="/cart">
                <img src="/assets/design/cart.svg" alt="" /> Корзина
                {count > 0 && <span className="cart-count">{count}</span>}
              </Link>
            )}
          </nav>
          <div className="header-actions">
            {user ? (
              <button className="nav-link" type="button" onClick={logout}>
                <img src="/assets/design/profile.svg" alt="" /> Выйти
              </button>
            ) : (
              <Link className="nav-link" to="/login">
                <img src="/assets/design/profile.svg" alt="" />
                Войти
              </Link>
            )}
          </div>
        </div>
      </header>
      <main
        className={[
          'main',
          location.pathname === '/' && 'home-main',
          location.pathname === '/login' && 'login-main',
          location.pathname === '/cart' && 'cart-main',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <p className="footer-title">Gadget Hub</p>
            <p>Магазин надежных гаджетов</p>
            <p className="copyright">
              © 2024 ООО “Гаджет Хаб”. Все права защищены
            </p>
          </div>
          <a className="footer-phone" href="tel:88006783424">
            <img src="/assets/design/mobile.svg" alt="" />8 (800) 678-34-24
          </a>
          <div className="social-links">
            <a href="https://vk.com" target="_blank" rel="noreferrer">
              <img src="/assets/design/vk.png" alt="ВКонтакте" />
            </a>
            <a href="https://t.me" target="_blank" rel="noreferrer">
              <img src="/assets/design/telegram.png" alt="Telegram" />
            </a>
            <a href="https://www.whatsapp.com" target="_blank" rel="noreferrer">
              <img src="/assets/design/whatsapp.png" alt="WhatsApp" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
