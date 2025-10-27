import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'en' | 'fr' | 'es' | 'ar';

type LanguageContextValue = {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

const translations: Record<Language, Record<string, string>> = {
  en: {
    'home': 'Home',
    'orders': 'My Orders',
    'favorites': 'Favorites',
    'profile': 'Profile',
    'search': 'Search',
    'cart': 'Cart',
    'categories': 'Categories',
    'vendors': 'Vendors',
    'add_to_cart': 'Add to Cart',
    'checkout': 'Checkout',
    'total': 'Total',
    'subtotal': 'Subtotal',
    'delivery_fee': 'Delivery Fee',
    'confirm_order': 'Confirm Order',
    'order_confirmed': 'Order Confirmed',
    'view_order': 'View Order',
    'track_order': 'Track Order',
    'rate_driver': 'Rate Driver',
    'settings': 'Settings',
    'language': 'Language',
    'notifications': 'Notifications',
    'about': 'About',
    'logout': 'Logout',
    'welcome': 'Welcome',
    'sign_in': 'Sign In',
    'sign_up': 'Sign Up',
    'email': 'Email',
    'phone': 'Phone',
    'password': 'Password',
    'forgot_password': 'Forgot Password?',
    'dont_have_account': "Don't have an account?",
    'already_have_account': 'Already have an account?',
    'select_role': 'Select Your Role',
    'student': 'Student',
    'rider': 'Rider',
    'coming_soon': 'Coming soon',
    'select_language': 'Select your preferred language',
    'lang_note': 'We\'re localizing menus and notifications for your preferred language.'
  },
  fr: {
    'home': 'Accueil',
    'orders': 'Mes Commandes',
    'favorites': 'Favoris',
    'profile': 'Profil',
    'search': 'Rechercher',
    'cart': 'Panier',
    'categories': 'Catégories',
    'vendors': 'Vendeurs',
    'add_to_cart': 'Ajouter au panier',
    'checkout': 'Passer la commande',
    'total': 'Total',
    'subtotal': 'Sous-total',
    'delivery_fee': 'Frais de livraison',
    'confirm_order': 'Confirmer la commande',
    'order_confirmed': 'Commande confirmée',
    'view_order': 'Voir la commande',
    'track_order': 'Suivre la commande',
    'rate_driver': 'Évaluer le chauffeur',
    'settings': 'Paramètres',
    'language': 'Langue',
    'notifications': 'Notifications',
    'about': 'À propos',
    'logout': 'Déconnexion',
    'welcome': 'Bienvenue',
    'sign_in': 'Se connecter',
    'sign_up': 'S\'inscrire',
    'email': 'E-mail',
    'phone': 'Téléphone',
    'password': 'Mot de passe',
    'forgot_password': 'Mot de passe oublié?',
    'dont_have_account': 'Pas de compte?',
    'already_have_account': 'Déjà un compte?',
    'select_role': 'Sélectionnez votre rôle',
    'student': 'Étudiant',
    'rider': 'Livreur',
    'coming_soon': 'Bientôt disponible',
    'select_language': 'Sélectionnez votre langue préférée',
    'lang_note': 'Nous localisons les menus et les notifications pour votre langue préférée.'
  },
  es: {
    'home': 'Inicio',
    'orders': 'Mis Pedidos',
    'favorites': 'Favoritos',
    'profile': 'Perfil',
    'search': 'Buscar',
    'cart': 'Carrito',
    'categories': 'Categorías',
    'vendors': 'Vendedores',
    'add_to_cart': 'Añadir al carrito',
    'checkout': 'Finalizar pedido',
    'total': 'Total',
    'subtotal': 'Subtotal',
    'delivery_fee': 'Gastos de envío',
    'confirm_order': 'Confirmar pedido',
    'order_confirmed': 'Pedido confirmado',
    'view_order': 'Ver pedido',
    'track_order': 'Rastrear pedido',
    'rate_driver': 'Calificar conductor',
    'settings': 'Configuración',
    'language': 'Idioma',
    'notifications': 'Notificaciones',
    'about': 'Acerca de',
    'logout': 'Cerrar sesión',
    'welcome': 'Bienvenido',
    'sign_in': 'Iniciar sesión',
    'sign_up': 'Registrarse',
    'email': 'Correo',
    'phone': 'Teléfono',
    'password': 'Contraseña',
    'forgot_password': '¿Olvidaste tu contraseña?',
    'dont_have_account': '¿No tienes una cuenta?',
    'already_have_account': '¿Ya tienes una cuenta?',
    'select_role': 'Selecciona tu rol',
    'student': 'Estudiante',
    'rider': 'Repartidor',
    'coming_soon': 'Próximamente',
    'select_language': 'Selecciona tu idioma preferido',
    'lang_note': 'Estamos localizando menús y notificaciones para tu idioma preferido.'
  },
  ar: {
    'home': 'الرئيسية',
    'orders': 'طلباتي',
    'favorites': 'المفضلة',
    'profile': 'الملف الشخصي',
    'search': 'بحث',
    'cart': 'السلة',
    'categories': 'الفئات',
    'vendors': 'البائعون',
    'add_to_cart': 'أضف إلى السلة',
    'checkout': 'إنهاء الطلب',
    'total': 'المجموع',
    'subtotal': 'المجموع الفرعي',
    'delivery_fee': 'رسوم التوصيل',
    'confirm_order': 'تأكيد الطلب',
    'order_confirmed': 'تم تأكيد الطلب',
    'view_order': 'عرض الطلب',
    'track_order': 'تتبع الطلب',
    'rate_driver': 'قيم السائق',
    'settings': 'الإعدادات',
    'language': 'اللغة',
    'notifications': 'الإشعارات',
    'about': 'حول',
    'logout': 'تسجيل الخروج',
    'welcome': 'مرحباً',
    'sign_in': 'تسجيل الدخول',
    'sign_up': 'إنشاء حساب',
    'email': 'البريد الإلكتروني',
    'phone': 'الهاتف',
    'password': 'كلمة المرور',
    'forgot_password': 'نسيت كلمة المرور؟',
    'dont_have_account': 'ليس لديك حساب؟',
    'already_have_account': 'لديك حساب بالفعل؟',
    'select_role': 'اختر دورك',
    'student': 'طالب',
    'rider': 'سائق التوصيل',
    'coming_soon': 'قريباً',
    'select_language': 'اختر لغتك المفضلة',
    'lang_note': 'نحن نترجم القوائم والإشعارات بلغتك المفضلة.'
  }
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const savedLang = await AsyncStorage.getItem('app_language');
      if (savedLang && ['en', 'fr', 'es', 'ar'].includes(savedLang)) {
        setLanguageState(savedLang as Language);
      }
    } catch (error) {
      console.error('Failed to load language:', error);
    } finally {
      setLoading(false);
    }
  };

  const setLanguage = async (lang: Language) => {
    try {
      await AsyncStorage.setItem('app_language', lang);
      setLanguageState(lang);
    } catch (error) {
      console.error('Failed to save language:', error);
    }
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  const value = useMemo(() => ({
    language,
    setLanguage,
    t
  }), [language]);

  if (loading) return null;

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

