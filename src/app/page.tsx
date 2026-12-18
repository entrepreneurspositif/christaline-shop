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
  Calendar
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { formatPhoneNumber, getWhatsAppDirectUrl } from '@/lib/settings';

export default function Home() {
  const [quickTicketId, setQuickTicketId] = useState('');
  const [showFlyerModal, setShowFlyerModal] = useState(false);
  const { settings } = useSettings();

  const categories = [
    {
      title: 'Chaussures Habillées',
      desc: 'Escarpins strass, talons hauts, sandales chic',
      icon: '👠',
      tag: 'Shein & Temu'
    },
    {
      title: 'Beauté & Maquillage',
      desc: 'Sets de pinceaux luxe, palettes, faux cils',
      icon: '💄',
      tag: 'Temu & Shein'
    },
    {
      title: 'Robes de Soirée',
      desc: 'Robes de cocktail, plissées, satinées, mariages',
      icon: '👗',
      tag: 'Toutes plateformes'
    },
    {
      title: 'Costumes & Blazers',
      desc: 'Costumes 3 pièces, vestes de cérémonie',
      icon: '👔',
      tag: 'Shein & Temu'
    },
    {
      title: 'Streetwear & Sets',
      desc: 'Ensembles sweats à capuche molletonnés',
      icon: '👖',
      tag: 'Temu & Shein'
    },
    {
      title: 'Vestes & Manteaux',
      desc: 'Manteaux chauds, vestes matelassées chic',
      icon: '🧥',
      tag: 'Toutes plateformes'
    }
  ];

  const steps = [
    {
      num: '01',
      title: 'Sélectionnez & Copiez les Liens',
      desc: 'Faites votre shopping sur Shein, Temu ou toute plateforme partenaire. Cliquez sur "Partager" puis copiez le lien de vos articles préférés.'
    },
    {
      num: '02',
      title: 'Remplissez votre Demande',
      desc: 'Collez vos liens dans le formulaire ci-dessous, choisissez votre mode d\'expédition (Aérien ou Maritime) et recevez votre Ticket officiel.'
    },
    {
      num: '03',
      title: 'Recevez votre Devis en FCFA',
      desc: 'La maison Christaline calcule le prix net de chaque article en FCFA, incluant l\'achat en devises, le fret et l\'acheminement au Bénin.'
    },
    {
      num: '04',
      title: 'Validez & Suivez en Direct',
      desc: 'Réglez votre acompte via Mobile Money Bénin et suivez votre colis en temps réel jusqu\'à la remise (Aérien ≤ 1 mois • Maritime 2 à 3 mois).'
    }
  ];

  const faqs = [
    {
      q: 'Comment fonctionne le calcul du devis en FCFA ?',
      a: 'Le devis prend en compte le prix d\'achat chez le fournisseur converti en FCFA, le fret international et l\'acheminement. Vous obtenez un prix net transparent par article avant tout versement.'
    },
    {
      q: 'Quels sont les délais de livraison au Bénin ?',
      a: 'Le délai dépend du mode d\'expédition choisi : au plus 1 mois par voie aérienne (recommandé pour les articles urgents et légers) et 2 à 3 mois par voie maritime (recommandé pour les colis lourds ou volumineux).'
    },
    {
      q: 'Comment s\'effectue le paiement de l\'acompte ?',
      a: 'Les commandes sont traitées sur réservation. Vous versez un acompte via Mobile Money Bénin (MTN MoMo, Moov Money ou Celtiis Cash) selon les instructions présentées à la validation du devis. Le solde est versé à la remise du colis.'
    },
    {
      q: 'Puis-je commander sur d\'autres sites que Shein et Temu ?',
      a: 'Oui ! Notre équipe peut traiter vos achats sur AliExpress, Zara et d\'autres boutiques en ligne. Choisissez simplement la plateforme appropriée ou sélectionnez "Autre" dans le formulaire.'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F5]">
      <Navbar />

      <main className="flex-1 space-y-20 pb-24">
        
        {/* ============================================================ */}
        {/* HERO SECTION — LUXE MODERNE & ÉDITORIAL */}
        {/* ============================================================ */}
        <section className="relative overflow-hidden bg-editorial-ivory pt-10 sm:pt-16 pb-16 sm:pb-20 border-b border-[#EAE1DA]">
          
          {/* Lumières ambiantes douces */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none overflow-hidden">
            <div className="absolute -top-24 -left-20 w-96 h-96 bg-[#9F1239]/8 rounded-full blur-3xl" />
            <div className="absolute top-1/3 -right-20 w-96 h-96 bg-[#D49A35]/12 rounded-full blur-3xl" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              {/* Colonne Gauche : Éditorial & Actions */}
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                
                <div className="inline-flex items-center gap-2 bg-white border border-[#EAE1DA] shadow-2xs px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold tracking-[0.12em] uppercase text-[#9F1239]">
                  <Crown className="w-3.5 h-3.5 text-[#B47B1D] fill-[#E5B85C] shrink-0" />
                  <span>{settings?.storeName || 'Maison Christaline'} • Précommandes Bénin</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-black text-[#1C1716] font-serif tracking-tight leading-[1.12]">
                  Commandez sur{' '}
                  <span className="inline-block bg-[#1C1716] text-white px-3 py-0.5 rounded-xl text-2xl sm:text-4xl lg:text-[2.6rem] align-middle tracking-wide">
                    SHEIN
                  </span>{' '}
                  <span className="font-sans font-light text-stone-400">&amp;</span>{' '}
                  <span className="inline-block bg-[#F3E6CE] text-[#6E4506] px-3 py-0.5 rounded-xl border border-[#D49A35]/40 text-2xl sm:text-4xl lg:text-[2.6rem] align-middle tracking-wide">
                    TEMU
                  </span>
                  <span className="block text-lg sm:text-2xl font-sans font-medium text-stone-500 mt-3">
                    avec élégance et sérénité au Bénin
                  </span>
                </h1>

                <p className="text-sm sm:text-lg text-stone-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  Sans carte bancaire internationale. Partagez simplement les liens de vos articles, recevez votre <strong className="text-[#1C1716]">devis officiel en FCFA</strong> et suivez votre colis jusqu&apos;à Cotonou.
                </p>

                {/* Piliers clés */}
                <div className="flex flex-wrap justify-center lg:justify-start gap-2.5 pt-1 text-[11px] sm:text-xs font-bold">
                  <div className="flex items-center gap-2 bg-white text-[#9F1239] px-3.5 py-2 rounded-full border border-[#EAE1DA] shadow-2xs">
                    <ShoppingBag className="w-3.5 h-3.5 text-[#9F1239] shrink-0" />
                    <span>Sur Réservation</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white text-[#6E4506] px-3.5 py-2 rounded-full border border-[#EAE1DA] shadow-2xs">
                    <Truck className="w-3.5 h-3.5 text-[#B47B1D] shrink-0" />
                    <span>Aérien ≤ 1 mois • Mer 2-3 mois</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white text-emerald-800 px-3.5 py-2 rounded-full border border-[#EAE1DA] shadow-2xs">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Mobile Money Bénin</span>
                  </div>
                </div>

                {/* Boutons d'action */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-4">
                  <a
                    href="#commander"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#9F1239] hover:bg-[#881337] text-white font-bold px-7 py-4 rounded-full text-sm sm:text-base shadow-lg shadow-[#9F1239]/20 transition-all hover:-translate-y-0.5"
                  >
                    <Sparkles className="w-4 h-4 text-[#E5B85C]" />
                    <span>Passer une commande (Gratuit)</span>
                  </a>

                  <Link
                    href="/ventes-groupees"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#F3E6CE] hover:bg-[#EAD6B0] text-[#6E4506] font-bold px-6 py-4 rounded-full text-sm sm:text-base border border-[#D49A35]/40 transition-all hover:-translate-y-0.5 shadow-2xs"
                  >
                    <Users className="w-4 h-4 text-[#925E0E]" />
                    <span>Ventes en Groupe VIP</span>
                  </Link>

                  <Link
                    href="/suivi"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4EFEA] text-[#1C1716] font-bold px-6 py-4 rounded-full text-sm sm:text-base border border-[#EAE1DA] transition-all"
                  >
                    <Search className="w-4 h-4 text-[#9F1239]" />
                    <span>Suivre mon ticket</span>
                  </Link>
                </div>

                {/* Signature éditoriale */}
                <div className="pt-2 text-xs italic text-stone-500 flex items-center justify-center lg:justify-start gap-2">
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
                      alt="Christaline Shop Affiche Officielle"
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
        {/* BANNIÈRE VENTES EN GROUPE / ACHATS GROUPÉS VIP */}
        {/* ============================================================ */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#1C1716] text-white rounded-[2rem] p-7 sm:p-11 shadow-2xl border border-[#D49A35]/30 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="absolute -right-24 -top-24 w-72 h-72 bg-[#9F1239]/25 rounded-full blur-3xl pointer-events-none" />
            <div className="space-y-4 max-w-xl text-center md:text-left relative z-10">
              <div className="inline-flex items-center gap-2 bg-[#D49A35]/15 border border-[#D49A35]/40 text-[#E5B85C] px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.14em]">
                <Sparkles className="w-3.5 h-3.5 text-[#E5B85C]" />
                <span>Sélection VIP • Commandes Groupées</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black font-serif leading-tight">
                Ventes en Groupe : Tarifs grossistes à date fixe
              </h2>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                Rejoignez nos commandes groupées sélectionnées par Christaline Shop. Chaque article dispose d&apos;une <strong className="text-white">quantité minimum</strong> et d&apos;une <strong className="text-white">date garantie de commande</strong>.
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-1 text-xs text-stone-300">
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Tarif réduit dès 1 pièce</span>
                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-[#E5B85C]" /> Date d&apos;expédition garantie</span>
              </div>
            </div>

            <div className="shrink-0 w-full md:w-auto relative z-10">
              <Link
                href="/ventes-groupees"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#D49A35] to-[#B47B1D] hover:from-[#E5B85C] hover:to-[#C58A1E] text-[#161211] font-black px-7 py-4 rounded-full text-sm shadow-lg transition-all hover:scale-102"
              >
                <Users className="w-4 h-4" />
                <span>Découvrir les Ventes Groupées</span>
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
              Ce que vous pouvez commander
            </h2>
            <p className="text-stone-600 text-sm max-w-lg mx-auto">
              Repéré sur Shein, Temu ou ailleurs ? Envoyez-nous simplement le lien et nous nous occupons de tout.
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
                <span className="text-[10px] font-bold text-[#9F1239] bg-[#FAF7F5] border border-[#EAE1DA] py-1 rounded-full">
                  {cat.tag}
                </span>
              </div>
            ))}
          </div>

          <div className="text-center">
            <p className="text-xs text-stone-500 italic">
              ... et bien plus encore : bijoux, sacs, accessoires téléphonie, décoration, perruques, layettes.
            </p>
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
                Votre commande en 4 étapes
              </h2>
              <p className="text-stone-600 text-sm max-w-lg mx-auto">
                De la sélection de vos articles jusqu&apos;à la remise en main propre au Bénin.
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
                  <span>Modes &amp; Délais au Bénin</span>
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
              Besoin d&apos;assistance pour un article ?
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
              Notre équipe vous répond sur WhatsApp 7j/7 pour vous accompagner dans le choix de vos articles et le suivi de vos colis.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <a
                href={getWhatsAppDirectUrl(settings?.whatsappNumber || '0154072488', "Bonjour Christaline Shop, j'aimerais une assistance pour une commande")}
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
                alt="Christaline Shop Affiche Grand Format"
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
