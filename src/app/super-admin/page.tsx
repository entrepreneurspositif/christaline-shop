'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Lock,
  Key,
  CreditCard,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Save,
  LogOut,
  DollarSign,
  ExternalLink,
  TrendingUp,
  XCircle,
  Send,
  Users,
  Search,
  Layers,
  Settings,
  Wrench,
  Activity,
  Plus,
  Crown
} from 'lucide-react';
import { AdminSubscriptionData } from '@/lib/subscription';
import { setClientAuth } from '@/lib/authClient';

type SuperAdminTab = 'overview' | 'users' | 'billing' | 'platform';

export default function SuperAdminPage() {
  const [masterPassword, setMasterPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<SuperAdminTab>('overview');

  // Données globales plateforme
  const [subscription, setSubscription] = useState<
    (AdminSubscriptionData & { isExpired?: boolean; daysRemaining?: number; mongoConnected?: boolean }) | null
  >(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Configuration plateforme & FeexPay
  const [feeInput, setFeeInput] = useState<number>(5000);
  const [agencyFeeInput, setAgencyFeeInput] = useState<number>(15000);
  const [durationDaysInput, setDurationDaysInput] = useState<number>(30);
  const [shopIdInput, setShopIdInput] = useState('');
  const [apiTokenInput, setApiTokenInput] = useState('');
  const [modeInput, setModeInput] = useState<'LIVE' | 'SANDBOX'>('SANDBOX');
  const [newMasterPasswordInput, setNewMasterPasswordInput] = useState('');
  const [telegramChatIdInput, setTelegramChatIdInput] = useState('');
  const [telegramBotTokenInput, setTelegramBotTokenInput] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);
  const [testingFeexPay, setTestingFeexPay] = useState(false);
  const [feexpayTestResult, setFeexpayTestResult] = useState<{
    success: boolean;
    message: string;
    shopName?: string;
  } | null>(null);

  // Utilisateurs / Espaces SaaS (Multi-tenant)
  const [tenants, setTenants] = useState<any[]>([]);
  const [loadingTenants, setLoadingTenants] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'trial' | 'expired' | 'suspended' | 'pro' | 'agence'>('all');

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
        setFeeInput(sub.monthlyFeeCFA || 5000);
        setAgencyFeeInput(sub.agencyMonthlyFeeCFA || 15000);
        setDurationDaysInput(sub.subscriptionDurationDays || 30);
        setShopIdInput(sub.feexpayConfig?.shopId || '');
        setApiTokenInput(sub.feexpayConfig?.apiToken || '');
        setModeInput(sub.feexpayConfig?.mode || 'SANDBOX');
        setTelegramChatIdInput(sub.adminTelegramChatId || '');
        setTelegramBotTokenInput(sub.adminTelegramBotToken || '');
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
    if (action === 'delete_tenant' && !confirm(`Supprimer définitivement l'espace "${tenantName}" ?`)) return;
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
          days: durationDaysInput || 30,
          ...(extra || {})
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Erreur action utilisateur');
      setActionSuccess(data.message);
      await fetchTenants(masterPassword);
      setTimeout(() => setActionSuccess(null), 5000);
    } catch (err: any) {
      setActionError(err.message || 'Erreur action utilisateur');
      setTimeout(() => setActionError(null), 5000);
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
        message: err.message || 'Erreur lors du test FeexPay'
      });
    } finally {
      setTestingFeexPay(false);
    }
  };

  const handleUpdateConfig = async (e: React.FormEvent) => {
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
          agencyMonthlyFeeCFA: Number(agencyFeeInput),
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
      }
      if (newMasterPasswordInput.trim()) {
        const nextPass = newMasterPasswordInput.trim();
        setMasterPassword(nextPass);
        sessionStorage.setItem('cs_super_admin_pass', nextPass);
        setNewMasterPasswordInput('');
      }
      setActionSuccess('Configuration plateforme enregistrée avec succès.');
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setActionError(err.message || 'Erreur sauvegarde');
      setTimeout(() => setActionError(null), 4000);
    } finally {
      setSavingConfig(false);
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

  // Statistiques consolidées plateforme & utilisateurs
  const stats = useMemo(() => {
    const activeCount = tenants.filter((t) => !t.statusInfo?.isExpired && !t.statusInfo?.isSuspended).length;
    const trialCount = tenants.filter((t) => t.statusInfo?.effectiveStatus === 'trial').length;
    const expiredOrSuspended = tenants.filter((t) => t.statusInfo?.isExpired || t.statusInfo?.isSuspended).length;
    const proCount = tenants.filter((t) => t.planTier !== 'agence').length;
    const agenceCount = tenants.filter((t) => t.planTier === 'agence').length;
    const mrrCFA = tenants
      .filter((t) => !t.statusInfo?.isExpired && !t.statusInfo?.isSuspended && t.statusInfo?.effectiveStatus !== 'trial')
      .reduce((acc, t) => acc + (t.monthlyFeeCFA || (t.planTier === 'agence' ? 15000 : 5000)), 0);

    const allPayments: Array<any> = [];
    for (const t of tenants) {
      for (const p of t.paymentHistory || []) {
        allPayments.push({
          ...p,
          tenantName: t.name,
          tenantSlug: t.slug,
          planTier: p.planTier || t.planTier || 'pro'
        });
      }
    }
    for (const p of subscription?.paymentHistory || []) {
      if (!allPayments.some((x) => x.reference === p.reference)) {
        allPayments.push({ ...p, tenantName: 'Plateforme', tenantSlug: 'kargospace' });
      }
    }
    allPayments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const totalCollectedCFA = allPayments
      .filter((p) => p.status === 'SUCCESS')
      .reduce((acc, p) => acc + (p.amountCFA || 0), 0);

    return {
      totalUsers: tenants.length,
      activeCount,
      trialCount,
      expiredOrSuspended,
      proCount,
      agenceCount,
      mrrCFA,
      totalCollectedCFA,
      allPayments
    };
  }, [tenants, subscription]);

  const filteredTenants = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return tenants.filter((t) => {
      const st = t.statusInfo || {};
      if (statusFilter === 'active' && st.effectiveStatus !== 'active') return false;
      if (statusFilter === 'trial' && st.effectiveStatus !== 'trial') return false;
      if (statusFilter === 'expired' && st.effectiveStatus !== 'expired') return false;
      if (statusFilter === 'suspended' && st.effectiveStatus !== 'suspended') return false;
      if (statusFilter === 'pro' && t.planTier === 'agence') return false;
      if (statusFilter === 'agence' && t.planTier !== 'agence') return false;

      if (!q) return true;
      return (
        String(t.name || '').toLowerCase().includes(q) ||
        String(t.slug || '').toLowerCase().includes(q) ||
        String(t.ownerName || '').toLowerCase().includes(q) ||
        String(t.ownerPhone || '').toLowerCase().includes(q) ||
        String(t.ownerEmail || '').toLowerCase().includes(q)
      );
    });
  }, [tenants, userSearch, statusFilter]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-4">
        <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-md w-full p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-600 to-purple-600 text-white flex items-center justify-center mx-auto shadow-lg">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase font-black block pt-1">
              Console Super Administrateur
            </span>
            <h1 className="text-2xl font-black font-serif text-white">KargoSpace SaaS</h1>
            <p className="text-xs text-stone-400">
              Gestion centrale de la plateforme, des utilisateurs et de la facturation FeexPay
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
                Clé Maître Super Admin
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
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-rose-600 to-purple-600 hover:from-amber-600 hover:to-purple-700 text-white font-black text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Key className="w-4 h-4" />}
              <span>Déverrouiller la Console Plateforme</span>
            </button>
          </form>

          <div className="pt-4 border-t border-stone-800 text-center">
            <Link href="/" className="text-xs text-stone-500 hover:text-stone-300 transition-colors">
              ← Retour à l&apos;accueil KargoSpace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 pb-16">
      {/* HEADER SUPER ADMIN */}
      <header className="sticky top-0 z-40 bg-stone-900/95 backdrop-blur-md border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-600 flex items-center justify-center text-white shadow-md">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif font-black text-white text-lg">KargoSpace Console</span>
                  <span className="text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-bold">
                    SUPER ADMIN
                  </span>
                </div>
                <p className="text-[11px] text-stone-400">
                  Administration globale de la plateforme SaaS &amp; maintenance des utilisateurs
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => loadSuperAdminData(masterPassword)}
                className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingTenants ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Actualiser</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3.5 py-2 rounded-xl border border-stone-800 hover:bg-rose-950/50 hover:text-rose-400 text-stone-400 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Quitter</span>
              </button>
            </div>
          </div>

          {/* NAVIGATION PAR ONGLETS */}
          <nav className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'overview' as const, label: "Vue d'ensemble", icon: Activity },
              { id: 'users' as const, label: `Utilisateurs & Espaces (${tenants.length})`, icon: Users },
              { id: 'billing' as const, label: 'FeexPay & Facturation', icon: CreditCard },
              { id: 'platform' as const, label: 'Plateforme & Sécurité', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shrink-0 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-amber-500 text-stone-950 shadow-xs'
                      : 'bg-stone-900 text-stone-400 hover:text-white border border-stone-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {actionSuccess && (
          <div className="p-4 bg-emerald-950/80 border border-emerald-800 rounded-2xl text-emerald-300 text-xs font-bold flex items-center gap-2.5 shadow-lg">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {actionError && (
          <div className="p-4 bg-rose-950/80 border border-rose-800 rounded-2xl text-rose-300 text-xs font-bold flex items-center gap-2.5 shadow-lg">
            <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* ============================================================ */}
        {/* ONGLET 1 : VUE D'ENSEMBLE PLATEFORME                         */}
        {/* ============================================================ */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-stone-400 uppercase">
                  <span>Utilisateurs / Espaces</span>
                  <Users className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-3xl font-black text-white">{stats.totalUsers}</div>
                <div className="text-[11px] text-stone-400">
                  <span className="text-emerald-400 font-bold">{stats.activeCount} actifs</span> •{' '}
                  <span className="text-sky-400 font-bold">{stats.trialCount} en essai</span> •{' '}
                  <span className="text-rose-400 font-bold">{stats.expiredOrSuspended} bloqués</span>
                </div>
              </div>

              <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-stone-400 uppercase">
                  <span>Répartition Offres</span>
                  <Layers className="w-4 h-4 text-purple-400" />
                </div>
                <div className="text-2xl font-black text-white">
                  {stats.proCount} Pro • {stats.agenceCount} Agence
                </div>
                <div className="text-[11px] text-stone-400">
                  Pro (5 000 F) vs Agence/Transitaire (15 000 F)
                </div>
              </div>

              <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-stone-400 uppercase">
                  <span>MRR Estimé (Actifs)</span>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-3xl font-black text-emerald-400 font-mono">
                  {stats.mrrCFA.toLocaleString('fr-FR')} F
                </div>
                <div className="text-[11px] text-stone-400">Revenu mensuel récurrent des abonnés payants</div>
              </div>

              <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-stone-400 uppercase">
                  <span>Total Encaissé FeexPay</span>
                  <DollarSign className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-3xl font-black text-amber-400 font-mono">
                  {stats.totalCollectedCFA.toLocaleString('fr-FR')} F
                </div>
                <div className="text-[11px] text-stone-400">
                  Mode actuel : <strong className="text-white">{modeInput}</strong>
                </div>
              </div>
            </div>

            {/* État système + Derniers utilisateurs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-white font-serif">Derniers Espaces Créés</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('users')}
                    className="text-xs font-bold text-amber-400 hover:underline cursor-pointer"
                  >
                    Gérer tous ({tenants.length}) →
                  </button>
                </div>
                <div className="space-y-2.5">
                  {tenants.slice(0, 5).map((t) => (
                    <div key={t.id} className="flex items-center justify-between p-3 rounded-2xl bg-stone-950 border border-stone-800 text-xs">
                      <div>
                        <div className="font-bold text-white">{t.name}</div>
                        <div className="text-[11px] text-stone-400">
                          {t.ownerName} • <span className="font-mono text-amber-400">/s/{t.slug}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          t.planTier === 'agence' ? 'bg-amber-500/20 text-amber-300' : 'bg-stone-800 text-stone-300'
                        }`}>
                          {t.planTier === 'agence' ? 'Agence 15k' : 'Pro 5k'}
                        </span>
                        <div className="text-[10px] text-stone-500 mt-1">
                          {new Date(t.createdAt).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-white font-serif">Santé &amp; Services Plateforme</h2>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-950 border border-stone-800">
                    <span className="text-stone-400">Passerelle FeexPay</span>
                    <span className={`font-bold ${modeInput === 'LIVE' ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {modeInput} {shopIdInput ? '• Configuré' : '• Non configuré'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-950 border border-stone-800">
                    <span className="text-stone-400">Base de données MongoDB</span>
                    <span className={`font-bold ${subscription?.mongoConnected ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {subscription?.mongoConnected ? 'Connectée (Persistant)' : 'Fallback fichier local'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-950 border border-stone-800">
                    <span className="text-stone-400">Alertes Telegram Plateforme</span>
                    <span className={`font-bold ${telegramBotTokenInput && telegramChatIdInput ? 'text-emerald-400' : 'text-stone-500'}`}>
                      {telegramBotTokenInput && telegramChatIdInput ? 'Actif' : 'Non configuré'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* ONGLET 2 : UTILISATEURS & ESPACES SAAS (MAINTENANCE)         */}
        {/* ============================================================ */}
        {activeTab === 'users' && (
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-800 pb-4">
              <div>
                <h2 className="text-xl font-black text-white font-serif">
                  Gestion des Utilisateurs &amp; Espaces ({filteredTenants.length})
                </h2>
                <p className="text-xs text-stone-400 mt-1">
                  Toutes les opérations de maintenance (prolongation, formule, code d&apos;accès, mode maintenance, suspension) s&apos;effectuent directement ici.
                </p>
              </div>
              <Link
                href="/creer-boutique"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Créer un nouvel espace</span>
              </Link>
            </div>

            {/* Recherche & Filtres */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Rechercher par enseigne, slug, nom du gérant, téléphone ou email..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-xs text-white focus:border-amber-500 outline-hidden"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-xs font-bold text-stone-200 focus:border-amber-500 outline-hidden"
              >
                <option value="all">Tous les statuts ({tenants.length})</option>
                <option value="active">Actifs uniquement</option>
                <option value="trial">En essai gratuit</option>
                <option value="expired">Expirés</option>
                <option value="suspended">Suspendus</option>
                <option value="pro">Offre Pro (5 000 F)</option>
                <option value="agence">Offre Agence (15 000 F)</option>
              </select>
            </div>

            {/* Grille Utilisateurs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTenants.map((t) => {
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
                  <div key={t.id} className="bg-stone-950/90 border border-stone-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-white text-sm flex items-center gap-1.5">
                            <span>{t.name}</span>
                            {t.planTier === 'agence' && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                          </div>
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
                            {t.planTier === 'agence' ? 'Agence / Transitaire' : 'Abonnement Pro'} (
                            {(t.monthlyFeeCFA || (t.planTier === 'agence' ? 15000 : 5000)).toLocaleString('fr-FR')} F/mois)
                          </strong>
                        </div>
                        {t.maintenanceMode && (
                          <div className="text-amber-400 font-bold flex items-center gap-1">
                            <Wrench className="w-3 h-3" /> Mode maintenance actif
                          </div>
                        )}
                        <div>Gérant : <strong className="text-stone-200">{t.ownerName}</strong></div>
                        <div>Tél : <span className="font-mono text-stone-300">{t.ownerPhone}</span></div>
                        {t.ownerEmail && <div>Email : <span className="text-stone-300">{t.ownerEmail}</span></div>}
                        <div>Code Admin : <code className="text-amber-300 bg-stone-900 px-1.5 py-0.5 rounded">{t.adminPassword}</code></div>
                        <div>Expire : <span className="text-stone-300">{new Date(t.subscriptionExpiresAt).toLocaleDateString('fr-FR')}</span></div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-stone-800">
                      <Link
                        href={`/s/${t.slug}`}
                        target="_blank"
                        className="px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-[10px] font-bold inline-flex items-center gap-1"
                      >
                        <span>Vitrine</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleTenantAction('extend_tenant', t.id, t.name)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 text-[10px] font-bold cursor-pointer"
                      >
                        +{durationDaysInput || 30}j
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleTenantAction('change_tier', t.id, t.name, {
                            planTier: t.planTier === 'agence' ? 'pro' : 'agence'
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-purple-950 hover:bg-purple-900 text-purple-300 border border-purple-800 text-[10px] font-bold cursor-pointer"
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
        )}

        {/* ============================================================ */}
        {/* ONGLET 3 : FEEXPAY & FACTURATION                             */}
        {/* ============================================================ */}
        {activeTab === 'billing' && (
          <div className="space-y-6">
            <form onSubmit={handleUpdateConfig} className="bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
                <div>
                  <h2 className="text-lg font-black text-white font-serif">Passerelle FeexPay &amp; Tarifs SaaS</h2>
                  <p className="text-xs text-stone-400">
                    Configurez vos clés FeexPay LIVE/SANDBOX et la durée des cycles d&apos;abonnement.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleTestFeexPay}
                  disabled={testingFeexPay}
                  className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 text-xs font-bold cursor-pointer shrink-0"
                >
                  {testingFeexPay ? 'Test en cours...' : 'Tester connexion FeexPay'}
                </button>
              </div>

              {feexpayTestResult && (
                <div className={`p-3.5 rounded-xl text-xs font-bold border ${
                  feexpayTestResult.success
                    ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
                    : 'bg-rose-950/60 border-rose-800 text-rose-300'
                }`}>
                  {feexpayTestResult.message}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-emerald-400">Formule 1 • Abonnement Pro</span>
                    <span className="text-[10px] text-stone-400">Personal Shoppers &amp; Importateurs</span>
                  </div>
                  <label className="text-[11px] font-bold text-stone-400 block">Tarif mensuel Pro (FCFA)</label>
                  <input
                    type="number"
                    min={100}
                    value={feeInput}
                    onChange={(e) => setFeeInput(Number(e.target.value) || 5000)}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-sm font-mono font-bold text-white"
                  />
                  <p className="text-[11px] text-stone-500">
                    Espace isolé, grille tarifaire, devis FCFA, ventes groupées, suivi colis, Telegram/WhatsApp.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-stone-950 border border-amber-500/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-amber-400">Formule 2 • Agence / Transitaire</span>
                    <span className="text-[10px] text-stone-400">Multi-Hubs &amp; Équipe</span>
                  </div>
                  <label className="text-[11px] font-bold text-stone-400 block">Tarif mensuel Agence / Transitaire (FCFA)</label>
                  <input
                    type="number"
                    min={100}
                    value={agencyFeeInput}
                    onChange={(e) => setAgencyFeeInput(Number(e.target.value) || 15000)}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-sm font-mono font-bold text-amber-300"
                  />
                  <p className="text-[11px] text-stone-500">
                    Tout Pro + Domaine personnalisé, gestionnaires multiples, multi-hubs &amp; support prioritaire.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-300 uppercase">Durée cycle (jours)</label>
                  <input
                    type="number"
                    min={1}
                    value={durationDaysInput}
                    onChange={(e) => setDurationDaysInput(Number(e.target.value) || 30)}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-sm font-mono font-bold text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-300 uppercase">Mode FeexPay</label>
                  <select
                    value={modeInput}
                    onChange={(e) => setModeInput(e.target.value as 'LIVE' | 'SANDBOX')}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-sm font-bold text-white"
                  >
                    <option value="LIVE">LIVE (Production Mobile Money)</option>
                    <option value="SANDBOX">SANDBOX (Test)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-300 uppercase">FeexPay Shop ID</label>
                  <input
                    type="text"
                    value={shopIdInput}
                    onChange={(e) => setShopIdInput(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-xs font-mono text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-300 uppercase">FeexPay API Token</label>
                  <input
                    type="password"
                    value={apiTokenInput}
                    onChange={(e) => setApiTokenInput(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-xs font-mono text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingConfig}
                className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingConfig ? 'Enregistrement...' : 'Enregistrer la configuration FeexPay'}</span>
              </button>
            </form>

            {/* Historique consolidé */}
            <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-black text-white font-serif">
                Transactions FeexPay ({stats.allPayments.length})
              </h3>
              {stats.allPayments.length === 0 ? (
                <p className="text-xs text-stone-500">Aucune transaction enregistrée pour le moment.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-stone-800 text-stone-400 uppercase text-[10px]">
                        <th className="py-2 pr-4">Date</th>
                        <th className="py-2 pr-4">Espace</th>
                        <th className="py-2 pr-4">Formule</th>
                        <th className="py-2 pr-4">Opérateur / Tél</th>
                        <th className="py-2 pr-4">Montant</th>
                        <th className="py-2">Statut</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/70">
                      {stats.allPayments.slice(0, 20).map((p, idx) => (
                        <tr key={p.id || idx}>
                          <td className="py-2.5 pr-4 text-stone-300">{new Date(p.date).toLocaleDateString('fr-FR')}</td>
                          <td className="py-2.5 pr-4 font-bold text-white">{p.tenantName}</td>
                          <td className="py-2.5 pr-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.planTier === 'agence'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-stone-800 text-stone-300'
                            }`}>
                              {p.planTier === 'agence' ? 'Agence / Transitaire' : 'Abonnement Pro'}
                            </span>
                          </td>
                          <td className="py-2.5 pr-4 text-stone-400">{p.operator} • {p.phoneNumber}</td>
                          <td className="py-2.5 pr-4 font-mono font-bold text-amber-400">
                            {(p.amountCFA || 0).toLocaleString('fr-FR')} F
                          </td>
                          <td className="py-2.5">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                              {p.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* ONGLET 4 : PLATEFORME, SÉCURITÉ & ALERTES                    */}
        {/* ============================================================ */}
        {activeTab === 'platform' && (
          <form onSubmit={handleUpdateConfig} className="bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-6">
            <div>
              <h2 className="text-lg font-black text-white font-serif">Sécurité &amp; Alertes Plateforme KargoSpace</h2>
              <p className="text-xs text-stone-400">
                Modifiez la clé Maître Super Admin et les notifications Telegram globales de la plateforme.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-300 uppercase">Nouvelle Clé Maître Super Admin</label>
                <input
                  type="password"
                  value={newMasterPasswordInput}
                  onChange={(e) => setNewMasterPasswordInput(e.target.value)}
                  placeholder="Laisser vide pour conserver"
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-xs font-mono text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-300 uppercase">Telegram Bot Token (Global)</label>
                <input
                  type="text"
                  value={telegramBotTokenInput}
                  onChange={(e) => setTelegramBotTokenInput(e.target.value)}
                  placeholder="123456:ABC..."
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-xs font-mono text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-300 uppercase">Telegram Chat ID (Global)</label>
                <input
                  type="text"
                  value={telegramChatIdInput}
                  onChange={(e) => setTelegramChatIdInput(e.target.value)}
                  placeholder="Ex: 987654321"
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-xs font-mono text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingConfig}
              className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{savingConfig ? 'Enregistrement...' : 'Sauvegarder Sécurité & Telegram'}</span>
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
