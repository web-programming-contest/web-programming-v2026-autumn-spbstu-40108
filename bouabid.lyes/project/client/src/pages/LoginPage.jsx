import React, {useState, useEffect} from 'react';
import {useAuth} from '../context/AuthContext';
import {AlertCircle, X} from 'lucide-react';

export function LoginPage({onNavigate}) {
  const {login, authError, clearAuthError} = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authError) {
      return;
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        clearAuthError();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authError, clearAuthError]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation: empty fields
    const newErrors = {};
    if (!username.trim()) {
      newErrors.username = 'Заполните обязательное поле';
    }
    if (!password) {
      newErrors.password = 'Заполните обязательное поле';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    clearAuthError();
    setLoading(true);

    const result = await login(username, password);
    setLoading(false);

    if (result.success) {
      // PDF: "переходим на главную страницу"
      onNavigate('home');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="login-title">Добро пожаловать!</h1>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">
              Логин <span className="req">*</span>
            </label>
            <input
              type="text"
              className={`form-input ${errors.username ? 'has-error' : ''}`}
              placeholder="Введите логин"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (errors.username) {
                  setErrors((prev) => ({...prev, username: null}));
                }
              }}
            />
            {errors.username && (
              <span className="form-error-text">{errors.username}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">
              Пароль <span className="req">*</span>
            </label>
            <input
              type="password"
              className={`form-input ${errors.password ? 'has-error' : ''}`}
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) {
                  setErrors((prev) => ({...prev, password: null}));
                }
              }}
            />
            {errors.password && (
              <span className="form-error-text">{errors.password}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary login-submit-btn"
            disabled={loading}
          >
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>

        <div
          style={{
            marginTop: '20px',
            fontSize: '13px',
            color: 'var(--text-muted)',
            textAlign: 'center',
          }}
        >
          Тестовый аккаунт: логин <strong>user</strong> / пароль{' '}
          <strong>password123</strong> (или <strong>admin</strong> /{' '}
          <strong>admin</strong>)
        </div>
      </div>

      {/* Pop-up error modal as required in PDF 4.2 */}
      {authError && (
        <div className="modal-overlay" onClick={clearAuthError}>
          <div
            className="confirm-modal-box"
            style={{position: 'relative'}}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={clearAuthError}
              title="Закрыть (Esc)"
            >
              <X size={20} />
            </button>
            <AlertCircle
              size={44}
              color="#E53935"
              style={{margin: '0 auto 14px auto'}}
            />
            <h3>Ошибка входа</h3>
            <p>{authError}</p>
            <button
              className="btn-primary"
              style={{minWidth: '120px'}}
              onClick={clearAuthError}
            >
              Ок
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
