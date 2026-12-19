'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  Crown,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Store,
  Globe,
  User,
  Phone,
  Mail,
  KeyRound,
  AlertCircle,
  Loader2,
  Copy,
  Check,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';
import { setClientAuth } from '@/lib/authClient';
import { SITE_TEMPLATES, SiteTemplateId } from '@/lib/settings';

function slugifyPreview(val: string): string {
  return val
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export default function CreerBoutiquePage() {
  const [storeName, setStoreName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [planTier, setPlanTier] = useState<'pro' | 'agence'>('pro');
  const [siteTemplate, setSiteTemplate] = useState<SiteTemplateId>('luxe_atelier');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('plan');
      if (p === 'agence') setPlanTier('agence');
    }
  }, []);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const [createdTenant, setCreatedTenant] = useState<{
    id: string;
    slug: string;
    name: string;
    adminPassword: string;
    trialEndsAt: string;
    monthlyFeeCFA: number;
  } | null>(null);

  const handleStoreNameChange = (val: string) => {
    setStoreName(val);
    if (!slugTouched) {
      setSlug(slugifyPreview(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/saas/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeName: storeName.trim(),
          slug: slug.trim(),
          ownerName: ownerName.trim(),
          ownerPhone: ownerPhone.trim(),
          ownerEmail: ownerEmail.trim(),
          adminPassword: adminPassword.trim() || undefined,
          planTier,
          siteTemplate
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erreur lors de la création de votre espace.');
      }

      setClientAuth('admin', false);
      setCreatedTenant(data.tenant);
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStorePreviewHost = (s: string) => {
    if (typeof window === 'undefined') return `${s || 'votre-espace'}.kargospace.app`;
    const host = window.location.host;
    if (host.includes('localhost')) {
      return `${s || 'votre-espace'}.${host}`;
    }
    if (host.endsWith('.vercel.app')) {
      return `${host}/s/${s || 'votre-espace'}`;
    }
    const cleanRoot = host.replace(/^www\./, '');
    return `${s || 'votre-espace'}.${cleanRoot}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F5]">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full space-y-10">
        
        {/* En-tête */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-white border border-[#EAE1DA] px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.16em] text-[#9F1239] shadow-2xs">
            <Crown className="w-3.5 h-3.5 text-[#B47B1D]" />
            <span>Plateforme SaaS • 7 Jours d&apos;Essai Gratuit</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-[#1C1716] font-serif">
            Lancez votre plateforme d&apos;importation (Chine, France, Turquie...)
          </h1>
          <p className="text-stone-600 text-sm sm:text-base max-w-2xl mx-auto">
            Importateur, personal shopper ou vendeur sur les sites chinois, français, turcs ou américains ? Créez en 30 secondes votre espace client, vos devis en FCFA, vos ventes groupées et votre suivi colis sous votre propre marque.
          </p>
        </div>

        {createdTenant ? (
          <div className="luxury-card rounded-[2rem] p-8 sm:p-10 max-w-2xl mx-auto text-center space-y-7 animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Essai Gratuit 7 Jours Activé
              </span>
              <h2 className="text-2xl sm:text-3xl font-black font-serif text-[#1C1716]">
                Bienvenue, {createdTenant.name} !
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                Votre espace boutique isolé est prêt. Valide gratuitement jusqu&apos;au{' '}
                <strong>{new Date(createdTenant.trialEndsAt).toLocaleDateString('fr-FR')}</strong>.
              </p>
            </div>

            <div className="bg-[#FAF7F5] border border-[#EAE1DA] rounded-2xl p-5 text-left space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EAE1DA]">
                <span className="text-stone-500">Code d&apos;accès Admin :</span>
                <div className="flex items-center gap-2">
                  <code className="font-mono font-black text-sm text-[#9F1239] bg-white px-2.5 py-1 rounded-lg border border-[#EAE1DA]">
                    {createdTenant.adminPassword}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(createdTenant.adminPassword);
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 2000);
                    }}
                    className="p-1.5 rounded-lg bg-white border border-[#EAE1DA] hover:bg-stone-100 cursor-pointer"
                    title="Copier le code"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-stone-600" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EAE1DA]">
                <span className="text-stone-500">Sous-domaine dédié :</span>
                <span className="font-mono font-bold text-[#1C1716]">{getStorePreviewHost(createdTenant.slug)}</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-stone-500">Lien direct immédiat :</span>
                <Link href={`/s/${createdTenant.slug}`} className="font-mono font-bold text-[#9F1239] hover:underline flex items-center gap-1">
                  <span>/s/{createdTenant.slug}</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href={`/s/${createdTenant.slug}/admin`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#9F1239] hover:bg-[#881337] text-white font-bold px-7 py-4 rounded-full text-sm shadow-lg transition-all"
              >
                <span>Configurer mon Tableau de Bord</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href={`/s/${createdTenant.slug}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4EFEA] text-[#1C1716] font-bold px-6 py-4 rounded-full text-sm border border-[#EAE1DA] transition-all"
              >
                <span>Voir ma vitrine client</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Formulaire d'inscription */}
            <form onSubmit={handleSubmit} className="lg:col-span-7 luxury-card rounded-[2rem] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#EAE1DA] pb-4">
                <h2 className="text-xl font-black font-serif text-[#1C1716]">
                  Créer mon espace boutique
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  Aucune carte bancaire requise pendant les 7 jours d&apos;essai.
                </p>
              </div>

              {error && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                    Formule choisie (7 jours gratuits puis) <span className="text-[#9F1239]">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPlanTier('pro')}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        planTier === 'pro'
                          ? 'border-[#9F1239] bg-rose-50/60 shadow-xs'
                          : 'border-[#EAE1DA] bg-[#FAF7F5] hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-[#1C1716] uppercase">Abonnement Pro</span>
                        <span className="text-xs font-black font-mono text-[#9F1239]">5 000 F/mois</span>
                      </div>
                      <p className="text-[11px] text-stone-500 mt-1">Espace isolé, tarifs libres, devis &amp; suivi colis.</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPlanTier('agence')}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        planTier === 'agence'
                          ? 'border-[#D49A35] bg-amber-50/70 shadow-xs'
                          : 'border-[#EAE1DA] bg-[#FAF7F5] hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-[#1C1716] uppercase">Agence / Transitaire</span>
                        <span className="text-xs font-black font-mono text-[#B47B1D]">15 000 F/mois</span>
                      </div>
                      <p className="text-[11px] text-stone-500 mt-1">Domaine perso, multi-hubs &amp; multi-gestionnaires.</p>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                    Template de votre site client (modifiable à tout moment)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {SITE_TEMPLATES.map((tpl) => {
                      const active = siteTemplate === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => setSiteTemplate(tpl.id)}
                          className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#1C1716] bg-white shadow-xs'
                              : 'border-[#EAE1DA] bg-[#FAF7F5] hover:border-stone-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-1.5">
                            <div className="flex items-center gap-1">
                              {tpl.previewColors.map((c, idx) => (
                                <span
                                  key={idx}
                                  className="w-3 h-3 rounded-full border border-stone-300"
                                  style={{ backgroundColor: c }}
                                />
                              ))}
                            </div>
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full bg-stone-100 text-stone-700">
                              {tpl.badge}
                            </span>
                          </div>
                          <div className="text-xs font-black text-[#1C1716]">{tpl.name}</div>
                          <p className="text-[10px] text-stone-500 mt-0.5 leading-snug">{tpl.tagline}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                    Nom de votre boutique <span className="text-[#9F1239]">*</span>
                  </label>
                  <div className="relative">
                    <Store className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      placeholder="Ex: Glam Cotonou Shop"
                      value={storeName}
                      onChange={(e) => handleStoreNameChange(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#EAE1DA] bg-[#FAF7F5] text-sm focus:border-[#9F1239] outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                    Adresse Sous-domaine souhaitée <span className="text-[#9F1239]">*</span>
                  </label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      placeholder="glam-cotonou"
                      value={slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setSlug(slugifyPreview(e.target.value));
                      }}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#EAE1DA] bg-[#FAF7F5] text-sm font-mono focus:border-[#9F1239] outline-hidden"
                    />
                  </div>
                  <p className="text-[11px] text-stone-500 mt-1.5">
                    Aperçu : <strong className="text-[#9F1239] font-mono">{getStorePreviewHost(slug)}</strong>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Nom du gérant <span className="text-[#9F1239]">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        placeholder="Ex: Nadège K."
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#EAE1DA] bg-[#FAF7F5] text-sm focus:border-[#9F1239] outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Téléphone / WhatsApp <span className="text-[#9F1239]">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                      <input
                        type="tel"
                        required
                        placeholder="Ex: 0154072488"
                        value={ownerPhone}
                        onChange={(e) => setOwnerPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#EAE1DA] bg-[#FAF7F5] text-sm focus:border-[#9F1239] outline-hidden"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Email (Optionnel)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        placeholder="contact@boutique.com"
                        value={ownerEmail}
                        onChange={(e) => setOwnerEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#EAE1DA] bg-[#FAF7F5] text-sm focus:border-[#9F1239] outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Mot de passe Admin (Optionnel)
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        placeholder="Auto-généré si vide"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#EAE1DA] bg-[#FAF7F5] text-sm font-mono focus:border-[#9F1239] outline-hidden"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 px-6 rounded-full bg-[#9F1239] hover:bg-[#881337] text-white font-bold text-sm sm:text-base shadow-lg shadow-[#9F1239]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Création de votre espace en cours...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-[#E5B85C]" />
                    <span>Créer ma Boutique (Essai 7j Gratuit)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Avantages inclus */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#1C1716] text-white rounded-[2rem] p-7 border border-[#D49A35]/30 space-y-5 shadow-xl">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#E5B85C]">
                  Inclus dans votre espace SaaS
                </div>
                <h3 className="text-2xl font-black font-serif">
                  Tout pour gérer vos importations Chine, France, Turquie &amp; Monde
                </h3>
                <ul className="space-y-3 text-xs text-stone-300">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong className="text-white">Vitrine personnalisée</strong> avec votre nom, votre affiche officielle et vos numéros Mobile Money.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong className="text-white">Gestionnaire de tickets &amp; devis FCFA</strong> avec suivi en direct pour vos clients.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong className="text-white">Ventes en Groupe &amp; Preuves Colis</strong> 100% isolées pour votre boutique.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong className="text-white">Bot Telegram &amp; Pixels Meta/TikTok</strong> configurables dans votre tableau de bord.</span>
                  </li>
                </ul>
                <div className="pt-3 border-t border-stone-800 flex items-center gap-2 text-[11px] text-stone-400">
                  <ShieldCheck className="w-4 h-4 text-[#E5B85C] shrink-0" />
                  <span>Données cloisonnées par boutique • Renouvellement FeexPay Bénin</span>
                </div>
              </div>
            </div>

          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
