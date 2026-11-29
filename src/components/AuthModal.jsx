import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, User, ShieldAlert, KeyRound, ShieldCheck } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const [showAdminQuick, setShowAdminQuick] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminStatus, setAdminStatus] = useState({
    hasEnvPasscode: false,
    hasAdminAccount: true,
    canClaimAdmin: false,
  });

  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;

    fetch('/api/v1/auth/admin-quick-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data) {
          setAdminStatus(data);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Пожалуйста, укажите корректный email');
      return;
    }

    if (!isLoginTab) {
      if (!firstName.trim()) {
        setError('Пожалуйста, введите Ваше имя');
        return;
      }
      if (!lastName.trim()) {
        setError('Пожалуйста, введите Вашу фамилию');
        return;
      }
      if (password.length < 6) {
        setError('Пароль должен содержать не менее 6 символов');
        return;
      }
    } else if (!password) {
      setError('Пожалуйста, введите пароль');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isLoginTab ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload = isLoginTab
        ? { email: trimmedEmail, password }
        : {
            email: trimmedEmail,
            password,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
          };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.message || 'Ошибка авторизации. Проверьте введенные данные.');
        return;
      }

      onAuthSuccess(data.user, data.token);
      setEmail('');
      setPassword('');
      setFirstName('');
      setLastName('');
      setAdminPassword('');
      setShowAdminQuick(false);
      onClose();
    } catch {
      setError('Сервер авторизации недоступен. Попробуйте позже.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdminSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!adminPassword) {
      setError('Введите пароль администратора');
      return;
    }

    if (adminStatus.canClaimAdmin && adminPassword.length < 6) {
      setError('Пароль администратора должен содержать не менее 6 символов');
      return;
    }

    setAdminLoading(true);
    try {
      const endpoint = adminStatus.canClaimAdmin
        ? '/api/v1/auth/admin-claim'
        : '/api/v1/auth/admin-quick-login';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.message || 'Не удалось выполнить вход администратора.');
        return;
      }

      onAuthSuccess(data.user, data.token);
      setAdminPassword('');
      setShowAdminQuick(false);
      onClose();
    } catch {
      setError('Сервер авторизации недоступен. Попробуйте позже.');
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        id="auth-modal-overlay"
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
      >
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative w-full max-w-md overflow-hidden bg-[#12131a] border border-slate-800 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.9)]"
        >
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-red-600 via-rose-500 to-amber-500" />

          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="p-6 sm:p-8 pt-8">
            <div className="text-center mb-6">
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-red-600/10 border border-red-500/10 mb-3 text-red-500">
                <KeyRound className="w-6 h-6" />
              </span>
              <h3 className="text-2xl font-display font-black text-white tracking-tight">
                КИНОТЕАТР LUMIÈRE
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Для бронирования удобных мест и ведения истории заказов
              </p>
            </div>

            <div className="grid grid-cols-2 p-1 bg-slate-950/80 rounded-xl border border-slate-800/80 mb-6">
              <button
                type="button"
                onClick={() => {
                  setIsLoginTab(true);
                  setError(null);
                }}
                className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer ${
                  isLoginTab ? 'bg-red-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Вход
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLoginTab(false);
                  setError(null);
                }}
                className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer ${
                  !isLoginTab
                    ? 'bg-red-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Регистрация
              </button>
            </div>

            {error && (
              <div className="flex gap-2.5 items-start bg-rose-500/5 border border-rose-500/20 text-rose-400 p-3 rounded-xl mb-4 text-xs">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLoginTab && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono tracking-wider uppercase text-slate-500 mb-1.5">
                      Имя
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full bg-slate-950/50 border border-slate-800/80 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-600/70 transition-colors"
                        placeholder="Иван"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono tracking-wider uppercase text-slate-500 mb-1.5">
                      Фамилия
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full bg-slate-950/50 border border-slate-800/80 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-600/70 transition-colors"
                      placeholder="Иванов"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-mono tracking-wider uppercase text-slate-500 mb-1.5">
                  Электронная почта
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950/50 border border-slate-800/80 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-600/70 transition-colors"
                    placeholder="email@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-wider uppercase text-slate-500 mb-1.5">
                  Пароль
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950/50 border border-slate-800/80 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-600/70 transition-colors"
                    placeholder="Минимум 6 символов"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-extrabold text-xs sm:text-sm py-3 rounded-xl shadow-lg shadow-red-950/15 transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : isLoginTab ? (
                  'Войти в аккаунт'
                ) : (
                  'Зарегистрироваться'
                )}
              </button>
            </form>

            {isLoginTab && (
              <div className="mt-5 pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  id="toggle-admin-quick-login"
                  onClick={() => {
                    setShowAdminQuick((prev) => !prev);
                    setError(null);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-900/80 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>
                    {adminStatus.canClaimAdmin
                      ? 'Первоначальная настройка администратора'
                      : 'Быстрый вход администратора'}
                  </span>
                </button>

                {showAdminQuick && (
                  <form
                    onSubmit={handleQuickAdminSubmit}
                    className="mt-3 p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/90 space-y-3"
                  >
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {adminStatus.canClaimAdmin
                        ? 'Задайте пароль администратора для учётной записи admin@lumiere.ru (минимум 6 символов).'
                        : 'Введите пароль администратора для быстрого входа без ввода почты.'}
                    </p>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                      <input
                        id="admin-quick-password-input"
                        type="password"
                        required
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className="w-full bg-[#12131a] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500/70 transition-colors"
                        placeholder={
                          adminStatus.canClaimAdmin
                            ? 'Задайте пароль (от 6 символов)'
                            : 'Пароль администратора'
                        }
                      />
                    </div>
                    <button
                      type="submit"
                      id="submit-admin-quick-login"
                      disabled={adminLoading}
                      className="w-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-bold text-xs py-2.5 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      {adminLoading ? (
                        <div className="w-4 h-4 border-2 border-amber-300/30 border-t-amber-300 rounded-full animate-spin" />
                      ) : adminStatus.canClaimAdmin ? (
                        'Создать администратора и войти'
                      ) : (
                        'Войти как администратор'
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
