import React, {useState, useEffect} from 'react';
import {useCart} from '../context/CartContext';
import {api} from '../services/api';
import {ShoppingBag, Plus, Minus, X, Trash2, CheckCircle2} from 'lucide-react';

export function CartPage({onNavigate}) {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    removeMultiple,
    clearCart,
    totalCount,
    totalPrice,
  } = useCart();

  const [activeTab, setActiveTab] = useState('cart'); // 'cart' | 'history'
  const [selectedItemIds, setSelectedItemIds] = useState([]);

  // Modal for delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'single', item } or { type: 'multiple' }

  // Modal for order success
  const [successOrder, setSuccessOrder] = useState(null);

  // Orders history
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Checkout form state
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryType, setDeliveryType] = useState('Самовывоз'); // 'Самовывоз' | 'Доставка'
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('По карте');
  const [needPackaging, setNeedPackaging] = useState(false);

  // Form errors
  const [errors, setErrors] = useState({});

  // Sync selected items with cart
  useEffect(() => {
    setSelectedItemIds((prev) =>
      prev.filter((id) => cart.some((c) => c.id === id)),
    );
  }, [cart]);

  // Load orders history when history tab opens
  useEffect(() => {
    if (activeTab === 'history') {
      fetchOrders();
    }
  }, [activeTab]);

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      const data = await api.getOrders();
      setOrders(data);
    } catch (err) {
      console.error('Fetch orders error:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedItemIds(cart.map((item) => item.id));
    } else {
      setSelectedItemIds([]);
    }
  };

  const handleToggleItem = (id) => {
    setSelectedItemIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  // Confirm delete single item
  const handleAskDeleteSingle = (item) => {
    setDeleteTarget({type: 'single', item});
  };

  // Confirm delete selected items
  const handleAskDeleteMultiple = () => {
    if (selectedItemIds.length === 0) {
      return;
    }
    setDeleteTarget({type: 'multiple'});
  };

  const handleExecuteDelete = () => {
    if (!deleteTarget) {
      return;
    }

    if (deleteTarget.type === 'single') {
      removeFromCart(deleteTarget.item.id);
    } else if (deleteTarget.type === 'multiple') {
      removeMultiple(selectedItemIds);
      setSelectedItemIds([]);
    }
    setDeleteTarget(null);
  };

  // Submit checkout
  const handleCheckout = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!phone.trim()) {
      newErrors.phone = 'Заполните обязательное поле';
    }
    if (deliveryType === 'Доставка' && !address.trim()) {
      newErrors.address = 'Заполните обязательное поле';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    try {
      const orderPayload = {
        items: cart,
        phone,
        email,
        deliveryType,
        address: deliveryType === 'Доставка' ? address : '',
        paymentMethod,
        needPackaging,
      };

      const result = await api.createOrder(orderPayload);
      clearCart();
      setSuccessOrder(result.order || {id: result.orderId});
    } catch (err) {
      alert(err.message || 'Ошибка при отправке заказа');
    }
  };

  return (
    <div className="container cart-page">
      {/* Tabs */}
      <div className="cart-tabs">
        <button
          className={`cart-tab-btn ${activeTab === 'cart' ? 'active' : ''}`}
          onClick={() => setActiveTab('cart')}
        >
          Корзина
        </button>
        <button
          className={`cart-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          История заказов
        </button>
      </div>

      {/* Tab 1: Cart */}
      {activeTab === 'cart' && (
        <>
          {cart.length === 0 ? (
            <div className="empty-cart-wrap">
              <ShoppingBag className="empty-cart-icon" />
              <h2>Пока пусто</h2>
              <p>
                Ознакомьтесь с новинками и хитами на главной или найдите нужное
                в каталоге
              </p>
              <div className="empty-cart-actions">
                <button
                  className="btn-primary"
                  onClick={() => onNavigate('catalog')}
                >
                  Перейти в каталог
                </button>
                <button
                  className="btn-outline"
                  onClick={() => onNavigate('home')}
                >
                  Главная страница
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Cart Items Table */}
              <div className="cart-items-table">
                <div className="cart-top-bar">
                  <label className="select-all-label">
                    <input
                      type="checkbox"
                      checked={
                        cart.length > 0 &&
                        selectedItemIds.length === cart.length
                      }
                      onChange={handleSelectAll}
                    />
                    <span>Выбрать все</span>
                  </label>

                  {selectedItemIds.length > 0 && (
                    <button
                      className="btn-delete-selected"
                      onClick={handleAskDeleteMultiple}
                    >
                      <Trash2 size={16} />
                      <span>Удалить выбранные ({selectedItemIds.length})</span>
                    </button>
                  )}
                </div>

                <div className="cart-items-list">
                  {cart.map((item) => {
                    const isChecked = selectedItemIds.includes(item.id);
                    return (
                      <div key={item.id} className="cart-item-row">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleItem(item.id)}
                        />

                        <div className="cart-item-img">
                          <img
                            src={`/images/goods/${item.image}`}
                            alt={item.name}
                          />
                        </div>

                        <div className="cart-item-name">{item.name}</div>

                        <div className="qty-control">
                          <button
                            className="qty-btn"
                            onClick={() => updateQuantity(item.id, -1)}
                            title="Уменьшить"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="qty-val">{item.quantity}</span>
                          <button
                            className="qty-btn"
                            onClick={() => updateQuantity(item.id, 1)}
                            title="Увеличить"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <div className="cart-item-total">
                          {(item.price * item.quantity).toLocaleString('ru-RU')}{' '}
                          ₽
                        </div>

                        <button
                          className="btn-remove-item"
                          onClick={() => handleAskDeleteSingle(item)}
                        >
                          <X size={15} />
                          <span>Удалить</span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="cart-summary-line">
                  <span>
                    Итого: {totalCount}{' '}
                    {totalCount === 1
                      ? 'товар'
                      : totalCount < 5
                        ? 'товара'
                        : 'товаров'}{' '}
                    на
                  </span>
                  <span style={{color: 'var(--primary)', fontSize: '24px'}}>
                    {totalPrice.toLocaleString('ru-RU')} ₽
                  </span>
                </div>
              </div>

              {/* Checkout Form */}
              <div className="checkout-section">
                <h3 className="checkout-title">Оформление заказа</h3>

                <form onSubmit={handleCheckout}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">
                        Номер телефона <span className="req">*</span>
                      </label>
                      <input
                        type="tel"
                        className={`form-input ${errors.phone ? 'has-error' : ''}`}
                        placeholder="+7 (___) ___-__-__"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) {
                            setErrors((prev) => ({...prev, phone: null}));
                          }
                        }}
                      />
                      {errors.phone && (
                        <span className="form-error-text">{errors.phone}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label className="form-label">E-mail</label>
                      <input
                        type="email"
                        className="form-input"
                        placeholder="example@mail.ru"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Delivery radio buttons */}
                  <div className="form-group">
                    <label className="form-label">Способ получения</label>
                    <div className="radio-group">
                      <label className="radio-label">
                        <input
                          type="radio"
                          name="deliveryType"
                          value="Самовывоз"
                          checked={deliveryType === 'Самовывоз'}
                          onChange={() => setDeliveryType('Самовывоз')}
                        />
                        <span>Самовывоз</span>
                      </label>

                      <label className="radio-label">
                        <input
                          type="radio"
                          name="deliveryType"
                          value="Доставка"
                          checked={deliveryType === 'Доставка'}
                          onChange={() => setDeliveryType('Доставка')}
                        />
                        <span>Доставка</span>
                      </label>
                    </div>
                  </div>

                  {/* Delivery Address (only shown when 'Доставка' selected) */}
                  {deliveryType === 'Доставка' && (
                    <div className="form-group">
                      <label className="form-label">
                        Адрес доставки <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        className={`form-input ${errors.address ? 'has-error' : ''}`}
                        placeholder="Город, улица, дом, квартира"
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          if (errors.address) {
                            setErrors((prev) => ({...prev, address: null}));
                          }
                        }}
                      />
                      {errors.address && (
                        <span className="form-error-text">
                          {errors.address}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Payment dropdown */}
                  <div className="form-group">
                    <label className="form-label">Способ оплаты</label>
                    <select
                      className="form-input"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <option value="По карте">По карте</option>
                      <option value="Наличными">Наличными</option>
                    </select>
                  </div>

                  {/* Packaging checkbox */}
                  <div className="form-group">
                    <label className="filter-checkbox-label">
                      <input
                        type="checkbox"
                        checked={needPackaging}
                        onChange={(e) => setNeedPackaging(e.target.checked)}
                      />
                      <span>Нужна подарочная упаковка</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="btn-primary"
                    style={{marginTop: '10px'}}
                  >
                    Оформить заказ
                  </button>
                </form>
              </div>
            </div>
          )}
        </>
      )}

      {/* Tab 2: Order History */}
      {activeTab === 'history' && (
        <div>
          {loadingOrders ? (
            <p>Загрузка истории заказов...</p>
          ) : orders.length === 0 ? (
            <p style={{color: 'var(--text-muted)'}}>
              У вас пока нет оформленных заказов.
            </p>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <div key={order.id} className="order-row">
                  <div className="order-number-date">
                    № {order.id} от {order.date}
                  </div>
                  <div className="order-items-qty">
                    {order.itemsCount}{' '}
                    {order.itemsCount === 1
                      ? 'товар'
                      : order.itemsCount < 5
                        ? 'товара'
                        : 'товаров'}
                  </div>
                  <div className="order-price-total">
                    {order.totalPrice.toLocaleString('ru-RU')} ₽
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal (PDF: "Вы действительно хотите удалить <название>?") */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div
            className="confirm-modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Подтверждение удаления</h3>
            <p>
              {deleteTarget.type === 'single'
                ? `Вы действительно хотите удалить ${deleteTarget.item.name}?`
                : 'Вы действительно хотите удалить выбранные товары из корзины?'}
            </p>
            <div className="confirm-modal-actions">
              <button
                className="btn-outline"
                onClick={() => setDeleteTarget(null)}
              >
                Отмена
              </button>
              <button className="btn-primary" onClick={handleExecuteDelete}>
                Да, удалить
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Success Modal (PDF page 10: "Спасибо за заказ! Номер заказа XXXXX...") */}
      {successOrder && (
        <div className="modal-overlay" onClick={() => setSuccessOrder(null)}>
          <div
            className="confirm-modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            <CheckCircle2
              size={48}
              color="#00C853"
              style={{margin: '0 auto 16px auto'}}
            />
            <h3>Спасибо, ваш заказ успешно оформлен!</h3>
            <p>
              Номер заказа <strong>{successOrder.id}</strong>.<br />
              Мы свяжемся с вами в течение 10 минут, чтобы уточнить удобное для
              вас время доставки.
            </p>
            <button
              className="btn-primary"
              style={{minWidth: '120px'}}
              onClick={() => {
                setSuccessOrder(null);
                setActiveTab('history');
              }}
            >
              Ок
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
