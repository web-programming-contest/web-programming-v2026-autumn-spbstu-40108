import React, {useState, useEffect} from 'react';
import {useAuth} from './context/AuthContext';
import {api} from './services/api';
import {Header} from './components/Header';
import {Footer} from './components/Footer';
import {ProductModal} from './components/ProductModal';
import {HomePage} from './pages/HomePage';
import {CatalogPage} from './pages/CatalogPage';
import {CartPage} from './pages/CartPage';
import {LoginPage} from './pages/LoginPage';

const PAGE_TO_PATH = {
  home: '/',
  catalog: '/catalog',
  cart: '/cart',
  login: '/login',
};

const PATH_TO_PAGE = {
  '/': 'home',
  '/catalog': 'catalog',
  '/cart': 'cart',
  '/login': 'login',
};

function resolvePage(pathname, isAuthenticated) {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const target = PATH_TO_PAGE[normalized] || 'home';
  if ((target === 'catalog' || target === 'cart') && !isAuthenticated) {
    return 'login';
  }
  return target;
}

export function App() {
  const {isAuthenticated} = useAuth();

  const [currentPage, setCurrentPage] = useState(() =>
    resolvePage(window.location.pathname, isAuthenticated),
  );
  const [goods, setGoods] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Sync URL on initial load if unauthenticated user opened /catalog or /cart directly
  useEffect(() => {
    const resolved = resolvePage(window.location.pathname, isAuthenticated);
    const expectedPath = PAGE_TO_PATH[resolved];
    if (window.location.pathname !== expectedPath) {
      window.history.replaceState(null, '', expectedPath);
    }
    setCurrentPage(resolved);
  }, [isAuthenticated]);

  // Handle browser Back/Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const resolved = resolvePage(window.location.pathname, isAuthenticated);
      const expectedPath = PAGE_TO_PATH[resolved];
      if (window.location.pathname !== expectedPath) {
        window.history.replaceState(null, '', expectedPath);
      }
      setCurrentPage(resolved);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isAuthenticated]);

  // Fetch all goods on startup
  useEffect(() => {
    async function loadGoods() {
      try {
        const data = await api.getGoods();
        setGoods(data);
      } catch (err) {
        console.error('Failed to load goods:', err);
      }
    }
    loadGoods();
  }, []);

  // Protected route guard:
  // "Если пользователь не прошел авторизацию и пытается попасть в каталог или корзину -> редирект на страницу с формой логина."
  const navigate = (page) => {
    const nextPage =
      (page === 'catalog' || page === 'cart') && !isAuthenticated
        ? 'login'
        : page;
    const nextPath = PAGE_TO_PATH[nextPage] || '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    setCurrentPage(nextPage);
    window.scrollTo({top: 0});
  };

  return (
    <div style={{display: 'flex', flexDirection: 'column', minHeight: '100vh'}}>
      <Header currentPage={currentPage} onNavigate={navigate} />

      <main style={{flex: 1}}>
        {currentPage === 'home' && (
          <HomePage goods={goods} onOpenModal={setSelectedProduct} />
        )}

        {currentPage === 'catalog' && (
          <CatalogPage allGoods={goods} onOpenModal={setSelectedProduct} />
        )}

        {currentPage === 'cart' && <CartPage onNavigate={navigate} />}

        {currentPage === 'login' && <LoginPage onNavigate={navigate} />}
      </main>

      <Footer />

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
