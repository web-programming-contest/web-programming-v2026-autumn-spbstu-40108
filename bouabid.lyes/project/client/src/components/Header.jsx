import React from 'react';
import {useAuth} from '../context/AuthContext';
import {useCart} from '../context/CartContext';
import {LayoutGrid, ShoppingCart, User, LogOut} from 'lucide-react';

export function Header({currentPage, onNavigate}) {
  const {isAuthenticated, logout} = useAuth();
  const {totalCount} = useCart();

  const handleCatalogClick = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      // PDF requirement: If not logged in and tries to access catalog -> redirect to login
      onNavigate('login');
    } else {
      onNavigate('catalog');
    }
  };

  const handleCartClick = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onNavigate('login');
    } else {
      onNavigate('cart');
    }
  };

  const handleAuthAction = (e) => {
    e.preventDefault();
    if (isAuthenticated) {
      logout();
      onNavigate('home');
    } else {
      onNavigate('login');
    }
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        {/* Logo */}
        <div className="header-logo" onClick={() => onNavigate('home')}>
          <div className="header-logo-icon">GH</div>
          <span>Gadget Hub</span>
        </div>

        {/* Navigation */}
        <nav className="header-nav">
          <button
            className={`nav-link-btn ${currentPage === 'catalog' ? 'active' : ''}`}
            onClick={handleCatalogClick}
          >
            <LayoutGrid size={18} />
            <span>Каталог</span>
          </button>

          {isAuthenticated && (
            <button
              className={`nav-link-btn ${currentPage === 'cart' ? 'active' : ''}`}
              onClick={handleCartClick}
            >
              <ShoppingCart size={18} />
              <span>Корзина</span>
              {totalCount > 0 && (
                <span className="cart-badge">{totalCount}</span>
              )}
            </button>
          )}

          <button className="nav-link-btn" onClick={handleAuthAction}>
            {isAuthenticated ? (
              <>
                <LogOut size={18} />
                <span>Выйти</span>
              </>
            ) : (
              <>
                <User size={18} />
                <span>Войти</span>
              </>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
