import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';

export default function LoginPage() {
  const {login} = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({username: '', password: ''});
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.username.trim()) {
      nextErrors.username = 'Заполните обязательное поле';
    }
    if (!form.password) {
      nextErrors.password = 'Заполните обязательное поле';
    }
    setErrors(nextErrors);
    setServerError('');
    if (Object.keys(nextErrors).length) {
      return;
    }
    try {
      await login(form.username.trim(), form.password);
      navigate('/');
    } catch (error) {
      setServerError(error.message);
    }
  }

  return (
    <div className="login-page">
      <h1>Добро пожаловать!</h1>
      <section className="login-panel">
        <form onSubmit={submit} noValidate>
          <label className="login-label">
            Логин
            <input
              value={form.username}
              onChange={(event) =>
                setForm({...form, username: event.target.value})
              }
              className={`form-control${errors.username ? ' invalid' : ''}`}
              required
              autoComplete="username"
            />
            {errors.username && (
              <span className="field-error">{errors.username}</span>
            )}
          </label>
          <label className="login-label">
            Пароль
            <input
              type="password"
              value={form.password}
              onChange={(event) =>
                setForm({...form, password: event.target.value})
              }
              className={`form-control${errors.password ? ' invalid' : ''}`}
              required
              autoComplete="current-password"
            />
            {errors.password && (
              <span className="field-error">{errors.password}</span>
            )}
          </label>
          {serverError && (
            <div className="server-error" role="alert">
              {serverError}
            </div>
          )}
          <button className="primary-button login-button" type="submit">
            Войти
          </button>
        </form>
      </section>
    </div>
  );
}
