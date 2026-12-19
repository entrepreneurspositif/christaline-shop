'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Lock, 
  Key, 
  CreditCard, 
  Clock, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Check, 
  Save, 
  LogOut, 
  Calendar, 
  DollarSign, 
  ExternalLink,
  ChevronRight,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
  XCircle,
  Eye,
  EyeOff,
  UserCheck,
  Send,
  MessageSquare,
  Crown,
  ShoppingBag
} from 'lucide-react';
import { AdminSubscriptionData } from '@/lib/subscription';
import { setClientAuth } from '@/lib/authClient';

export default function SuperAdminPage() {
  const [masterPassword, setMasterPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  // Données de souscription
  const [subscription, setSubscription] = useState<AdminSubscriptionData & { isExpired?: boolean; daysRemaining?: number } | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Formulaire configuration
  const [feeInput, setFeeInput] = useState<number>(15000);
  const [durationDaysInput, setDurationDaysInput] = useState<number>(30);
  const [shopIdInput, setShopIdInput] = useState('');
  const [apiTokenInput, setApiTokenInput] = useState('');
  const [modeInput, setModeInput] = useState<'LIVE' | 'SANDBOX'>('SANDBOX');
  const [newMasterPasswordInput, setNewMasterPasswordInput] = useState('');
  const [telegramChatIdInput, setTelegramChatIdInput] = useState('');
  const [telegramBotTokenInput, setTelegramBotTokenInput] = useState('');
  const [sendingTelegram, setSendingTelegram] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [testingFeexPay, setTestingFeexPay] = useState(false);
  const [feexpayTestResult, setFeexpayTestResult] = useState<{
    success: boolean;
    message: string;
    shopName?: string;
  } | null>(null);

  // UI state
  const [copiedPass, setCopiedPass] = useState(false);
  const [copiedVercelEnv, setCopiedVercelEnv] = useState(false);
  const [showCurrentPass, setShowCurrentPass] = useState(true);

  // Boutiques SaaS (Multi-tenant)
  const [tenants, setTenants] = useState<any[]>([]);
  const [loadingTenants, setLoadingTenants] = useState(false);

  // Vérification session
  useEffect(() => {
    const savedPass = sessionStorage.getItem('cs_super_admin_pass');
    if (savedPass) {
      setMasterPassword(savedPass);
      loadSuperAdminData(savedPass);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);

    try {
      const res = await fetch('/api/super-admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: masterPassword.trim() })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Mot de passe incorrect');
      }

      setIsAuthenticated(true);
      sessionStorage.setItem('cs_super_admin_pass', masterPassword.trim());
      setClientAuth('super-admin', true);
      await loadSuperAdminData(masterPassword.trim());
    } catch (err: any) {
      setAuthError(err.message || 'Erreur authentification');
    } finally {
      setLoading(false);
    }
  };

  const loadSuperAdminData = async (pass: string) => {
    try {
      setLoading(true);
      const res = await fetch('/api/super-admin/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ masterPassword: pass })
      });

      const data = await res.json();
      if (data.success && data.subscription) {
        setIsAuthenticated(true);
        setSubscription(data.subscription);
        const sub = data.subscription;

        let curFee = sub.monthlyFeeCFA;
        let curDuration = sub.subscriptionDurationDays || 30;
        let curShopId = sub.feexpayConfig?.shopId || '';
        let curToken = sub.feexpayConfig?.apiToken || '';
        let curMode = sub.feexpayConfig?.mode || 'SANDBOX';
        let curChatId = sub.adminTelegramChatId || '';
        let curBotToken = sub.adminTelegramBotToken || '';

        // Récupérer depuis localStorage si non initialisé ou si MongoDB n'est pas connecté
        try {
          const cached = localStorage.getItem('cs_super_admin_saved_config');
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed.fee) {
              if (!(sub as any)?.mongoConnected) {
                curFee = parsed.fee;
                if (Number(parsed.fee) !== Number(sub.monthlyFeeCFA)) {
                  fetch('/api/super-admin/update', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      masterPassword: pass,
                      monthlyFeeCFA: Number(parsed.fee),
                      subscriptionDurationDays: Number(parsed.durationDays || curDuration)
                    })
                  }).catch(() => {});
                }
              } else if (!curFee) {
                curFee = parsed.fee;
              }
            }

            if (parsed.durationDays) {
              if (!(sub as any)?.mongoConnected) {
                curDuration = parsed.durationDays;
              } else if (!sub.subscriptionDurationDays) {
                curDuration = parsed.durationDays;
              }
            }

            if (!curShopId && parsed.shopId) curShopId = parsed.shopId;
            if (!curToken && parsed.apiToken) curToken = parsed.apiToken;
            if (parsed.mode && !sub.feexpayConfig?.shopId) curMode = parsed.mode;
            if (!curChatId && parsed.chatId) curChatId = parsed.chatId;
            if (!curBotToken && parsed.botToken) curBotToken = parsed.botToken;
          }
        } catch (e) {
          // ignore
        }

        setFeeInput(curFee || 15000);
        setDurationDaysInput(curDuration || 30);
        setShopIdInput(curShopId);
        setApiTokenInput(curToken);
        setModeInput(curMode);
        setTelegramChatIdInput(curChatId);
        setTelegramBotTokenInput(curBotToken);

        await fetchTenants(pass);
      } else {
        sessionStorage.removeItem('cs_super_admin_pass');
        setClientAuth('none');
        setIsAuthenticated(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTenants = async (pass: string) => {
    try {
      setLoadingTenants(true);
      const res = await fetch('/api/saas/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ masterPassword: pass })
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.tenants)) {
        setTenants(data.tenants);
      }
    } catch {
      // ignore
    } finally {
      setLoadingTenants(false);
    }
  };

  const handleTenantAction = async (
    action:
      | 'extend_tenant'
      | 'suspend_tenant'
      | 'activate_tenant'
      | 'delete_tenant'
      | 'change_tier'
      | 'reset_password'
      | 'toggle_maintenance',
    tenantId: string,
    tenantName: string,
    extra?: Record<string, any>
  ) => {
    if (action === 'delete_tenant' && !confirm(`Supprimer définitivement la boutique "${tenantName}" ?`)) return;
    if (action === 'suspend_tenant' && !confirm(`Suspendre l'accès de "${tenantName}" ?`)) return;
    if (action === 'reset_password' && !confirm(`Générer un nouveau code d'accès Admin pour "${tenantName}" ?`)) return;

    setActionSuccess(null);
    setActionError(null);
    try {
      const res = await fetch('/api/saas/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          masterPassword,
          action,
          tenantId,
          days: 30,
          ...(extra || {})
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Erreur action boutique');
      setActionSuccess(data.message);
      await fetchTenants(masterPassword);
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setActionError(err.message || 'Erreur action boutique');
      setTimeout(() => setActionError(null), 4000);
    }
  };

  const handleTestFeexPay = async () => {
    if (!shopIdInput.trim() || !apiTokenInput.trim()) {
      alert('Veuillez saisir le Shop ID et le Token FeexPay avant de lancer le test.');
      return;
    }
    setTestingFeexPay(true);
    setFeexpayTestResult(null);
    try {
      const res = await fetch('/api/super-admin/test-feexpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          masterPassword,
          shopId: shopIdInput.trim(),
          apiToken: apiTokenInput.trim()
        })
      });
      const data = await res.json();
      setFeexpayTestResult({
        success: !!data.success,
        message: data.message || data.error || (data.success ? 'Connexion réussie' : 'Test échoué'),
        shopName: data.shopName
      });
    } catch (err: any) {
      setFeexpayTestResult({
        success: false,
        message: err.message || 'Erreur lors du test de connexion FeexPay'
      });
    } finally {
      setTestingFeexPay(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    sessionStorage.removeItem('cs_super_admin_pass');
    setClientAuth('none');
    setIsAuthenticated(false);
    setMasterPassword('');
    setSubscription(null);
  };

  const copyPassword = (pass: string) => {
    navigator.clipboard.writeText(pass);
    setCopiedPass(true);
    setTimeout(() => setCopiedPass(false), 2500);
  };

  // Actions manuelles
  const triggerAction = async (
    action: 'generate_password' | 'extend_days' | 'revoke_access', 
    days = 30,
    grantFreeDays = false
  ) => {
    let confirmMsg = '';
    if (action === 'revoke_access') {
      confirmMsg = "Voulez-vous vraiment bloquer l'accès administrateur immédiatement ? L'admin devra régler sa cotisation sur FeexPay pour continuer.";
    } else if (action === 'generate_password') {
      if (grantFreeDays) {
        confirmMsg = `Générer un nouveau mot de passe Admin et lui offrir ${days} jours d'accès gratuit (sans paiement) ?`;
      } else {
        confirmMsg = "Générer un nouveau mot de passe Admin ? L'accès sera VERROUILLÉ : l'administrateur devra obligatoirement payer sur FeexPay pour débloquer son tableau de bord.";
      }
    } else {
      confirmMsg = `Prolonger l'accès du mot de passe actuel de ${days} jours gratuitement ?`;
    }

    if (!confirm(confirmMsg)) return;

    setActionSuccess(null);
    setActionError(null);

    try {
      const res = await fetch('/api/super-admin/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          masterPassword,
          action,
          days,
          grantFreeDays
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erreur lors de l’action');
      }

      setActionSuccess(data.message);
      await loadSuperAdminData(masterPassword);
      setTimeout(() => setActionSuccess(null), 5000);
    } catch (err: any) {
      setActionError(err.message || 'Une erreur est survenue');
      setTimeout(() => setActionError(null), 5000);
    }
  };

  const sendCurrentPasswordTelegram = async () => {
    setSendingTelegram(true);
    setActionSuccess(null);
    setActionError(null);
    try {
      const res = await fetch('/api/super-admin/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          masterPassword,
          action: 'send_telegram_password'
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erreur lors de l’envoi');
      }
      setActionSuccess(data.message || 'Mot de passe envoyé avec succès sur Telegram !');
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setActionError(err.message || 'Erreur lors de l’envoi');
      setTimeout(() => setActionError(null), 4000);
    } finally {
      setSendingTelegram(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setActionSuccess(null);
    setActionError(null);

    try {
      const res = await fetch('/api/super-admin/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          masterPassword,
          monthlyFeeCFA: Number(feeInput),
          subscriptionDurationDays: Number(durationDaysInput),
          feexpayConfig: {
            enabled: true,
            shopId: shopIdInput.trim(),
            apiToken: apiTokenInput.trim(),
            mode: modeInput
          },
          newMasterPassword: newMasterPasswordInput.trim() || undefined,
          adminTelegramChatId: telegramChatIdInput.trim(),
          adminTelegramBotToken: telegramBotTokenInput.trim()
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erreur lors de la sauvegarde');
      }

      if (data.subscription) {
        setSubscription(data.subscription);
        if (data.subscription.monthlyFeeCFA) setFeeInput(data.subscription.monthlyFeeCFA);
        if (data.subscription.subscriptionDurationDays) setDurationDaysInput(data.subscription.subscriptionDurationDays);
        if (data.subscription.feexpayConfig?.shopId !== undefined) setShopIdInput(data.subscription.feexpayConfig.shopId);
        if (data.subscription.feexpayConfig?.apiToken !== undefined) setApiTokenInput(data.subscription.feexpayConfig.apiToken);
        if (data.subscription.feexpayConfig?.mode) setModeInput(data.subscription.feexpayConfig.mode);
        if (data.subscription.adminTelegramChatId !== undefined) setTelegramChatIdInput(data.subscription.adminTelegramChatId);
        if (data.subscription.adminTelegramBotToken !== undefined) setTelegramBotTokenInput(data.subscription.adminTelegramBotToken);
      }

      if (newMasterPasswordInput.trim()) {
        const nextPass = newMasterPasswordInput.trim();
        setMasterPassword(nextPass);
        sessionStorage.setItem('cs_super_admin_pass', nextPass);
        setNewMasterPasswordInput('');
      }

      // Sauvegarde dans localStorage comme sécurité client
      try {
        localStorage.setItem('cs_super_admin_saved_config', JSON.stringify({
          fee: Number(feeInput),
          durationDays: Number(durationDaysInput),
          shopId: shopIdInput.trim(),
          apiToken: apiTokenInput.trim(),
          mode: modeInput,
          chatId: telegramChatIdInput.trim(),
          botToken: telegramBotTokenInput.trim()
        }));
      } catch (e) {
        // ignore
      }

      setActionSuccess('Paramètres FeexPay & Tarif mensuel enregistrés et appliqués avec succès !');
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setActionError(err.message || 'Erreur sauvegarde');
      setTimeout(() => setActionError(null), 4000);
    } finally {
      setSavingConfig(false);
    }
  };

  // ÉCRAN DE VERROUILLAGE / AUTHENTIFICATION SUPER ADMIN
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-stone-900 border border-stone-800 rounded-3xl p-8 shadow-2xl space-y-6 text-stone-100 animate-fade-in">
          
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-600 to-purple-700 flex items-center justify-center mx-auto shadow-lg shadow-rose-900/40">
              <ShieldCheck className="w-9 h-9 text-white" />
            </div>
            <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase font-black">
              Espace Super Administrateur
            </span>
            <h1 className="text-2xl font-black font-serif text-white">
              KargoSpace SaaS
            </h1>
            <p className="text-xs text-stone-400">
              Contrôle des abonnements mensuels admin et passerelle FeexPay
            </p>
          </div>

          {authError && (
            <div className="p-3.5 bg-rose-950/80 border border-rose-800 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                Clé Maître / Mot de passe Super Admin
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="Mot de passe Super Admin..."
                  value={masterPassword}
                  onChange={(e) => setMasterPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:border-amber-500 outline-hidden font-mono"
                />
                <Lock className="w-4 h-4 text-stone-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-rose-600 to-purple-600 hover:from-amber-600 hover:to-purple-700 text-white font-black text-sm shadow-md shadow-rose-900/50 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Key className="w-4 h-4" />}
              <span>Déverrouiller le Super Admin</span>
            </button>
          </form>

          <div className="pt-4 border-t border-stone-800 text-center">
            <Link href="/" className="text-xs text-stone-500 hover:text-stone-300 transition-colors">
              ← Retour à la boutique
            </Link>
          </div>

        </div>
      </div>
    );
  }

  const totalCollectedCFA = (subscription?.paymentHistory || [])
    .filter(p => p.status === 'SUCCESS')
    .reduce((acc, p) => acc + (p.amountCFA || 0), 0);

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 pb-16">
      
      {/* HEADER SUPER ADMIN */}
      <header className="sticky top-0 z-40 bg-stone-900/90 backdrop-blur-md border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-600 flex items-center justify-center text-white shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-black text-white text-lg">
                  SUPER ADMIN
                </span>
                <span className="text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-bold">
                  Christaline Shop
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                Gestion des accès mensuels & passerelle de paiement FeexPay
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-800 text-stone-300 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Maintenance centralisée</span>
            </span>

            <button
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-xl border border-stone-800 hover:bg-rose-950/50 hover:text-rose-400 text-stone-400 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Quitter</span>
            </button>
          </div>

        </div>
      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* ALERTES RETOUR ACTION */}
        {actionSuccess && (
          <div className="p-4 bg-emerald-950/80 border border-emerald-800 rounded-2xl text-emerald-300 text-xs font-bold flex items-center gap-2.5 shadow-lg animate-fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {actionError && (
          <div className="p-4 bg-rose-950/80 border border-rose-800 rounded-2xl text-rose-300 text-xs font-bold flex items-center gap-2.5 shadow-lg animate-fade-in">
            <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* CONSOLE SAAS MULTI-BOUTIQUES */}
        <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-5 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                  Boutiques SaaS Inscrites ({tenants.length})
                </span>
                <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full font-bold">
                  {tenants.filter(t => !t.statusInfo?.isExpired).length} Actives
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-1">
                Gérez les espaces commerçants, prolongez les essais ou suspendez les abonnements impayés.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/creer-boutique"
                target="_blank"
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black transition-colors"
              >
                + Nouvelle Boutique
              </Link>
              <button
                type="button"
                onClick={() => fetchTenants(masterPassword)}
                disabled={loadingTenants}
                className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 cursor-pointer"
                title="Actualiser la liste"
              >
                <RefreshCw className={`w-4 h-4 ${loadingTenants ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tenants.map((t) => {
              const st = t.statusInfo || {};
              const badgeClass = st.effectiveStatus === 'suspended'
                ? 'bg-rose-950 text-rose-300 border-rose-800'
                : st.effectiveStatus === 'expired'
                  ? 'bg-red-950 text-red-300 border-red-800'
                  : st.effectiveStatus === 'trial'
                    ? 'bg-sky-950 text-sky-300 border-sky-800'
                    : 'bg-emerald-950 text-emerald-300 border-emerald-800';
              const badgeLabel = st.effectiveStatus === 'suspended'
                ? 'SUSPENDU'
                : st.effectiveStatus === 'expired'
                  ? 'EXPIRÉ'
                  : st.effectiveStatus === 'trial'
                    ? `ESSAI (${st.daysRemaining}j)`
                    : `ACTIF (${st.daysRemaining}j)`;

              return (
                <div key={t.id} className="bg-stone-950/80 border border-stone-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-white text-sm">{t.name}</div>
                        <div className="text-[11px] font-mono text-amber-400">/s/{t.slug}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${badgeClass}`}>
                        {badgeLabel}
                      </span>
                    </div>

                    <div className="text-[11px] text-stone-400 space-y-0.5">
                      <div>
                        Formule :{' '}
                        <strong className={t.planTier === 'agence' ? 'text-amber-300' : 'text-emerald-300'}>
                          {t.planTier === 'agence' ? 'Agence / Transitaire' : 'Abonnement Pro'} ({(t.monthlyFeeCFA || (t.planTier === 'agence' ? 15000 : 5000)).toLocaleString('fr-FR')} F/mois)
                        </strong>
                      </div>
                      {t.maintenanceMode && (
                        <div className="text-amber-400 font-bold">⚠ Mode maintenance actif</div>
                      )}
                      <div>Gérant : <strong className="text-stone-200">{t.ownerName}</strong></div>
                      <div>Tél : <span className="font-mono text-stone-300">{t.ownerPhone}</span></div>
                      <div>Code : <code className="text-amber-300 bg-stone-900 px-1.5 py-0.5 rounded">{t.adminPassword}</code></div>
                      <div>Expire : <span className="text-stone-300">{new Date(t.subscriptionExpiresAt).toLocaleDateString('fr-FR')}</span></div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-stone-800">
                    <Link
                      href={`/s/${t.slug}`}
                      target="_blank"
                      className="px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-[10px] font-bold"
                    >
                      Vitrine ↗
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleTenantAction('extend_tenant', t.id, t.name)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 text-[10px] font-bold cursor-pointer"
                    >
                      +30j
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTenantAction('change_tier', t.id, t.name, { planTier: t.planTier === 'agence' ? 'pro' : 'agence' })}
                      className="px-2.5 py-1.5 rounded-lg bg-purple-950 hover:bg-purple-900 text-purple-300 border border-purple-800 text-[10px] font-bold cursor-pointer"
                      title="Basculer entre Abonnement Pro (5 000 F) et Agence / Transitaire (15 000 F)"
                    >
                      {t.planTier === 'agence' ? 'Passer Pro' : 'Passer Agence'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTenantAction('reset_password', t.id, t.name)}
                      className="px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-amber-300 border border-stone-700 text-[10px] font-bold cursor-pointer"
                    >
                      Nouveau Code
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTenantAction('toggle_maintenance', t.id, t.name)}
                      className="px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-700 text-[10px] font-bold cursor-pointer"
                    >
                      {t.maintenanceMode ? 'Fin Maint.' : 'Maintenance'}
                    </button>
                    {st.isSuspended ? (
                      <button
                        type="button"
                        onClick={() => handleTenantAction('activate_tenant', t.id, t.name)}
                        className="px-2.5 py-1.5 rounded-lg bg-sky-950 hover:bg-sky-900 text-sky-300 border border-sky-800 text-[10px] font-bold cursor-pointer"
                      >
                        Réactiver
                      </button>
                    ) : t.id !== 'christaline' && (
                      <button
                        type="button"
                        onClick={() => handleTenantAction('suspend_tenant', t.id, t.name)}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-950 hover:bg-amber-900 text-amber-300 border border-amber-800 text-[10px] font-bold cursor-pointer"
                      >
                        Suspendre
                      </button>
                    )}
                    {t.id !== 'christaline' && (
                      <button
                        type="button"
                        onClick={() => handleTenantAction('delete_tenant', t.id, t.name)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800 text-[10px] font-bold cursor-pointer"
                      >
                        Supprimer
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* STATUT SYSTEME FEEXPAY & MONGO */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-stone-900 border border-stone-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`w-3 h-3 rounded-full ${subscription?.feexpayConfig?.shopId && subscription?.feexpayConfig?.apiToken ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-amber-500'}`} />
              <div>
                <span className="font-bold text-white block">Passerelle FeexPay</span>
                <span className="text-[11px] text-stone-400">
                  {subscription?.feexpayConfig?.shopId && subscription?.feexpayConfig?.apiToken 
                    ? `Configurée (${subscription.feexpayConfig.mode === 'LIVE' ? '🚀 Mode Réel LIVE' : '🧪 Mode SANDBOX'})` 
                    : 'Non configurée (Shop ID ou Token manquant)'}
                </span>
              </div>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${subscription?.feexpayConfig?.shopId && subscription?.feexpayConfig?.apiToken ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-amber-950 text-amber-300 border border-amber-800'}`}>
              {subscription?.feexpayConfig?.shopId && subscription?.feexpayConfig?.apiToken ? 'Opérationnelle' : 'À configurer'}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-stone-900 border border-stone-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`w-3 h-3 rounded-full ${(subscription as any)?.mongoConnected ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-sky-500'}`} />
              <div>
                <span className="font-bold text-white block">Persistance des Données</span>
                <span className="text-[11px] text-stone-400">
                  {(subscription as any)?.mongoConnected 
                    ? 'MongoDB Atlas connecté en direct' 
                    : 'Stockage persistant actif (Fichier local & /tmp)'}
                </span>
              </div>
            </div>
            <a
              href="https://cloud.mongodb.com/v2/6ac478b0e319c56481b102a2#/security/network/accessList"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-bold text-amber-400 hover:text-amber-300 underline flex items-center gap-1 shrink-0"
              title="Autoriser 0.0.0.0/0 dans MongoDB Atlas Network Access"
            >
              <span>Accès Atlas</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* 4 KPIS EN CARTOUCHES */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* KPI 1 : STATUT ABONNEMENT */}
          <div className={`p-5 rounded-3xl border shadow-lg ${
            subscription?.isExpired 
              ? 'bg-rose-950/30 border-rose-800/80' 
              : 'bg-emerald-950/30 border-emerald-800/80'
          }`}>
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-400">
              <span>Statut Abonnement</span>
              {subscription?.isExpired ? (
                <XCircle className="w-4 h-4 text-rose-400" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              )}
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className={`text-2xl font-black ${subscription?.isExpired ? 'text-rose-400' : 'text-emerald-400'}`}>
                {subscription?.isExpired ? 'EXPIRÉ' : 'ACTIF'}
              </span>
              <span className="text-xs text-stone-400 font-mono">
                ({subscription?.daysRemaining || 0} jours)
              </span>
            </div>
            <p className="text-[11px] text-stone-400 mt-1">
              Expire le : <strong>{subscription ? new Date(subscription.passwordExpiresAt).toLocaleDateString('fr-FR') : '-'}</strong>
            </p>
          </div>

          {/* KPI 2 : MOT DE PASSE ADMIN EN CLAIR */}
          <div className="p-5 rounded-3xl bg-stone-900 border border-stone-800 shadow-lg space-y-1">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-400">
              <span>Mot de passe Admin Actuel</span>
              <button
                type="button"
                onClick={() => setShowCurrentPass(!showCurrentPass)}
                className="text-stone-400 hover:text-stone-200 cursor-pointer"
              >
                {showCurrentPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="font-mono text-xl font-black text-amber-400 tracking-wider">
                {showCurrentPass ? subscription?.activeAdminPassword : '••••••••••••'}
              </div>
              <button
                type="button"
                onClick={() => copyPassword(subscription?.activeAdminPassword || '')}
                className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
                title="Copier le mot de passe"
              >
                {copiedPass ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[10px] text-stone-500">
              Généré chaque {subscription?.subscriptionDurationDays || 30} jours après paiement FeexPay
            </p>
          </div>

          {/* KPI 3 : TARIF & DURÉE DÉFINIS */}
          <div className="p-5 rounded-3xl bg-stone-900 border border-stone-800 shadow-lg">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-400">
              <span>Tarif & Durée FeexPay</span>
              <DollarSign className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-black font-mono text-white">
                {(subscription?.monthlyFeeCFA || 15000).toLocaleString('fr-FR')}
              </span>
              <span className="text-xs font-bold text-amber-400">
                FCFA / {subscription?.subscriptionDurationDays || 30}j
              </span>
            </div>
            <p className="text-[11px] text-stone-400 mt-1">
              Validité : <strong>{subscription?.subscriptionDurationDays || 30} jours</strong> par renouvellement
            </p>
          </div>

          {/* KPI 4 : TOTAL ENCAISSÉ VIA FEEXPAY */}
          <div className="p-5 rounded-3xl bg-stone-900 border border-stone-800 shadow-lg">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-400">
              <span>Total Cotisations Encaissées</span>
              <TrendingUp className="w-4 h-4 text-purple-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-black font-mono text-purple-400">
                {totalCollectedCFA.toLocaleString('fr-FR')}
              </span>
              <span className="text-xs font-bold text-stone-400">FCFA</span>
            </div>
            <p className="text-[11px] text-stone-400 mt-1">
              Sur {subscription?.paymentHistory?.length || 0} transaction(s) enregistrée(s)
            </p>
          </div>

        </div>

        {/* SECTION 1 : ACTIONS D'URGENCE & PILOTAGE MANUEL */}
        <div className="p-6 rounded-3xl bg-stone-900 border border-stone-800 shadow-lg space-y-4">
          <div className="flex items-center gap-2.5 border-b border-stone-800 pb-3">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-black text-white font-serif">
              Actions Manuelles du Super Admin (Contrôle Direct)
            </h2>
          </div>

          <p className="text-xs text-stone-400">
            En tant que Super Admin, vous pouvez forcer la génération d'un nouveau mot de passe, accorder un mois gratuit, ou révoquer immédiatement l'accès d'un clic :
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 pt-1">
            {/* 1. NOUVEAU CODE AVEC PAIEMENT OBLIGATOIRE (PAR DÉFAUT) */}
            <button
              type="button"
              onClick={() => triggerAction('generate_password', durationDaysInput || 30, false)}
              className="p-4 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold text-xs flex flex-col gap-1 text-left transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5 font-black text-amber-200">
                <Key className="w-4 h-4 text-amber-400" />
                <span>Générer Clé Admin (Paiement Requis 🔒)</span>
              </span>
              <span className="text-[11px] text-stone-400 font-normal">
                Crée une clé admin verrouillée : l'admin <strong>doit payer via FeexPay</strong> pour entrer dans le tableau de bord
              </span>
            </button>

            {/* 2. NOUVEAU CODE AVEC ACCÈS GRATUIT OFFERT */}
            <button
              type="button"
              onClick={() => triggerAction('generate_password', durationDaysInput || 30, true)}
              className="p-4 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex flex-col gap-1 text-left transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5 font-black text-emerald-200">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Offrir Clé Gratuite (+{durationDaysInput || 30}j 🎁)</span>
              </span>
              <span className="text-[11px] text-stone-400 font-normal">
                Crée une nouvelle clé et accorde {durationDaysInput || 30} jours d'accès direct sans aucun paiement
              </span>
            </button>

            {/* 3. PROLONGER LA CLÉ ACTUELLE */}
            <button
              type="button"
              onClick={() => triggerAction('extend_days', durationDaysInput || 30)}
              className="p-4 rounded-2xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-teal-300 font-bold text-xs flex flex-col gap-1 text-left transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5 font-black text-teal-200">
                <Calendar className="w-4 h-4 text-teal-400" />
                <span>Prolonger Clé Actuelle (+{durationDaysInput || 30}j)</span>
              </span>
              <span className="text-[11px] text-stone-400 font-normal">
                Conserve le mot de passe actuel et repousse l'expiration de {durationDaysInput || 30} jours
              </span>
            </button>

            {/* 4. BLOQUER / RÉVOQUER IMMÉDIATEMENT */}
            <button
              type="button"
              onClick={() => triggerAction('revoke_access')}
              className="p-4 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-bold text-xs flex flex-col gap-1 text-left transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5 font-black text-rose-200">
                <XCircle className="w-4 h-4 text-rose-400" />
                <span>Bloquer l'Accès Immédiatement ⛔</span>
              </span>
              <span className="text-[11px] text-stone-400 font-normal">
                Verrouille l'espace admin d'un coup : oblige l'admin à régler sur FeexPay
              </span>
            </button>

            {/* 5. ENVOI TELEGRAM */}
            <button
              type="button"
              disabled={sendingTelegram}
              onClick={sendCurrentPasswordTelegram}
              className="p-4 rounded-2xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 font-bold text-xs flex flex-col gap-1 text-left transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5 font-black text-sky-200">
                {sendingTelegram ? <RefreshCw className="w-4 h-4 animate-spin text-sky-400" /> : <Send className="w-4 h-4 text-sky-400" />}
                <span>Envoyer sur Telegram 📲</span>
              </span>
              <span className="text-[11px] text-stone-400 font-normal">
                Transmet le code actif et son statut (Payé ou En attente) sur le compte Telegram
              </span>
            </button>
          </div>
        </div>

        {/* SECTION 2 : CONFIGURATION DU TARIF ET DE FEEXPAY */}
        <form onSubmit={handleSaveSettings} className="p-6 sm:p-8 rounded-3xl bg-stone-900 border border-stone-800 shadow-lg space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600/30 text-purple-400 border border-purple-500/40 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-white font-serif">
                  Configuration Passerelle FeexPay & Tarif Mensuel
                </h2>
                <p className="text-xs text-stone-400">
                  Définissez la somme à payer chaque mois et vos identifiants FeexPay Bénin
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold text-stone-400">Mode Passerelle :</span>
              <div className="inline-flex rounded-xl p-1 bg-stone-800 border border-stone-700">
                <button
                  type="button"
                  onClick={() => setModeInput('SANDBOX')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    modeInput === 'SANDBOX'
                      ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/30'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  🧪 SANDBOX (Test)
                </button>
                <button
                  type="button"
                  onClick={() => setModeInput('LIVE')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    modeInput === 'LIVE'
                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30 ring-2 ring-emerald-400/40'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  🚀 LIVE (Réel)
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Montant mensuel à payer */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center justify-between">
                <span>Montant de la cotisation (FCFA) *</span>
                <span className="text-xs font-mono font-black text-amber-400">
                  {feeInput ? Number(feeInput).toLocaleString('fr-FR') : '0'} FCFA
                </span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  required
                  min={100}
                  step="any"
                  placeholder="Ex: 1000, 5000, 15000"
                  value={feeInput}
                  onChange={(e) => setFeeInput(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-xl bg-stone-800 border border-stone-700 text-amber-400 font-mono font-bold text-base focus:border-amber-500 outline-hidden"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">
                  FCFA / cycle
                </span>
              </div>

              {/* Raccourcis de montants rapides */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {[
                  { label: '1 000 F', val: 1000 },
                  { label: '1 500 F', val: 1500 },
                  { label: '2 000 F', val: 2000 },
                  { label: '5 000 F', val: 5000 },
                  { label: '10 000 F', val: 10000 },
                  { label: '15 000 F', val: 15000 },
                  { label: '20 000 F', val: 20000 },
                ].map(p => (
                  <button
                    key={p.val}
                    type="button"
                    onClick={() => setFeeInput(p.val)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                      Number(feeInput) === p.val
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/60 ring-1 ring-amber-500/40'
                        : 'bg-stone-800 text-stone-400 border-stone-700 hover:text-stone-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <p className="text-[11px] text-stone-500">
                Montant exact Mobile Money (MTN, Moov, Celtiis) réglé par l'administrateur.
              </p>
            </div>

            {/* Durée de l'abonnement en jours */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center justify-between">
                <span>Durée de l'abonnement (Nombre de jours) *</span>
                <span className="text-xs font-mono font-black text-amber-400">{durationDaysInput} Jours</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  required
                  min={1}
                  max={3650}
                  placeholder="Ex: 30"
                  value={durationDaysInput}
                  onChange={(e) => setDurationDaysInput(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-xl bg-stone-800 border border-stone-700 text-amber-400 font-mono font-bold text-base focus:border-amber-500 outline-hidden"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">
                  Jours par cycle
                </span>
              </div>

              {/* Raccourcis de sélection rapide */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {[
                  { label: '7 jours (1 sem.)', val: 7 },
                  { label: '14 jours (2 sem.)', val: 14 },
                  { label: '30 jours (1 mois)', val: 30 },
                  { label: '60 jours (2 mois)', val: 60 },
                  { label: '90 jours (3 mois)', val: 90 },
                  { label: '365 jours (1 an)', val: 365 },
                ].map(p => (
                  <button
                    key={p.val}
                    type="button"
                    onClick={() => setDurationDaysInput(p.val)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                      durationDaysInput === p.val
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/60 ring-1 ring-amber-500/40'
                        : 'bg-stone-800 text-stone-400 border-stone-700 hover:text-stone-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-stone-500">
                Chaque paiement ou prolongation prolongera l'accès de ce nombre précis de jours.
              </p>
            </div>

            {/* FeexPay Shop ID */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center justify-between">
                <span>FeexPay Shop ID / Token</span>
                <span className="text-[10px] text-stone-500 font-normal">Créé sur feexpay.me</span>
              </label>
              <input
                type="text"
                placeholder="Ex: 64f19b10..."
                value={shopIdInput}
                onChange={(e) => setShopIdInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-stone-800 border border-stone-700 text-stone-200 font-mono text-xs focus:border-amber-500 outline-hidden"
              />
              <p className="text-[11px] text-stone-500">
                Votre identifiant de boutique fourni dans votre tableau de bord FeexPay.
              </p>
            </div>

            {/* FeexPay API Secret Token */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center justify-between">
                <span>FeexPay API Secret Key / Token</span>
                <span className="text-[10px] text-stone-500 font-normal">Clé privée API</span>
              </label>
              <input
                type="password"
                placeholder="Ex: fp_sec_..."
                value={apiTokenInput}
                onChange={(e) => setApiTokenInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-stone-800 border border-stone-700 text-stone-200 font-mono text-xs focus:border-amber-500 outline-hidden"
              />
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={testingFeexPay}
                  onClick={handleTestFeexPay}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {testingFeexPay ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-400" />}
                  <span>Tester la connexion FeexPay</span>
                </button>
                <span className="text-[10px] text-stone-500">Vérifie vos clés en direct</span>
              </div>
            </div>

            {/* Résultat du test FeexPay */}
            {feexpayTestResult && (
              <div className={`col-span-1 md:col-span-2 p-3.5 rounded-xl border text-xs font-medium flex items-start gap-2.5 ${
                feexpayTestResult.success
                  ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                  : 'bg-amber-950/60 border-amber-700 text-amber-200'
              }`}>
                {feexpayTestResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <div className="font-bold">{feexpayTestResult.message}</div>
                  {feexpayTestResult.shopName && (
                    <div className="text-[11px] text-emerald-300">Boutique active : <strong>{feexpayTestResult.shopName}</strong></div>
                  )}
                </div>
              </div>
            )}
            {/* Chat ID Telegram de l'Admin pour la transmission du mot de passe */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center justify-between">
                <span>Chat ID Telegram de l'Administrateur</span>
                <span className="text-[10px] text-sky-400 font-normal">Reçoit le mot de passe mensuel</span>
              </label>
              <input
                type="text"
                placeholder="Ex: 123456789 ou @pseudo"
                value={telegramChatIdInput}
                onChange={(e) => setTelegramChatIdInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-stone-800 border border-stone-700 text-sky-300 font-mono text-xs focus:border-sky-500 outline-hidden"
              />
              <p className="text-[11px] text-stone-500">
                Le nouveau mot de passe généré (après paiement ou régénération) sera envoyé sur ce compte Telegram. (Si vide, utilise le Chat ID configuré sur la boutique).
              </p>
            </div>

            {/* Token Bot Telegram spécifique (Optionnel) */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center justify-between">
                <span>Token Bot Telegram (Optionnel)</span>
                <span className="text-[10px] text-stone-500 font-normal">Par défaut : Bot de la boutique</span>
              </label>
              <input
                type="password"
                placeholder="Laisser vide pour utiliser le bot principal de la boutique..."
                value={telegramBotTokenInput}
                onChange={(e) => setTelegramBotTokenInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-stone-800 border border-stone-700 text-stone-200 font-mono text-xs focus:border-amber-500 outline-hidden"
              />
              <p className="text-[11px] text-stone-500">
                Laissez vide si vous utilisez déjà le Bot Telegram configuré dans la boutique.
              </p>
            </div>

            {/* Changer le mot de passe Super Admin */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider">
                Modifier le mot de passe Super Admin (Optionnel)
              </label>
              <input
                type="password"
                placeholder="Laisser vide pour ne pas changer..."
                value={newMasterPasswordInput}
                onChange={(e) => setNewMasterPasswordInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-stone-800 border border-stone-700 text-stone-200 font-mono text-xs focus:border-amber-500 outline-hidden"
              />
              <p className="text-[10px] text-stone-500">
                Mot de passe pour accéder à cet espace super admin (`/super-admin`).
              </p>
            </div>

          </div>

          {/* Webhook & URL de notification FeexPay */}
          <div className="p-4 bg-stone-800/60 rounded-2xl border border-stone-700/60 space-y-1.5 text-xs">
            <span className="font-bold text-stone-300 flex items-center gap-1.5">
              <span>🔗 URL de Webhook FeexPay à configurer sur votre compte FeexPay :</span>
            </span>
            <div className="p-2.5 bg-stone-900 rounded-xl border border-stone-700 font-mono text-amber-300 text-[11px] select-all break-all">
              {typeof window !== 'undefined' ? `${window.location.origin}/api/subscription/feexpay/webhook` : 'https://christaline.shop/api/subscription/feexpay/webhook'}
            </div>
            <p className="text-[11px] text-stone-500">
              FeexPay appellera automatiquement cette URL pour prolonger l'abonnement et délivrer le mot de passe dès que le virement MoMo/Moov/Celtiis est validé.
            </p>
          </div>

          {/* Guide persistance permanente sur Vercel */}
          <div className="p-4 bg-stone-800/40 rounded-2xl border border-stone-700/50 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-stone-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Persistance garantie sur Vercel (Variables d'environnement) :</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  const mongoUri = (subscription as any)?.mongoUri || "mongodb://entrepreneurspositif_db_user:<password>@ac-csxovuk-shard-00-00.mqtdbfu.mongodb.net:27017,ac-csxovuk-shard-00-01.mqtdbfu.mongodb.net:27017,ac-csxovuk-shard-00-02.mqtdbfu.mongodb.net:27017/christaline_db?ssl=true&replicaSet=atlas-zdln9a-shard-0&authSource=admin&appName=Christaline";
                  const envContent = `MONGODB_URI=${mongoUri}\nMONGODB_DB=christaline_db\nFEEXPAY_SHOP_ID=${shopIdInput.trim()}\nFEEXPAY_API_TOKEN=${apiTokenInput.trim()}\nFEEXPAY_MODE=${modeInput}\nFEEXPAY_MONTHLY_FEE=${feeInput}\nSUPER_ADMIN_PASSWORD=${masterPassword}`;
                  navigator.clipboard.writeText(envContent);
                  setCopiedVercelEnv(true);
                  setTimeout(() => setCopiedVercelEnv(false), 2500);
                }}
                className="px-2.5 py-1 rounded-lg bg-stone-700 hover:bg-stone-600 text-stone-200 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                {copiedVercelEnv ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedVercelEnv ? 'Copié !' : 'Copier pour Vercel'}</span>
              </button>
            </div>
            <p className="text-[11px] text-stone-400 leading-relaxed">
              Vos commandes, ventes groupées et configurations sont désormais synchronisées en direct avec votre cluster <strong>MongoDB Atlas (Christaline)</strong>. Pour que votre déploiement Vercel en production se connecte directement à votre base MongoDB, collez simplement ces variables dans votre dashboard <strong>Vercel &gt; Settings &gt; Environment Variables</strong>.
            </p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={savingConfig}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-rose-600 to-purple-600 hover:from-amber-600 hover:to-purple-700 text-white font-black text-xs shadow-lg transition-transform hover:scale-102 flex items-center gap-2 cursor-pointer"
            >
              {savingConfig ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Enregistrer la Configuration FeexPay & Tarif</span>
            </button>
          </div>
        </form>

        {/* SECTION 3 : HISTORIQUE DES PAIEMENTS FEEXPAY */}
        <div className="p-6 sm:p-8 rounded-3xl bg-stone-900 border border-stone-800 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-stone-800 pb-4">
            <div>
              <h2 className="text-base font-black text-white font-serif flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <span>Historique des Règlements & Mots de Passe Générés</span>
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                Chaque paiement réussi génère un mot de passe et étend la validité de 30 jours
              </p>
            </div>
          </div>

          {(!subscription?.paymentHistory || subscription.paymentHistory.length === 0) ? (
            <div className="p-8 text-center text-stone-500 text-xs">
              Aucun paiement enregistré pour le moment.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-stone-800/80 text-stone-400 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="p-3 rounded-l-xl">Date</th>
                    <th className="p-3">Référence</th>
                    <th className="p-3">Montant</th>
                    <th className="p-3">Moyen / Contact</th>
                    <th className="p-3">Statut</th>
                    <th className="p-3">Mot de passe généré</th>
                    <th className="p-3 rounded-r-xl">Validité jusqu'au</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800 font-medium text-stone-300">
                  {subscription.paymentHistory.map((p) => {
                    const dateFormatted = new Date(p.date).toLocaleString('fr-FR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    });
                    const validDateFormatted = p.validUntil ? new Date(p.validUntil).toLocaleDateString('fr-FR') : '-';

                    return (
                      <tr key={p.id} className="hover:bg-stone-800/40">
                        <td className="p-3 font-mono text-[11px] text-stone-400">
                          {dateFormatted}
                        </td>
                        <td className="p-3 font-mono text-[11px] text-amber-300">
                          {p.reference}
                        </td>
                        <td className="p-3 font-mono font-bold text-white">
                          {p.amountCFA.toLocaleString('fr-FR')} FCFA
                        </td>
                        <td className="p-3 text-[11px]">
                          <div>{p.operator || 'FeexPay'}</div>
                          {p.phoneNumber && <div className="text-stone-500 text-[10px]">{p.phoneNumber}</div>}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            p.status === 'SUCCESS' 
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' 
                              : 'bg-rose-950 text-rose-400 border border-rose-800'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="p-3 font-mono font-bold text-amber-400">
                          {p.generatedPassword || '-'}
                        </td>
                        <td className="p-3 font-mono text-stone-400">
                          {validDateFormatted}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>

    </div>
  );
}
