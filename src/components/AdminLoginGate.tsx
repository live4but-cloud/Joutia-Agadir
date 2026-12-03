import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail, Eye, EyeOff, AlertCircle, ArrowLeft, LogOut } from 'lucide-react';
import { Language, UserProfile } from '../types';
import { authFetch, setAuthToken } from '../utils/auth';

interface AdminLoginGateProps {
  language: Language;
  currentUser: UserProfile | null;
  onAuthSuccess: (user: UserProfile) => void;
  onLogout: () => void;
  onBack: () => void;
}

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({
  language,
  currentUser,
  onAuthSuccess,
  onLogout,
  onBack,
}) => {
  const isAr = language === 'ar';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const res = await authFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.user) {
        setErrorMsg(data.error || (isAr ? 'بيانات الدخول غير صحيحة' : 'Identifiants invalides.'));
        return;
      }

      if (data.user.role !== 'admin') {
        setErrorMsg(
          isAr
            ? 'تم رفض الوصول: هذا الحساب لا يملك صلاحيات الإدارة.'
            : 'Accès refusé : ce compte ne dispose pas des droits administrateur.'
        );
        return;
      }

      if (data.token) {
        setAuthToken(data.token);
      }
      onAuthSuccess(data.user);
    } catch {
      setErrorMsg(isAr ? 'خطأ في الاتصال بالخادم' : 'Erreur de connexion au serveur.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 w-full flex-1 flex flex-col justify-center animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 px-6 py-6 text-white flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight">
              {isAr ? 'تسجيل دخول الإدارة' : 'Accès Administration'}
            </h1>
            <p className="text-xs text-slate-300">
              {isAr ? 'منطقة محمية - جوطية أكادير' : 'Espace sécurisé — Joutia Agadir'}
            </p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {currentUser && currentUser.role !== 'admin' && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-2">
              <p className="font-semibold">
                {isAr
                  ? `أنت مسجل الدخول حالياً كـ (${currentUser.email}) بدون صلاحيات الإدارة.`
                  : `Vous êtes connecté en tant que ${currentUser.email} (compte standard).`}
              </p>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 text-amber-800 hover:text-amber-950 font-bold underline cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isAr ? 'تسجيل الخروج' : 'Se déconnecter'}</span>
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? 'البريد الإلكتروني للمدير' : 'Email Administrateur'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? 'كلمة المرور' : 'Mot de passe'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full ps-9 pe-10 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-sm rounded-xl shadow-md shadow-emerald-700/20 transition-all cursor-pointer disabled:opacity-60"
            >
              {isLoading
                ? isAr
                  ? 'جاري التحقق...'
                  : 'Vérification...'
                : isAr
                ? 'دخول إلى لوحة الإدارة'
                : 'Accéder au Tableau de bord'}
            </button>
          </form>

          <button
            type="button"
            onClick={onBack}
            className="w-full py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isAr ? 'العودة إلى الرئيسية' : "Retour à l'accueil"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
