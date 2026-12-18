'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import OrderForm from '@/components/OrderForm';
import { 
  ShoppingBag, 
  Crown, 
  Heart, 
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
  Calendar,
  Globe,
  Store
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { formatPhoneNumber, getWhatsAppDirectUrl } from '@/lib/settings';

export default function Home() {
  const [quickTicketId, setQuickTicketId] = useState('');
  const [showFlyerModal, setShowFlyerModal] = useState(false);
  const { settings } = useSettings();

  const importHubs = [
    {
      flag: '🇨🇳',
      country: 'Chine',
      subtitle: 'Usines, Gros & Détail',
      platforms: ['1688', 'Alibaba', 'Taobao', 'Shein', 'Temu', 'AliExpress'],
      desc: 'Mode, électronique, cosmétiques, emballages et marchandises en gros directement des fournisseurs chinois.',
      accent: 'border-[#9F1239]/30 bg-white'
    },
    {
      flag: '🇫🇷',
      country: 'France & Europe',
      subtitle: 'Grandes Enseignes & Luxe',
      platforms: ['Zara', 'Amazon FR', 'Sephora', 'Vinted', 'Cdiscount', 'Fnac'],
      desc: 'Parfums authentiques, prêt-à-porter européen, parapharmacie, électroménager et articles de marque.',
      accent: 'border-[#D49A35]/40 bg-white'
    },
    {
      flag: '🇹🇷',
      country: 'Turquie',
      subtitle: 'Textile & Maison Istanbul',
      platforms: ['Trendyol', 'LC Waikiki', 'Hepsiburada', 'Grossistes Istanbul'],
      desc: 'Abayas, robes modestes, costumes, chaussures en cuir, linge de maison et prêt-à-porter turc.',
      accent: 'border-[#9F1239]/30 bg-white'
    },
    {
      flag: '🌍',
      country: 'USA, Dubaï & Autres',
      subtitle: 'Sur-mesure & Partout',
      platforms: ['Amazon US', 'eBay', 'Dubaï', 'Boutiques privées'],
      desc: 'Tout autre site international ou fournisseur privé : collez le lien et recevez votre devis en FCFA.',
      accent: 'border-[#EAE1DA] bg-white'
    }
  ];

  const categories = [
    {
      title: 'Mode & Prêt-à-Porter',
      desc: 'Robes, costumes, abayas turques, streetwear',
      icon: '👗',
      tag: 'Chine • Turquie • France'
    },
    {
      title: 'Chaussures & Sacs',
      desc: 'Escarpins, baskets, maroquinerie, valises',
      icon: '👠',
      tag: 'Shein • Trendyol • Zara'
    },
    {
      title: 'Beauté & Parfums',
      desc: 'Cosmétiques, perruques, parfums de France & Dubaï',
      icon: '💄',
      tag: 'Sephora • Temu • Dubaï'
    },
    {
      title: 'High-Tech & Maison',
      desc: 'Accessoires téléphonie, petit électroménager',
      icon: '📱',
      tag: '1688 • Amazon • Alibaba'
    },
    {
      title: 'Marchandises en Gros',
      desc: 'Lots pour revendeurs, emballages, stocks',
      icon: '📦',
      tag: '1688 • Alibaba • Istanbul'
    },
    {
      title: 'Enfant & Layettes',
      desc: 'Vêtements enfants, poussettes, jouets',
      icon: '🧸',
      tag: 'LC Waikiki • Temu • France'
    }
  ];

  const steps = [
    {
      num: '01',
      title: 'Choisissez sur n\'importe quel site',
      desc: 'Chine (1688, Shein, Temu, Alibaba), France (Zara, Amazon, Sephora), Turquie (Trendyol) ou tout autre site étranger. Copiez simplement le lien.'
    },
    {
      num: '02',
      title: 'Soumettez votre Demande',
      desc: 'Collez vos liens dans le formulaire ci-dessous, choisissez votre mode d\'expédition (Aérien ou Maritime) et recevez votre Ticket officiel.'
    },
    {
      num: '03',
      title: 'Recevez votre Devis en FCFA',
      desc: 'L\'agence calcule le prix net en FCFA incluant l\'achat en devises (EUR, USD, CNY, TRY), le fret international et le dédouanement.'
    },
    {
      num: '04',
      title: 'Validez & Suivez votre Colis',
      desc: 'Réglez votre acompte par Mobile Money et suivez chaque étape jusqu\'à la remise (Aérien ≤ 1 mois • Maritime 2 à 3 mois).'
    }
  ];

  const faqs = [
    {
      q: 'Puis-je commander sur des sites chinois, français et turcs en même temps ?',
      a: 'Oui ! Que vos articles proviennent de Chine (1688, Alibaba, Taobao, Shein, Temu), de France (Zara, Amazon, Sephora, Vinted), de Turquie (Trendyol, LC Waikiki) ou d\'ailleurs, notre système prend en charge toutes les devises et vous donne un devis clair en FCFA.'
    },
    {
      q: 'Comment fonctionne le calcul du devis en FCFA ?',
      a: 'Le devis inclut le prix d\'achat chez le fournisseur, la conversion en FCFA, les frais de transit aérien ou maritime et le dédouanement. Aucun frais caché.'
    },
    {
      q: 'Quels sont les délais de livraison ?',
      a: 'Au plus 1 mois par voie aérienne (idéal pour vêtements, cosmétiques et colis rapides) et 2 à 3 mois par voie maritime (idéal pour gros volumes, marchandises et colis lourds).'
    },
    {
      q: 'Comment ouvrir ma propre boutique d\'importation sur cette plateforme (SaaS) ?',
      a: 'Cliquez sur "Créer ma boutique" dans le menu : en 30 secondes vous obtenez votre propre espace personnalisé avec essai gratuit de 7 jours pour gérer vos propres clients, devis et ventes groupées.'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F5]">
      <Navbar />

      <main className="flex-1 space-y-20 pb-24">
        
        {/* ============================================================ */}
        {/* HERO SECTION — IMPORTATION MONDIALE & SAAS */}
        {/* ============================================================ */}
        <section className="relative overflow-hidden bg-editorial-ivory pt-10 sm:pt-16 pb-16 sm:pb-20 border-b border-[#EAE1DA]">
          
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none overflow-hidden">
            <div className="absolute -top-24 -left-20 w-96 h-96 bg-[#9F1239]/8 rounded-full blur-3xl" />
            <div className="absolute top-1/3 -right-20 w-96 h-96 bg-[#D49A35]/12 rounded-full blur-3xl" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              {/* Colonne Gauche : Positionnement International */}
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                
                <div className="inline-flex items-center gap-2 bg-white border border-[#EAE1DA] shadow-2xs px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold tracking-[0.12em] uppercase text-[#9F1239]">
                  <Globe className="w-3.5 h-3.5 text-[#B47B1D] shrink-0" />
                  <span>{settings?.storeName || 'Christaline Shop'} • Importation Internationale</span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-black text-[#1C1716] font-serif tracking-tight leading-[1.12]">
                  Importez depuis la{' '}
                  <span className="text-[#9F1239]">Chine</span>, la{' '}
                  <span className="text-[#B47B1D]">France</span>, la{' '}
                  <span className="text-[#9F1239]">Turquie</span>{' '}
                  <span className="block text-xl sm:text-3xl font-sans font-semibold text-stone-600 mt-2">
                    et toutes les plateformes mondiales
                  </span>
                </h1>

                <p className="text-sm sm:text-lg text-stone-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                  Que vous commandiez sur <strong className="text-[#1C1716]">1688, Alibaba, Shein, Temu</strong> (Chine), <strong className="text-[#1C1716]">Zara, Amazon, Sephora</strong> (France) ou <strong className="text-[#1C1716]">Trendyol, LC Waikiki</strong> (Turquie) : envoyez vos liens, obtenez votre <strong className="text-[#1C1716]">devis en FCFA</strong> et suivez vos colis en direct.
                </p>

                {/* Ruban Drapeaux Origines */}
                <div className="flex flex-wrap justify-center lg:justify-start gap-2 pt-1 text-[11px] sm:text-xs font-bold">
                  <div className="flex items-center gap-1.5 bg-white text-[#1C1716] px-3.5 py-2 rounded-full border border-[#EAE1DA] shadow-2xs">
                    <span>🇨🇳</span>
                    <span>Chine (1688, Shein, Temu, Alibaba)</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white text-[#1C1716] px-3.5 py-2 rounded-full border border-[#EAE1DA] shadow-2xs">
                    <span>🇫🇷</span>
                    <span>France (Zara, Amazon, Sephora)</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white text-[#1C1716] px-3.5 py-2 rounded-full border border-[#EAE1DA] shadow-2xs">
                    <span>🇹🇷</span>
                    <span>Turquie (Trendyol, Istanbul)</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white text-emerald-800 px-3.5 py-2 rounded-full border border-[#EAE1DA] shadow-2xs">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Aérien ≤ 1 mois • Mer 2-3 mois</span>
                  </div>
                </div>

                {/* Boutons d'action */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-3">
                  <a
                    href="#commander"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#9F1239] hover:bg-[#881337] text-white font-bold px-7 py-4 rounded-full text-sm sm:text-base shadow-lg shadow-[#9F1239]/20 transition-all hover:-translate-y-0.5"
                  >
                    <Sparkles className="w-4 h-4 text-[#E5B85C]" />
                    <span>Passer une commande (Devis gratuit)</span>
                  </a>

                  <Link
                    href="/creer-boutique"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#1C1716] hover:bg-stone-800 text-[#F3E6CE] font-bold px-6 py-4 rounded-full text-sm sm:text-base border border-[#D49A35]/40 transition-all hover:-translate-y-0.5 shadow-sm"
                  >
                    <Store className="w-4 h-4 text-[#E5B85C]" />
                    <span>Ouvrir mon espace Import (SaaS)</span>
                  </Link>

                  <Link
                    href="/suivi"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4EFEA] text-[#1C1716] font-bold px-6 py-4 rounded-full text-sm sm:text-base border border-[#EAE1DA] transition-all"
                  >
                    <Search className="w-4 h-4 text-[#9F1239]" />
                    <span>Suivre mon ticket</span>
                  </Link>
                </div>

                <div className="pt-1 text-xs italic text-stone-500 flex items-center justify-center lg:justify-start gap-2">
                  <Heart className="w-4 h-4 text-[#9F1239] fill-[#9F1239] shrink-0" />
                  <span>&ldquo;Merci pour votre patience. La qualité vaut parfois quelques jours d&apos;attente.&rdquo;</span>
                </div>

              </div>

              {/* Colonne Droite : Accès Rapide Ticket & Affiche */}
              <div className="lg:col-span-5 space-y-5">
                
                {/* Carte Accès Rapide Ticket */}
                <div className="luxury-card p-6 rounded-3xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#9F1239] flex items-center gap-1.5">
                      <Search className="w-4 h-4" />
                      Accès Rapide Ticket
                    </span>
                    <span className="text-[11px] text-stone-400 font-medium">Déjà client ?</span>
                  </div>

                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (quickTicketId.trim()) {
                        window.location.href = `/ticket/${quickTicketId.trim().toUpperCase()}`;
                      }
                    }} 
                    className="space-y-3"
                  >
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ex: CS-784210"
                        value={quickTicketId}
                        onChange={(e) => setQuickTicketId(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl border border-[#EAE1DA] text-sm font-mono font-bold uppercase placeholder:normal-case placeholder:font-sans placeholder:font-normal focus:border-[#9F1239] outline-hidden bg-[#FAF7F5]"
                      />
                      <button
                        type="submit"
                        className="px-5 py-3 bg-[#1C1716] hover:bg-stone-800 text-white rounded-2xl text-xs font-bold shrink-0 transition-colors cursor-pointer"
                      >
                        Consulter
                      </button>
                    </div>
                  </form>
                  <p className="text-[11px] text-stone-500">
                    Saisissez votre numéro de ticket pour consulter votre devis en FCFA et le suivi du colis.
                  </p>
                </div>

                {/* Cadre Affiche Officielle */}
                <div className="relative group rounded-3xl overflow-hidden border border-[#EAE1DA] shadow-xl bg-white p-2.5">
                  <div className="relative h-72 sm:h-80 w-full rounded-2xl overflow-hidden bg-[#F4EFEA]">
                    <Image
                      src={settings?.homepageFlyerUrl || "/images/christaline-flyer.jpg"}
                      alt="Affiche Officielle"
                      fill
                      className="object-cover object-top group-hover:scale-102 transition-transform duration-500"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#161211]/85 via-transparent to-transparent flex flex-col justify-end p-5 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-[10px] font-bold tracking-[0.2em] text-[#E5B85C] uppercase">Affiche Officielle</div>
                          <div className="text-lg font-black font-serif">{settings?.storeName || 'Christaline SHOP'}</div>
                        </div>
                        <button
                          onClick={() => setShowFlyerModal(true)}
                          className="px-3.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-xs font-bold transition-colors cursor-pointer border border-white/20"
                        >
                          Agrandir
                        </button>
                      </div>
                      <div className="text-xs text-stone-200 mt-1.5 flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        <span>WhatsApp / Appel : <strong className="font-mono">{formatPhoneNumber(settings?.phone || '0154072488')}</strong></span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* HUBS D'IMPORTATION : CHINE, FRANCE, TURQUIE & MONDE */}
        {/* ============================================================ */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9F1239] bg-white px-4 py-1.5 rounded-full border border-[#EAE1DA] inline-block shadow-2xs">
              Importation Multi-Pays
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#1C1716] font-serif">
              Toutes vos plateformes d&apos;achat réunies
            </h2>
            <p className="text-stone-600 text-sm max-w-2xl mx-auto">
              Accessible à tous les particuliers et commerçants qui importent depuis la Chine, la France, la Turquie, Dubaï ou les États-Unis.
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
                    <span
                      key={plt}
                      className="text-[10px] font-bold bg-[#FAF7F5] text-[#1C1716] border border-[#EAE1DA] px-2.5 py-1 rounded-full"
                    >
                      {plt}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* BANNIÈRE SAAS + VENTES EN GROUPE */}
        {/* ============================================================ */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Carte Ventes Groupées */}
          <div className="bg-[#1C1716] text-white rounded-[2rem] p-7 sm:p-9 shadow-xl border border-[#D49A35]/30 relative overflow-hidden flex flex-col justify-between gap-6">
            <div className="space-y-3 relative z-10">
              <div className="inline-flex items-center gap-2 bg-[#D49A35]/15 border border-[#D49A35]/40 text-[#E5B85C] px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.14em]">
                <Sparkles className="w-3.5 h-3.5 text-[#E5B85C]" />
                <span>Commandes Groupées VIP</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black font-serif leading-tight">
                Ventes en Groupe à tarifs grossistes
              </h2>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                Participez à nos achats groupés Chine, Turquie et France à date fixe. Économisez sur les frais de fret dès 1 pièce.
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-xs text-stone-300">
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Tarif réduit</span>
                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-[#E5B85C]" /> Date garantie</span>
              </div>
            </div>

            <div>
              <Link
                href="/ventes-groupees"
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#D49A35] to-[#B47B1D] hover:from-[#E5B85C] hover:to-[#C58A1E] text-[#161211] font-black px-6 py-3.5 rounded-full text-sm shadow-md transition-all"
              >
                <Users className="w-4 h-4" />
                <span>Voir les Ventes Groupées</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Carte SaaS Importateurs */}
          <div className="bg-gradient-to-br from-[#9F1239] to-[#700D28] text-white rounded-[2rem] p-7 sm:p-9 shadow-xl border border-[#D49A35]/30 relative overflow-hidden flex flex-col justify-between gap-6">
            <div className="space-y-3 relative z-10">
              <div className="inline-flex items-center gap-2 bg-white/15 border border-white/25 text-[#F3E6CE] px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.14em]">
                <Crown className="w-3.5 h-3.5 text-[#E5B85C]" />
                <span>Pour Importateurs &amp; Agences (SaaS)</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black font-serif leading-tight">
                Lancez votre propre plateforme d&apos;importation
              </h2>
              <p className="text-xs sm:text-sm text-rose-100 leading-relaxed">
                Vous êtes transitaire, personal shopper ou vendeur sur Chine, France ou Turquie ? Créez votre espace dédié avec vos devis, clients et suivi colis.
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-xs text-rose-100">
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#E5B85C]" /> Essai gratuit 7 jours</span>
                <span className="flex items-center gap-1.5"><Globe className="w-4 h-4 text-[#E5B85C]" /> Sous-domaine dédié</span>
              </div>
            </div>

            <div>
              <Link
                href="/creer-boutique"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#FAF7F5] text-[#9F1239] font-black px-6 py-3.5 rounded-full text-sm shadow-md transition-all"
              >
                <Store className="w-4 h-4" />
                <span>Créer mon espace (7j Gratuits)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* CATÉGORIES PHARES */}
        {/* ============================================================ */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9F1239] bg-white px-4 py-1.5 rounded-full border border-[#EAE1DA] inline-block shadow-2xs">
              Sélections Tendances
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#1C1716] font-serif">
              Ce que vous pouvez importer
            </h2>
            <p className="text-stone-600 text-sm max-w-lg mx-auto">
              Particuliers ou grossistes : envoyez vos liens depuis la Chine, la France, la Turquie ou ailleurs.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, idx) => (
              <div
                key={idx}
                className="bg-white p-5 rounded-3xl border border-[#EAE1DA] shadow-2xs hover:border-[#9F1239]/50 hover:shadow-md transition-all text-center space-y-3 flex flex-col justify-between group"
              >
                <div className="text-3xl group-hover:scale-110 transition-transform">{cat.icon}</div>
                <div>
                  <h3 className="font-bold text-[#1C1716] text-xs sm:text-sm">{cat.title}</h3>
                  <p className="text-[11px] text-stone-500 mt-1 leading-tight">{cat.desc}</p>
                </div>
                <span className="text-[10px] font-bold text-[#9F1239] bg-[#FAF7F5] border border-[#EAE1DA] py-1 px-2 rounded-full">
                  {cat.tag}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* COMMENT ÇA MARCHE */}
        {/* ============================================================ */}
        <section id="fonctionnement" className="bg-[#F4EFEA]/80 py-18 border-y border-[#EAE1DA]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            
            <div className="text-center space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6E4506] bg-[#F3E6CE] px-4 py-1.5 rounded-full border border-[#D49A35]/40 inline-block">
                Processus Simple &amp; Transparent
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1C1716] font-serif">
                Votre importation en 4 étapes
              </h2>
              <p className="text-stone-600 text-sm max-w-lg mx-auto">
                De la sélection de vos articles à l&apos;étranger jusqu&apos;à la remise en main propre.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((st, i) => (
                <div 
                  key={i} 
                  className="bg-white p-6 rounded-3xl border border-[#EAE1DA] shadow-2xs relative space-y-4 hover:-translate-y-1 transition-transform"
                >
                  <span className="text-4xl font-serif font-black text-[#D49A35]/45 block">
                    {st.num}
                  </span>
                  <h3 className="font-bold text-[#1C1716] text-base">
                    {st.title}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {st.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Encadré Délais de livraison */}
            <div className="bg-gradient-to-r from-[#9F1239] via-[#881337] to-[#1C1716] rounded-[2rem] p-7 sm:p-9 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 max-w-4xl mx-auto border border-[#D49A35]/30">
              <div className="space-y-2 text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase text-[#F3E6CE]">
                  <Truck className="w-3.5 h-3.5 text-[#E5B85C]" />
                  <span>Modes &amp; Délais de Transit</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black font-serif">
                  Aérien : au plus 1 mois • Maritime : 2 à 3 mois
                </h3>
                <p className="text-xs text-stone-200">
                  Choisissez la voie aérienne pour vos articles urgents ou la voie maritime pour vos colis volumineux.
                </p>
              </div>

              <div className="shrink-0">
                <a
                  href="#commander"
                  className="inline-flex items-center gap-2 bg-white text-[#1C1716] hover:bg-[#FAF7F5] font-bold px-6 py-3.5 rounded-full text-sm shadow-md transition-all hover:scale-105"
                >
                  <span>Commencer ma précommande</span>
                  <ArrowRight className="w-4 h-4 text-[#9F1239]" />
                </a>
              </div>
            </div>

          </div>
        </section>

        {/* ============================================================ */}
        {/* FORMULAIRE DE PRÉCOMMANDE */}
        {/* ============================================================ */}
        <section id="commander" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <OrderForm />
        </section>

        {/* ============================================================ */}
        {/* FAQ & CONTACT */}
        {/* ============================================================ */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9F1239] bg-white px-4 py-1.5 rounded-full border border-[#EAE1DA] inline-block">
              Foire Aux Questions
            </span>
            <h2 className="text-3xl font-black text-[#1C1716] font-serif">
              Questions Fréquentes
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((f, i) => (
              <div key={i} className="p-6 bg-white rounded-3xl border border-[#EAE1DA] shadow-2xs space-y-2">
                <h3 className="font-bold text-[#1C1716] text-sm sm:text-base flex items-center gap-2.5">
                  <HelpCircle className="w-4 h-4 text-[#9F1239] shrink-0" />
                  <span>{f.q}</span>
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed pl-6.5">
                  {f.a}
                </p>
              </div>
            ))}
          </div>

          {/* Contact WhatsApp Bannière */}
          <div className="bg-white rounded-[2rem] p-7 sm:p-10 border border-[#EAE1DA] shadow-md text-center space-y-4">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-700 text-white shadow-md">
              <MessageCircle className="w-7 h-7 fill-white" />
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-[#1C1716] font-serif">
              Besoin d&apos;assistance pour importer un article ?
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
              Notre équipe vous répond sur WhatsApp 7j/7 pour vous accompagner sur vos achats Chine, France, Turquie et le suivi de vos colis.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <a
                href={getWhatsAppDirectUrl(settings?.whatsappNumber || '0154072488', "Bonjour, j'aimerais une assistance pour une commande d'importation")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-3.5 rounded-full text-sm shadow-md transition-all hover:scale-102 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Discuter sur WhatsApp : <span className="font-mono">{settings?.whatsappNumber || '0154072488'}</span></span>
              </a>

              {settings?.whatsappGroupLink && (
                <a
                  href={settings.whatsappGroupLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#1C1716] hover:bg-stone-800 text-[#F3E6CE] font-bold px-6 py-3.5 rounded-full text-sm shadow-md transition-all hover:scale-102 cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#E5B85C]" />
                  <span>Rejoindre la Communauté WhatsApp ↗</span>
                </a>
              )}
            </div>
          </div>
        </section>

      </main>

      {/* MODAL FLYER EN GRAND */}
      {showFlyerModal && (
        <div 
          onClick={() => setShowFlyerModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="relative max-w-lg w-full max-h-[90vh] bg-white rounded-3xl overflow-hidden p-2 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="relative h-[80vh] w-full">
              <Image
                src={settings?.homepageFlyerUrl || "/images/christaline-flyer.jpg"}
                alt="Affiche Grand Format"
                fill
                className="object-contain"
                unoptimized
              />
            </div>
            <div className="p-3 text-center">
              <button
                onClick={() => setShowFlyerModal(false)}
                className="px-6 py-2.5 rounded-full bg-[#1C1716] text-white font-bold text-xs cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
