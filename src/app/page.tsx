'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import OrderForm from '@/components/OrderForm';
import QuoteEstimator from '@/components/QuoteEstimator';
import { 
  Box,
  Crown, 
  Truck, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Search, 
  Sparkles, 
  MessageCircle, 
  Phone,
  HelpCircle,
  Users,
  Globe,
  Store,
  Sliders,
  Calculator,
  Layers,
  Zap,
  Send,
  LogIn,
  Wrench
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { formatPhoneNumber, getWhatsAppDirectUrl, SITE_TEMPLATE_PRESETS } from '@/lib/settings';

export default function Home() {
  const [quickTicketId, setQuickTicketId] = useState('');
  const [showFlyerModal, setShowFlyerModal] = useState(false);
  const { settings, isPlatformRoot, tenantSlug, maintenanceMode } = useSettings();
  const [verifiedAgencies, setVerifiedAgencies] = useState<Array<{ id: string; slug: string; name: string; ownerPhone: string }>>([]);

  useEffect(() => {
    if (!isPlatformRoot) return;
    fetch('/api/saas/verified')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.agencies)) {
          setVerifiedAgencies(d.agencies);
        }
      })
      .catch(() => {});
  }, [isPlatformRoot]);

  const importHubs = [
    {
      flag: '🇨🇳',
      country: 'Chine',
      subtitle: 'Usines, Gros & Détail',
      platforms: ['1688', 'Alibaba', 'Taobao', 'Shein', 'Temu', 'AliExpress'],
      desc: 'Gérez vos commandes en Yuan (CNY) ou USD directement auprès des fournisseurs et grossistes chinois.',
      accent: 'border-[#9F1239]/30 bg-white'
    },
    {
      flag: '🇫🇷',
      country: 'France & Europe',
      subtitle: 'Grandes Enseignes & Luxe',
      platforms: ['Zara', 'Amazon FR', 'Sephora', 'Vinted', 'Cdiscount', 'Fnac'],
      desc: 'Centralisez les demandes de parfums, prêt-à-porter et cosmétiques européens avec votre taux Euro.',
      accent: 'border-[#D49A35]/40 bg-white'
    },
    {
      flag: '🇹🇷',
      country: 'Turquie',
      subtitle: 'Textile & Maison Istanbul',
      platforms: ['Trendyol', 'LC Waikiki', 'Hepsiburada', 'Grossistes Istanbul'],
      desc: 'Pilotez vos achats en Livre Turque (TRY) : abayas, costumes, chaussures en cuir et linge de maison.',
      accent: 'border-[#9F1239]/30 bg-white'
    },
    {
      flag: '🌍',
      country: 'USA, Dubaï & Autres',
      subtitle: 'Sur-mesure & Partout',
      platforms: ['Amazon US', 'eBay', 'Dubaï', 'Fournisseurs privés'],
      desc: 'Acceptez tout lien de boutique internationale avec vos propres règles de fret aérien et maritime.',
      accent: 'border-[#EAE1DA] bg-white'
    }
  ];

  // =========================================================================
  // 1. DOMAINE RACINE : PLATEFORME SAAS B2B PURE (KARGOSPACE)
  // =========================================================================
  if (isPlatformRoot) {
    const saasFeatures = [
      {
        icon: Calculator,
        title: 'Gestion Complète de vos Tarifs',
        desc: 'Fixez librement votre tarif aérien au kg, votre tarif maritime au CBM, vos taux de change (EUR, USD, CNY, TRY), vos marges et le pourcentage d\'acompte.'
      },
      {
        icon: Store,
        title: 'Votre Propre Espace & Sous-Domaine',
        desc: 'Obtenez votre vitrine personnalisée à votre nom, avec votre logo, votre affiche et vos propres comptes Mobile Money pour encaisser vos clients.'
      },
      {
        icon: Truck,
        title: 'Tickets & Suivi Colis en Direct',
        desc: 'Chaque client reçoit un numéro de ticket officiel pour consulter son devis en FCFA et suivre chaque étape d\'acheminement jusqu\'à la livraison.'
      },
      {
        icon: Users,
        title: 'Module Ventes en Groupe',
        desc: 'Organisez des achats groupés sur la Chine, la Turquie ou la France avec quantité minimum, date de commande et réservation automatique.'
      },
      {
        icon: Send,
        title: 'Bot Telegram & Pixels Marketing',
        desc: 'Recevez instantanément les nouvelles demandes sur votre Telegram et connectez vos pixels Meta, TikTok et Google Analytics.'
      },
      {
        icon: Layers,
        title: 'Plateformes & Devises Illimitées',
        desc: 'Activez ou créez les plateformes que vous traitez (1688, Shein, Zara, Trendyol, Dubaï...) selon votre spécialité d\'importation.'
      }
    ];

    const saasFaqs = [
      {
        q: 'Est-ce que KargoSpace achète ou vend des produits directement ?',
        a: 'Non. KargoSpace est une plateforme logicielle (SaaS) réservée aux importateurs, transitaires et personal shoppers. Vous utilisez notre technologie pour gérer votre propre clientèle, vos propres tarifs et vos encaissements en toute autonomie.'
      },
      {
        q: 'Puis-je fixer mes propres prix au kilo, taux de change et commissions ?',
        a: 'Oui, à 100%. Dans votre tableau de bord Admin (/admin → Paramètres & Tarifs), vous configurez votre tarif aérien/kg, maritime/CBM, vos taux de conversion EUR/USD/CNY/TRY, votre marge et l\'acompte demandé à vos clients.'
      },
      {
        q: 'Quelles plateformes étrangères mes clients peuvent-ils commander via mon espace ?',
        a: 'Toutes ! Vos clients peuvent vous envoyer des liens depuis la Chine (1688, Alibaba, Shein, Temu, Taobao), la France (Zara, Amazon, Sephora, Vinted), la Turquie (Trendyol, LC Waikiki) ou tout autre site.'
      },
      {
        q: 'Comment fonctionne l\'essai gratuit de 7 jours ?',
        a: 'Vous créez votre espace en 30 secondes sans carte bancaire. Vous profitez de toutes les fonctionnalités pendant 7 jours, puis vous renouvelez votre abonnement mensuel par Mobile Money (MTN, Moov, Celtiis) via FeexPay.'
      }
    ];

    return (
      <div className="min-h-screen flex flex-col bg-[#FAF7F5]">
        <Navbar />

        <main className="flex-1 space-y-20 pb-24">
          
          {/* HERO SAAS KARGOSPACE */}
          <section className="relative overflow-hidden bg-editorial-ivory pt-12 sm:pt-20 pb-16 sm:pb-24 border-b border-[#EAE1DA]">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none overflow-hidden">
              <div className="absolute -top-24 -left-20 w-96 h-96 bg-[#9F1239]/8 rounded-full blur-3xl" />
              <div className="absolute top-1/3 -right-20 w-96 h-96 bg-[#D49A35]/12 rounded-full blur-3xl" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                
                <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 bg-white border border-[#EAE1DA] shadow-2xs px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold tracking-[0.12em] uppercase text-[#9F1239]">
                    <Box className="w-3.5 h-3.5 text-[#B47B1D]" />
                    <span>KargoSpace • Plateforme SaaS Importateurs</span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-black text-[#1C1716] font-serif tracking-tight leading-[1.12]">
                    Votre espace de gestion pour importer de{' '}
                    <span className="text-[#9F1239]">Chine</span>,{' '}
                    <span className="text-[#B47B1D]">France</span> &amp;{' '}
                    <span className="text-[#9F1239]">Turquie</span>
                  </h1>

                  <p className="text-sm sm:text-lg text-stone-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                    Vous accompagnez des clients sur les sites chinois, français, turcs ou internationaux ? Ouvrez votre propre espace <strong className="text-[#1C1716]">KargoSpace</strong>, configurez <strong className="text-[#1C1716]">tous vos tarifs</strong> (kg, CBM, devises, marges) et gérez vos devis &amp; colis comme un pro.
                  </p>

                  <div className="flex flex-wrap justify-center lg:justify-start gap-2 pt-1 text-[11px] sm:text-xs font-bold">
                    <span className="bg-white text-[#1C1716] px-3.5 py-2 rounded-full border border-[#EAE1DA] shadow-2xs">🇨🇳 1688 • Shein • Temu • Alibaba</span>
                    <span className="bg-white text-[#1C1716] px-3.5 py-2 rounded-full border border-[#EAE1DA] shadow-2xs">🇫🇷 Zara • Amazon • Sephora</span>
                    <span className="bg-white text-[#1C1716] px-3.5 py-2 rounded-full border border-[#EAE1DA] shadow-2xs">🇹🇷 Trendyol • Istanbul</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-4">
                    <Link
                      href="/creer-boutique"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#9F1239] hover:bg-[#881337] text-white font-bold px-8 py-4 rounded-full text-sm sm:text-base shadow-lg shadow-[#9F1239]/20 transition-all hover:-translate-y-0.5"
                    >
                      <Sparkles className="w-4 h-4 text-[#E5B85C]" />
                      <span>Créer mon espace (7 jours gratuits)</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <Link
                      href="/admin"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4EFEA] text-[#1C1716] font-bold px-6 py-4 rounded-full text-sm sm:text-base border border-[#EAE1DA] transition-all"
                    >
                      <LogIn className="w-4 h-4 text-[#9F1239]" />
                      <span>Connexion Espace Admin</span>
                    </Link>
                  </div>
                </div>

                {/* Aperçu SaaS Grille Tarifaire */}
                <div className="lg:col-span-5">
                  <div className="bg-[#1C1716] text-white rounded-[2rem] p-6 sm:p-8 shadow-2xl border border-[#D49A35]/40 space-y-5">
                    <div className="flex items-center justify-between border-b border-stone-800 pb-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#9F1239] flex items-center justify-center">
                          <Sliders className="w-4 h-4 text-[#E5B85C]" />
                        </div>
                        <div>
                          <div className="text-xs font-black uppercase tracking-wider text-[#E5B85C]">Contrôle Total</div>
                          <div className="text-sm font-bold text-white">Votre Grille Tarifaire Personnelle</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 px-2.5 py-1 rounded-full">
                        100% Personnalisable
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3.5 rounded-2xl bg-stone-900 border border-stone-800">
                        <div className="text-stone-400 text-[11px]">Fret Aérien / kg</div>
                        <div className="text-lg font-mono font-black text-white mt-0.5">Votre tarif</div>
                        <div className="text-[10px] text-[#E5B85C]">Ex: 8 500 FCFA/kg</div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-stone-900 border border-stone-800">
                        <div className="text-stone-400 text-[11px]">Fret Maritime / CBM</div>
                        <div className="text-lg font-mono font-black text-white mt-0.5">Votre tarif</div>
                        <div className="text-[10px] text-[#E5B85C]">Ex: 250 000 FCFA</div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-stone-900 border border-stone-800">
                        <div className="text-stone-400 text-[11px]">Taux de Change</div>
                        <div className="text-sm font-mono font-bold text-white mt-1">EUR • USD • CNY • TRY</div>
                        <div className="text-[10px] text-emerald-400">Fixés par vous</div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-stone-900 border border-stone-800">
                        <div className="text-stone-400 text-[11px]">Commission &amp; Acompte</div>
                        <div className="text-sm font-mono font-bold text-white mt-1">Marge % • Acompte %</div>
                        <div className="text-[10px] text-emerald-400">Encaissement direct</div>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-[11px] text-stone-400 border-t border-stone-800">
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        0% de commission sur vos ventes
                      </span>
                      <span className="text-[#E5B85C] font-bold">Essai 7j offert</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* SECTION ORIGINES SUPPORTÉES */}
          <section id="origines" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9F1239] bg-white px-4 py-1.5 rounded-full border border-[#EAE1DA] inline-block shadow-2xs">
                Multi-Pays &amp; Multi-Devises
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1C1716] font-serif">
                Conçu pour tous les importateurs internationaux
              </h2>
              <p className="text-stone-600 text-sm max-w-2xl mx-auto">
                Que vous soyez spécialisé sur la Chine, la France, la Turquie ou multi-destinations, votre espace s&apos;adapte à votre activité.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {importHubs.map((hub, idx) => (
                <div
                  key={idx}
                  className={`p-6 rounded-3xl border ${hub.accent} shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between space-y-4`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-4xl">{hub.flag}</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4506] bg-[#F3E6CE]/70 px-2.5 py-1 rounded-full">
                        {hub.subtitle}
                      </span>
                    </div>
                    <h3 className="text-xl font-black font-serif text-[#1C1716]">{hub.country}</h3>
                    <p className="text-xs text-stone-600 leading-relaxed">{hub.desc}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#EAE1DA]">
                    {hub.platforms.map((plt) => (
                      <span key={plt} className="text-[10px] font-bold bg-[#FAF7F5] text-[#1C1716] border border-[#EAE1DA] px-2.5 py-1 rounded-full">
                        {plt}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION FONCTIONNALITÉS SAAS */}
          <section id="fonctionnement" className="bg-[#F4EFEA]/80 py-18 border-y border-[#EAE1DA]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              <div className="text-center space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6E4506] bg-[#F3E6CE] px-4 py-1.5 rounded-full border border-[#D49A35]/40 inline-block">
                  Suite Tout-en-Un
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-[#1C1716] font-serif">
                  Tout ce dont vous avez besoin pour gérer votre agence
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {saasFeatures.map((feat, idx) => {
                  const Icon = feat.icon;
                  return (
                    <div key={idx} className="bg-white p-7 rounded-3xl border border-[#EAE1DA] shadow-2xs space-y-4 hover:-translate-y-1 transition-transform">
                      <div className="w-12 h-12 rounded-2xl bg-[#FAF7F5] border border-[#EAE1DA] flex items-center justify-center text-[#9F1239]">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="font-bold text-[#1C1716] text-lg font-serif">{feat.title}</h3>
                      <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{feat.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION TARIFS SAAS (2 OFFRES : PRO & AGENCE / TRANSITAIRE) */}
          <section id="tarifs" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 bg-white border border-[#EAE1DA] text-[#9F1239] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-2xs">
                <Zap className="w-4 h-4 text-[#B47B1D]" />
                <span>2 Offres Simples • 7 Jours d&apos;Essai Gratuit</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1C1716] font-serif">
                Choisissez la formule adaptée à votre activité
              </h2>
              <p className="text-stone-600 text-sm max-w-2xl mx-auto">
                Démarrez gratuitement pendant 7 jours sans carte bancaire, puis prolongez par Mobile Money (MTN, Moov, Celtiis). 0% de commission sur vos commandes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* OFFRE 1 : ABONNEMENT PRO */}
              <div className="bg-white rounded-[2rem] p-8 border-2 border-[#EAE1DA] shadow-lg flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase tracking-widest text-[#9F1239] bg-[#9F1239]/10 px-3 py-1 rounded-full">
                      Abonnement Pro
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      7j Gratuits
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-black text-[#1C1716] font-mono">5 000 FCFA</span>
                      <span className="text-xs font-semibold text-stone-500">/ mois</span>
                    </div>
                    <p className="text-xs text-stone-500 mt-1.5">
                      Idéal pour personal shoppers, vendeurs Shein/Temu/1688 et importateurs indépendants.
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-4 border-t border-[#EAE1DA] text-xs font-semibold text-stone-700">
                    <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Espace client isolé à votre marque</div>
                    <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Grille tarifaire (kg, CBM) &amp; taux de change libres</div>
                    <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Tickets, devis FCFA &amp; suivi colis en direct</div>
                    <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Ventes groupées &amp; preuves de livraison</div>
                    <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Alertes Telegram &amp; lien communauté WhatsApp</div>
                  </div>
                </div>

                <Link
                  href="/creer-boutique?plan=pro"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#1C1716] hover:bg-stone-800 text-white font-bold px-6 py-4 rounded-full text-sm transition-all shadow-md"
                >
                  <span>Choisir l&apos;Abonnement Pro</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* OFFRE 2 : ABONNEMENT AGENCE / TRANSITAIRE */}
              <div className="bg-[#1C1716] text-white rounded-[2rem] p-8 border-2 border-[#D49A35]/60 shadow-2xl flex flex-col justify-between space-y-6 relative overflow-hidden">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase tracking-widest text-[#161211] bg-[#E5B85C] px-3 py-1 rounded-full">
                      Agence / Transitaire
                    </span>
                    <span className="text-[11px] font-bold text-[#E5B85C] bg-[#D49A35]/15 border border-[#D49A35]/40 px-2.5 py-0.5 rounded-full">
                      Multi-Hubs &amp; Pro+
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-black text-[#E5B85C] font-mono">15 000 FCFA</span>
                      <span className="text-xs font-semibold text-stone-400">/ mois</span>
                    </div>
                    <p className="text-xs text-stone-300 mt-1.5">
                      Conçu pour les transitaires, sociétés de fret et agences d&apos;importation multi-pays.
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-4 border-t border-white/10 text-xs font-semibold text-stone-200">
                    <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#E5B85C] shrink-0" /> Tout l&apos;Abonnement Pro inclus</div>
                    <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#E5B85C] shrink-0" /> Nom de domaine personnalisé (ex: monagence.com)</div>
                    <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#E5B85C] shrink-0" /> Gestion multi-hubs (Chine, France, Turquie, USA, Dubaï)</div>
                    <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#E5B85C] shrink-0" /> Accès multi-gestionnaires &amp; suivi gros volumes</div>
                    <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#E5B85C] shrink-0" /> Support technique &amp; configuration prioritaire</div>
                  </div>
                </div>

                <Link
                  href="/creer-boutique?plan=agence"
                  className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#D49A35] to-[#B47B1D] hover:from-[#E5B85C] hover:to-[#C58A1E] text-[#161211] font-black px-6 py-4 rounded-full text-sm transition-all shadow-lg"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Choisir Agence / Transitaire</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* VITRINE AGENCES & TRANSITAIRES VÉRIFIÉS */}
          {verifiedAgencies.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              <div className="text-center space-y-2">
                <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-[#B47B1D] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                  <Crown className="w-3.5 h-3.5" />
                  <span>Réseau Officiel KargoSpace</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#1C1716] font-serif">
                  Agences &amp; Transitaires Vérifiés
                </h2>
                <p className="text-xs sm:text-sm text-stone-600">
                  Des partenaires équipés de l&apos;offre Agence / Transitaire KargoSpace prêts à gérer vos importations.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {verifiedAgencies.map((ag) => (
                  <Link
                    key={ag.id}
                    href={`/s/${ag.slug}`}
                    className="bg-white rounded-3xl p-6 border border-[#EAE1DA] hover:border-[#D49A35] shadow-2xs hover:shadow-md transition-all flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-bold text-[#1C1716] text-base flex items-center gap-1.5">
                        <span>{ag.name}</span>
                        <Crown className="w-4 h-4 text-[#D49A35]" />
                      </div>
                      <div className="text-xs font-mono text-stone-500 mt-1">{ag.ownerPhone}</div>
                    </div>
                    <span className="px-3 py-1.5 rounded-full bg-[#1C1716] text-white text-xs font-bold shrink-0">
                      Visiter →
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* FAQ SAAS */}
          <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-black text-[#1C1716] font-serif">Questions Fréquentes</h2>
            </div>
            <div className="space-y-4">
              {saasFaqs.map((f, i) => (
                <div key={i} className="p-6 bg-white rounded-3xl border border-[#EAE1DA] shadow-2xs space-y-2">
                  <h3 className="font-bold text-[#1C1716] text-sm sm:text-base flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-[#9F1239] shrink-0" />
                    <span>{f.q}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed pl-6.5">{f.a}</p>
                </div>
              ))}
            </div>
          </section>

        </main>

        <Footer />
      </div>
    );
  }

  // =========================================================================
  // 2. ESPACE MARCHAND ISOLÉ (/s/[slug] ou sous-domaine) : VITRINE DU CLIENT
  // =========================================================================
  if (maintenanceMode) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF7F5]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white rounded-[2rem] border border-[#EAE1DA] shadow-xl max-w-lg w-full p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-[#B47B1D] flex items-center justify-center mx-auto">
              <Wrench className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black font-serif text-[#1C1716]">
              {settings?.storeName || 'Espace Import'} — Maintenance en cours
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              Cet espace est temporairement en maintenance pour mise à jour de ses tarifs ou de son catalogue. Revenez dans quelques instants ou contactez-nous sur WhatsApp.
            </p>
            {settings?.whatsappNumber && (
              <a
                href={getWhatsAppDirectUrl(settings.whatsappNumber, `Bonjour ${settings?.storeName}, j'aimerais des informations sur votre service.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-3 rounded-full text-xs shadow-md"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Contacter sur WhatsApp</span>
              </a>
            )}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const prefix = tenantSlug ? `/s/${tenantSlug}` : '';
  const steps = [
    {
      num: '01',
      title: 'Choisissez sur n\'importe quel site',
      desc: 'Chine (1688, Shein, Temu, Alibaba), France (Zara, Amazon, Sephora), Turquie (Trendyol) ou autre. Copiez le lien.'
    },
    {
      num: '02',
      title: 'Soumettez votre Demande',
      desc: 'Collez vos liens dans le formulaire ci-dessous, choisissez le mode d\'expédition et recevez votre Ticket officiel.'
    },
    {
      num: '03',
      title: 'Recevez votre Devis en FCFA',
      desc: `${settings?.storeName || 'Notre agence'} calcule le prix net en FCFA incluant l'achat, le fret et le dédouanement.`
    },
    {
      num: '04',
      title: 'Validez & Suivez votre Colis',
      desc: 'Réglez votre acompte par Mobile Money et suivez chaque étape jusqu\'à la remise.'
    }
  ];

  const activeTemplate = settings?.siteTemplate || 'luxe_atelier';
  const preset = SITE_TEMPLATE_PRESETS[activeTemplate];
  const displayBadge = settings?.heroBadge || `${settings?.storeName || 'Espace Import'} • ${preset.heroBadge}`;
  const displayTitle = settings?.heroTitle || preset.heroTitle;
  const displaySubtitle = settings?.heroSubtitle || preset.heroSubtitle;
  const displayCta = settings?.heroCtaText || preset.heroCtaText;
  const displayHighlights =
    settings?.highlights && settings.highlights.length > 0 ? settings.highlights : preset.highlights;
  const displayFaqs =
    settings?.clientFaqs && settings.clientFaqs.length > 0 ? settings.clientFaqs : preset.clientFaqs;

  const tplTheme =
    activeTemplate === 'cargo_pro'
      ? {
          pageBg: 'bg-slate-50',
          heroSection: 'bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 text-white border-b border-sky-800/60',
          badge: 'bg-sky-500/20 border-sky-400/40 text-sky-200',
          titleText: 'text-white',
          subtitleText: 'text-slate-300',
          ctaPrimary: 'bg-sky-500 hover:bg-sky-400 text-slate-950',
          ctaSecondary: 'bg-white/10 hover:bg-white/20 text-white border-white/20',
          stepNum: 'text-sky-600/40'
        }
      : activeTemplate === 'tropical_market'
        ? {
            pageBg: 'bg-emerald-50/30',
            heroSection: 'bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 text-white border-b border-emerald-700',
            badge: 'bg-emerald-400/20 border-emerald-300/40 text-emerald-100',
            titleText: 'text-white',
            subtitleText: 'text-emerald-100/90',
            ctaPrimary: 'bg-rose-500 hover:bg-rose-400 text-white',
            ctaSecondary: 'bg-white/15 hover:bg-white/25 text-white border-white/25',
            stepNum: 'text-emerald-600/40'
          }
        : {
            pageBg: 'bg-[#FAF7F5]',
            heroSection: 'bg-editorial-ivory border-b border-[#EAE1DA]',
            badge: 'bg-white border-[#EAE1DA] text-[#9F1239]',
            titleText: 'text-[#1C1716]',
            subtitleText: 'text-stone-600',
            ctaPrimary: 'bg-[#9F1239] hover:bg-[#881337] text-white',
            ctaSecondary: 'bg-white hover:bg-[#F4EFEA] text-[#1C1716] border-[#EAE1DA]',
            stepNum: 'text-[#D49A35]/50'
          };

  return (
    <div className={`min-h-screen flex flex-col ${tplTheme.pageBg}`}>
      <Navbar />

      <main className="flex-1 space-y-20 pb-24">
        <section className={`relative overflow-hidden pt-10 sm:pt-16 pb-16 sm:pb-20 ${tplTheme.heroSection}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                <div className={`inline-flex items-center gap-2 border shadow-2xs px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold tracking-[0.12em] uppercase ${tplTheme.badge}`}>
                  <Globe className="w-3.5 h-3.5" />
                  <span>{displayBadge}</span>
                </div>

                <h1 className={`text-3xl sm:text-5xl font-black font-serif tracking-tight leading-[1.12] ${tplTheme.titleText}`}>
                  {displayTitle}
                </h1>

                <p className={`text-sm sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed ${tplTheme.subtitleText}`}>
                  {displaySubtitle}
                </p>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-3">
                  <a
                    href="#commander"
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 font-bold px-7 py-4 rounded-full text-sm shadow-lg transition-all ${tplTheme.ctaPrimary}`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{displayCta}</span>
                  </a>
                  <Link
                    href={`${prefix}/suivi`}
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 font-bold px-6 py-4 rounded-full text-sm border transition-all ${tplTheme.ctaSecondary}`}
                  >
                    <Search className="w-4 h-4" />
                    <span>Suivre mon ticket</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div className="luxury-card p-6 rounded-3xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#9F1239] flex items-center gap-1.5">
                      <Search className="w-4 h-4" />
                      Accès Rapide Ticket
                    </span>
                  </div>
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (quickTicketId.trim()) {
                        window.location.href = `${prefix}/ticket/${quickTicketId.trim().toUpperCase()}`;
                      }
                    }} 
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      placeholder="Ex: CS-784210"
                      value={quickTicketId}
                      onChange={(e) => setQuickTicketId(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl border border-[#EAE1DA] text-sm font-mono font-bold uppercase bg-[#FAF7F5]"
                    />
                    <button type="submit" className="px-5 py-3 bg-[#1C1716] text-white rounded-2xl text-xs font-bold cursor-pointer">
                      Consulter
                    </button>
                  </form>
                </div>

                <div className="relative group rounded-3xl overflow-hidden border border-[#EAE1DA] shadow-xl bg-white p-2.5">
                  <div className="relative h-64 w-full rounded-2xl overflow-hidden bg-[#F4EFEA]">
                    <Image
                      src={settings?.homepageFlyerUrl || "/images/christaline-flyer.jpg"}
                      alt="Affiche Officielle"
                      fill
                      className="object-cover object-top"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#161211]/85 via-transparent to-transparent flex flex-col justify-end p-5 text-white">
                      <div className="flex items-center justify-between">
                        <div className="text-lg font-black font-serif">{settings?.storeName}</div>
                        <button
                          onClick={() => setShowFlyerModal(true)}
                          className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold cursor-pointer"
                        >
                          Agrandir
                        </button>
                      </div>
                      <div className="text-xs text-stone-200 mt-1 flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="font-mono">{formatPhoneNumber(settings?.phone || '0154072488')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((st, i) => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-[#EAE1DA] shadow-2xs space-y-3">
              <span className="text-3xl font-serif font-black text-[#D49A35]/50 block">{st.num}</span>
              <h3 className="font-bold text-[#1C1716] text-base">{st.title}</h3>
              <p className="text-xs text-stone-600 leading-relaxed">{st.desc}</p>
            </div>
          ))}
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayHighlights.map((hl, idx) => (
              <div key={idx} className="bg-white p-6 rounded-3xl border border-[#EAE1DA] shadow-2xs space-y-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[#1C1716] text-base">{hl.title}</h3>
                <p className="text-xs text-stone-600 leading-relaxed">{hl.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <QuoteEstimator pricingConfig={settings?.pricingConfig} storeName={settings?.storeName} />
        </section>

        <section id="commander" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <OrderForm />
        </section>

        {displayFaqs.length > 0 && (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
            <h3 className="text-2xl font-black text-[#1C1716] font-serif text-center">
              Questions Fréquentes — {settings?.storeName}
            </h3>
            <div className="space-y-3">
              {displayFaqs.map((faq, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-5 border border-[#EAE1DA] shadow-2xs space-y-1.5">
                  <div className="font-bold text-sm text-[#1C1716] flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-[#9F1239] shrink-0" />
                    <span>{faq.q}</span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed pl-6">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-[2rem] p-7 border border-[#EAE1DA] shadow-md text-center space-y-4">
            <h3 className="text-xl font-black text-[#1C1716] font-serif">Contacter {settings?.storeName}</h3>
            <a
              href={getWhatsAppDirectUrl(settings?.whatsappNumber || '0154072488', `Bonjour ${settings?.storeName}, j'aimerais une assistance`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-3.5 rounded-full text-sm shadow-md"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Discuter sur WhatsApp : {settings?.whatsappNumber || '0154072488'}</span>
            </a>
          </div>
        </section>
      </main>

      {showFlyerModal && (
        <div onClick={() => setShowFlyerModal(false)} className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 cursor-pointer">
          <div className="relative max-w-lg w-full max-h-[90vh] bg-white rounded-3xl overflow-hidden p-2" onClick={e => e.stopPropagation()}>
            <div className="relative h-[80vh] w-full">
              <Image src={settings?.homepageFlyerUrl || "/images/christaline-flyer.jpg"} alt="Affiche" fill className="object-contain" unoptimized />
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
