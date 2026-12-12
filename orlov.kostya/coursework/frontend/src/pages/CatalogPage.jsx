import {useEffect, useMemo, useState} from 'react';
import {api} from '../api';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';

const emptyFilters = {minPrice: '', maxPrice: '', categories: [], colors: []};

export default function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [filterOptions, setFilterOptions] = useState({
    categories: [],
    colors: [],
  });
  const [draft, setDraft] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [sort, setSort] = useState('new');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const pageSize = 9;

  useEffect(() => {
    api
      .filters()
      .then(setFilterOptions)
      .catch(() => {});
  }, []);

  useEffect(() => {
    api
      .goods('')
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);

  const filteredProducts = useMemo(() => {
    const filtered = products.filter(
      (item) =>
        (!applied.minPrice || item.price >= Number(applied.minPrice)) &&
        (!applied.maxPrice || item.price <= Number(applied.maxPrice)) &&
        (!applied.categories.length ||
          applied.categories.includes(item.category)) &&
        (!applied.colors.length || applied.colors.includes(item.color)),
    );

    return filtered.sort((left, right) => {
      if (sort === 'popular') {
        return right.rating - left.rating;
      }
      if (sort === 'unpopular') {
        return left.rating - right.rating;
      }
      if (sort === 'cheap') {
        return left.price - right.price;
      }
      if (sort === 'expensive') {
        return right.price - left.price;
      }
      return sort === 'new' ? right.id - left.id : left.id - right.id;
    });
  }, [products, applied, sort]);

  const pages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const visible = filteredProducts.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  function toggleValue(field, value) {
    setDraft((current) => ({
      ...current,
      [field]: current[field].includes(value)
        ? current[field].filter((item) => item !== value)
        : [...current[field], value],
    }));
  }

  function apply() {
    setApplied(draft);
    setPage(1);
  }

  function reset() {
    setDraft(emptyFilters);
    setApplied(emptyFilters);
    setPage(1);
  }

  return (
    <div className="catalog-page">
      <h1>Каталог товаров</h1>
      <div className="chips" aria-label="Сортировка товаров">
        {[
          ['new', 'Новые'],
          ['old', 'Старые'],
          ['popular', 'Популярные'],
          ['unpopular', 'Непопулярные'],
          ['cheap', 'Подешевле'],
          ['expensive', 'Подороже'],
        ].map(([value, label]) => (
          <button
            className={`chip${sort === value ? ' active' : ''}`}
            type="button"
            key={value}
            aria-pressed={sort === value}
            onClick={() => {
              setSort(value);
              setPage(1);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="catalog-layout">
        <section className="catalog-results">
          <p className="catalog-count">{filteredProducts.length} товаров</p>
          {visible.length ? (
            <div className="catalog-grid">
              {visible.map((product) => (
                <ProductCard
                  product={product}
                  onOpen={setSelected}
                  key={product.id}
                />
              ))}
            </div>
          ) : (
            <div className="no-results">
              Товары по вашему запросу не найдены
            </div>
          )}
          {pages > 1 && (
            <nav className="pagination" aria-label="Страницы каталога">
              {page > 1 && (
                <button type="button" onClick={() => setPage(page - 1)}>
                  ‹
                </button>
              )}
              {Array.from({length: pages}, (_, index) => index + 1)
                .filter((number) => number <= 3 || number === pages)
                .map((number) => (
                  <button
                    className={number === page ? 'active' : ''}
                    type="button"
                    key={number}
                    onClick={() => setPage(number)}
                  >
                    {number}
                  </button>
                ))}
              {pages > 3 && <span>…</span>}
              {page < pages && (
                <button type="button" onClick={() => setPage(page + 1)}>
                  ›
                </button>
              )}
            </nav>
          )}
        </section>
        <aside className="filters">
          <fieldset>
            <legend>Цена</legend>
            <div className="price-fields">
              <input
                className="form-control"
                type="number"
                placeholder="От"
                value={draft.minPrice}
                onChange={(event) =>
                  setDraft({...draft, minPrice: event.target.value})
                }
              />
              <input
                className="form-control"
                type="number"
                placeholder="До"
                value={draft.maxPrice}
                onChange={(event) =>
                  setDraft({...draft, maxPrice: event.target.value})
                }
              />
            </div>
          </fieldset>
          <fieldset>
            <legend>Тип товара</legend>
            {filterOptions.categories.map((category) => (
              <label className="check-row" key={category}>
                <input
                  type="checkbox"
                  checked={draft.categories.includes(category)}
                  onChange={() => toggleValue('categories', category)}
                />
                <span>{category}</span>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Цвет</legend>
            {filterOptions.colors.map((color) => (
              <label className="check-row" key={color}>
                <input
                  type="checkbox"
                  checked={draft.colors.includes(color)}
                  onChange={() => toggleValue('colors', color)}
                />
                <span>{color}</span>
              </label>
            ))}
          </fieldset>
          <button className="primary-button" type="button" onClick={apply}>
            Показать
          </button>
          <button className="link-button" type="button" onClick={reset}>
            Сбросить
          </button>
        </aside>
      </div>
      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
