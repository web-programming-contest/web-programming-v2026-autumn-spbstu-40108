import React, {useState, useMemo} from 'react';
import {ProductCard} from '../components/ProductCard';
import {ChevronLeft, ChevronRight} from 'lucide-react';

const CATEGORIES = [
  'Смартфоны',
  'Фитнес браслеты',
  'Портативная акустика',
  'Очки виртуальной реальности',
  'Электротранспорт',
  'Умные часы',
  'Другое',
];

const COLORS = [
  'Красный',
  'Оранжевый',
  'Желтый',
  'Зеленый',
  'Голубой',
  'Синий',
  'Фиолетовый',
];

export function CatalogPage({allGoods, onOpenModal}) {
  // Sorting state: 'new' | 'popular' | 'cheap' | 'expensive'
  const [sortOption, setSortOption] = useState('new');

  // Staged filter inputs (updated by typing/checking)
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);

  // Applied filter criteria (only updated when clicking "Показать")
  const [appliedFilters, setAppliedFilters] = useState({
    minPrice: '',
    maxPrice: '',
    categories: [],
    colors: [],
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6; // Shows 2 full rows of 3 products for clear pagination testing

  const handleCategoryToggle = (cat) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const handleMinPriceChange = (e) => {
    // Only digits allowed
    const val = e.target.value.replace(/\D/g, '');
    setMinPriceInput(val);
  };

  const handleMaxPriceChange = (e) => {
    // Only digits allowed
    const val = e.target.value.replace(/\D/g, '');
    setMaxPriceInput(val);
  };

  const handleColorToggle = (color) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color],
    );
  };

  const handleApplyFilters = () => {
    setAppliedFilters({
      minPrice: minPriceInput,
      maxPrice: maxPriceInput,
      categories: [...selectedCategories],
      colors: [...selectedColors],
    });
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setMinPriceInput('');
    setMaxPriceInput('');
    setSelectedCategories([]);
    setSelectedColors([]);
    setAppliedFilters({
      minPrice: '',
      maxPrice: '',
      categories: [],
      colors: [],
    });
    setSortOption('new');
    setCurrentPage(1);
  };

  // Filter and Sort computation
  const filteredAndSortedGoods = useMemo(() => {
    let result = [...allGoods];

    // Filter by Price
    if (appliedFilters.minPrice !== '') {
      const min = Number(appliedFilters.minPrice);
      if (!isNaN(min)) {
        result = result.filter((item) => item.price >= min);
      }
    }
    if (appliedFilters.maxPrice !== '') {
      const max = Number(appliedFilters.maxPrice);
      if (!isNaN(max)) {
        result = result.filter((item) => item.price <= max);
      }
    }

    // Filter by Category
    // "Состояние при котором ни один чекбокс не выбран эквивалентно состоянию когда выбраны все чекбоксы"
    if (appliedFilters.categories.length > 0) {
      result = result.filter(
        (item) =>
          appliedFilters.categories.includes(item.category) ||
          appliedFilters.categories.includes(item.type),
      );
    }

    // Filter by Color
    if (appliedFilters.colors.length > 0) {
      result = result.filter((item) =>
        appliedFilters.colors.includes(item.color),
      );
    }

    // Sort
    if (sortOption === 'new') {
      result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    } else if (sortOption === 'popular') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortOption === 'cheap') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOption === 'expensive') {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [allGoods, appliedFilters, sortOption]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredAndSortedGoods.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentGoods = filteredAndSortedGoods.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  // Pagination buttons generation (PDF 4.4.3: 1, 2, 3, ..., last page; sliding window + arrows so all pages are reachable)
  const renderPagination = () => {
    if (totalPages <= 1) {
      return null;
    }

    const pages = [];
    if (totalPages <= 3) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else if (currentPage <= 2) {
      pages.push(1, 2, 3);
      if (totalPages > 4) {
        pages.push('...');
      }
      pages.push(totalPages);
    } else if (currentPage === 3) {
      pages.push(1, 2, 3, 4);
      if (totalPages > 5) {
        pages.push('...');
      }
      if (totalPages >= 5) {
        pages.push(totalPages);
      }
    } else if (currentPage >= totalPages - 1) {
      pages.push(1);
      if (totalPages > 4) {
        pages.push('...');
      }
      pages.push(totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1);
      if (currentPage - 1 > 2) {
        pages.push('...');
      }
      pages.push(currentPage - 1, currentPage, currentPage + 1);
      if (currentPage + 1 < totalPages - 1) {
        pages.push('...');
      }
      pages.push(totalPages);
    }

    return (
      <div className="pagination">
        <button
          className="page-btn"
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          title="Предыдущая страница"
        >
          <ChevronLeft size={16} />
        </button>

        {pages.map((p, idx) => {
          if (p === '...') {
            return (
              <span key={`dots-${idx}`} className="page-dots">
                ...
              </span>
            );
          }
          return (
            <button
              key={p}
              className={`page-btn ${currentPage === p ? 'active' : ''}`}
              onClick={() => setCurrentPage(p)}
            >
              {p}
            </button>
          );
        })}

        <button
          className="page-btn"
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
          title="Следующая страница"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    );
  };

  return (
    <div className="container catalog-page">
      <div className="catalog-header">
        <h1 className="catalog-title">Каталог товаров</h1>

        {/* Sort Chips */}
        <div className="sort-chips">
          <button
            className={`sort-chip ${sortOption === 'new' ? 'active' : ''}`}
            onClick={() => setSortOption('new')}
          >
            Новые
          </button>
          <button
            className={`sort-chip ${sortOption === 'popular' ? 'active' : ''}`}
            onClick={() => setSortOption('popular')}
          >
            Популярные
          </button>
          <button
            className={`sort-chip ${sortOption === 'cheap' ? 'active' : ''}`}
            onClick={() => setSortOption('cheap')}
          >
            Подешевле
          </button>
          <button
            className={`sort-chip ${sortOption === 'expensive' ? 'active' : ''}`}
            onClick={() => setSortOption('expensive')}
          >
            Подороже
          </button>
        </div>
      </div>

      <div className="catalog-layout">
        {/* Left: Products Grid (3 columns) */}
        <div>
          {currentGoods.length > 0 ? (
            <div className="catalog-grid">
              {currentGoods.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpenModal={onOpenModal}
                />
              ))}
            </div>
          ) : (
            <div className="no-products">
              <h3>Товары по вашему запросу не найдены</h3>
              <p>
                Попробуйте изменить параметры фильтрации или сбросить фильтры.
              </p>
            </div>
          )}

          {renderPagination()}
        </div>

        {/* Right: Filters Sidebar */}
        <aside className="filters-sidebar">
          {/* Price Filter */}
          <div className="filter-group">
            <div className="filter-group-title">Цена, ₽</div>
            <div className="price-inputs">
              <div className="price-input-col">
                <label>От</label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="0"
                  value={minPriceInput}
                  onChange={handleMinPriceChange}
                />
              </div>
              <div className="price-input-col">
                <label>До</label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="100000"
                  value={maxPriceInput}
                  onChange={handleMaxPriceChange}
                />
              </div>
            </div>
          </div>

          {/* Category Filter */}
          <div className="filter-group">
            <div className="filter-group-title">Тип товара</div>
            <div className="filter-checkboxes">
              {CATEGORIES.map((cat) => (
                <label key={cat} className="filter-checkbox-label">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(cat)}
                    onChange={() => handleCategoryToggle(cat)}
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Color Filter */}
          <div className="filter-group">
            <div className="filter-group-title">Цвет</div>
            <div className="filter-checkboxes">
              {COLORS.map((color) => (
                <label key={color} className="filter-checkbox-label">
                  <input
                    type="checkbox"
                    checked={selectedColors.includes(color)}
                    onChange={() => handleColorToggle(color)}
                  />
                  <span>{color}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="filter-actions">
            <button className="btn-filter-apply" onClick={handleApplyFilters}>
              Показать
            </button>
            <button className="btn-filter-reset" onClick={handleResetFilters}>
              Сбросить
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
