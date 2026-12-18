'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ShoppingBag, 
  Crown, 
  Heart, 
  Truck, 
  Phone, 
  Search, 
  PlusCircle, 
  ShieldCheck, 
  Menu, 
  X, 
  MessageCircle, 
  Users, 
  ChevronRight
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { getWhatsAppActionUrl } from '@/lib/settings';
import { trackContactClick } from '@/lib/trackingClient';
import { getClientAuthRole, AuthRole } from '@/lib/authClient';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authRole, setAuthRole] = useState<AuthRole>('none');
  const { settings } = useSettings();

  useEffect(() => {
    const updateRole = () => {
      setAuthRole(getClientAuthRole());
    };
    updateRole();
    window.addEventListener('storage', updateRole);
    window.addEventListener('cs-auth-change', updateRole);
    return () => {
      window.removeEventListener('storage', updateRole);
      window.removeEventListener('cs-auth-change', updateRole);
    };
  }, []);

  const hasGroup = !!(settings.whatsappGroupLink && settings.whatsappGroupLink.trim());
  const isGroupTarget = settings.whatsappButtonTarget === 'group' && hasGroup;
  const whatsAppActionUrl = getWhatsAppActionUrl(
    settings, 
    "Bonjour Christaline Shop, je souhaite des renseignements pour une commande"
  );

  return (
    <header className="sticky top-0 z-50 bg-[#FAF7F5]/90 backdrop-blur-xl border-b border-[#EAE1DA] transition-colors">
      
      {/* Barre éditoriale supérieure - Espresso & Or Champagne */}
      <div className="bg-[#1C1716] text-[#F5EFEA] text-[11px] sm:text-xs py-1.5 px-3 sm:px-6 border-b border-[#D49A35]/25">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          
          <div className="flex items-center gap-2 font-medium truncate">
            <Truck className="w-3.5 h-3.5 text-[#D49A35] shrink-0" />
            <span className="truncate tracking-wide">
              Bénin : <strong className="text-white font-semibold">Aérien ≤ 1 mois</strong> <span className="text-[#D49A35]/70 mx-1">•</span> <strong className="text-white font-semibold">Maritime 2-3 mois</strong>
            </span>
            <span className="hidden md:inline text-[#D49A35] font-semibold tracking-widest text-[10px] uppercase ml-2">
              • Shein &amp; Temu Officiel
            </span>
          </div>

          <div className="flex items-center shrink-0">
            <a 
              href={whatsAppActionUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              onClick={() => trackContactClick('whatsapp', isGroupTarget ? 'navbar_top_group' : 'navbar_top_direct')}
              className="flex items-center gap-1.5 hover:text-[#D49A35] bg-white/10 hover:bg-white/15 px-2.5 py-0.5 rounded-full font-semibold transition-colors"
              title={isGroupTarget ? "Rejoindre le Groupe WhatsApp" : "Discuter sur WhatsApp"}
            >
              <MessageCircle className="w-3 h-3 text-emerald-400 fill-emerald-400 shrink-0" />
              <span className="hidden xs:inline text-stone-300">WhatsApp :</span>
              <span className="font-mono text-white">{settings.whatsappNumber || '0154072488'}</span>
              {hasGroup && isGroupTarget && (
                <span className="hidden sm:inline text-[9px] bg-emerald-600 text-white px-1.5 py-0.2 rounded-full font-bold ml-0.5">
                  VIP
                </span>
              )}
            </a>
          </div>

        </div>
      </div>

      {/* Navigation principale */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo Maison Christaline */}
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3.5 group shrink-0">
            <div className="relative flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#9F1239] to-[#700D28] text-white shadow-md shadow-[#9F1239]/20 group-hover:scale-105 transition-transform border border-[#D49A35]/40">
              <Crown className="w-4 h-4 sm:w-5 sm:h-5 absolute -top-2 text-[#E5B85C] drop-shadow-xs" />
              <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
              <Heart className="w-2 h-2 sm:w-2.5 sm:h-2.5 absolute bottom-1.5 right-1.5 text-[#F3E6CE] fill-[#F3E6CE]" />
            </div>

            <div className="flex flex-col">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-[#1C1716] font-serif leading-none flex items-center gap-1.5">
                {settings.storeName || 'Christaline'}
                <span className="text-[#925E0E] text-[9px] sm:text-[10px] uppercase tracking-[0.2em] font-sans font-extrabold bg-[#F3E6CE]/70 px-1.5 py-0.5 rounded-md border border-[#D49A35]/30">
                  SHOP
                </span>
              </span>
              <span className="text-[10px] sm:text-[11px] font-semibold text-stone-500 tracking-[0.14em] uppercase mt-1 truncate max-w-[175px] sm:max-w-none">
                Maison de Précommandes • Bénin
              </span>
            </div>
          </Link>

          {/* Liens Desktop */}
          <nav className="hidden lg:flex items-center gap-7">
            <Link 
              href="/#commander" 
              className="text-[#1C1716] hover:text-[#9F1239] font-semibold text-sm transition-colors flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4 text-[#9F1239]" />
              <span>Commander</span>
            </Link>

            <Link 
              href="/ventes-groupees" 
              className="text-[#6E4506] hover:text-[#9F1239] font-bold text-sm transition-all flex items-center gap-1.5 bg-[#F3E6CE]/65 hover:bg-[#F3E6CE] px-3 py-1.5 rounded-full border border-[#D49A35]/35"
            >
              <Users className="w-4 h-4 text-[#B47B1D]" />
              <span>Ventes en Groupe</span>
              <span className="bg-[#9F1239] text-white text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider">VIP</span>
            </Link>

            <Link 
              href="/suivi" 
              className="text-[#1C1716] hover:text-[#9F1239] font-semibold text-sm transition-colors flex items-center gap-1.5"
            >
              <Search className="w-4 h-4 text-[#B47B1D]" />
              <span>Suivi Colis</span>
            </Link>

            <Link 
              href="/#fonctionnement" 
              className="text-stone-600 hover:text-[#1C1716] font-medium text-sm transition-colors"
            >
              Fonctionnement
            </Link>

            <Link
              href="/creer-boutique"
              className="text-[#9F1239] hover:text-[#881337] font-bold text-xs bg-[#FAF7F5] hover:bg-[#F3E6CE]/50 border border-[#EAE1DA] px-3 py-1.5 rounded-full transition-colors"
            >
              + Créer ma boutique
            </Link>

            {authRole === 'admin' && (
              <Link 
                href="/admin" 
                className="text-[#9F1239] hover:text-[#881337] font-bold text-xs bg-[#9F1239]/8 hover:bg-[#9F1239]/15 border border-[#9F1239]/25 px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5"
                title="Espace Administrateur (Session connectée)"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#9F1239]" />
                <span>Admin</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Session active" />
              </Link>
            )}

            {authRole === 'super-admin' && (
              <div className="flex items-center gap-1.5">
                <Link 
                  href="/admin" 
                  className="text-stone-700 hover:text-stone-900 font-bold text-xs bg-stone-100 hover:bg-stone-200 border border-stone-200 px-2.5 py-1.5 rounded-full transition-all flex items-center gap-1"
                  title="Tableau de bord Admin"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#9F1239]" />
                  <span>Admin</span>
                </Link>
                <Link 
                  href="/super-admin" 
                  className="text-[#6E4506] font-black text-xs bg-gradient-to-r from-[#F3E6CE] to-[#E9D1A3] border border-[#D49A35]/50 px-3 py-1.5 rounded-full transition-all flex items-center gap-1 shadow-2xs"
                  title="Espace Super Admin"
                >
                  <Crown className="w-3.5 h-3.5 text-[#925E0E]" />
                  <span>Super Admin</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Session active" />
                </Link>
              </div>
            )}
          </nav>

          {/* Boutons d'action Desktop */}
          <div className="hidden lg:flex items-center gap-2.5">
            <a
              href={whatsAppActionUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackContactClick('whatsapp', isGroupTarget ? 'navbar_desktop_group' : 'navbar_desktop_direct')}
              className="flex items-center gap-1.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 px-3.5 py-2 rounded-full text-xs font-bold shadow-2xs transition-all hover:-translate-y-0.5"
              title={isGroupTarget ? "Rejoindre le Groupe WhatsApp" : "Discuter sur WhatsApp"}
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
              <span>{isGroupTarget ? 'Groupe VIP' : 'WhatsApp'}</span>
            </a>

            <Link
              href="/#commander"
              className="flex items-center gap-1.5 bg-[#9F1239] hover:bg-[#881337] text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-md shadow-[#9F1239]/20 transition-all hover:-translate-y-0.5"
            >
              <span>Passer Commande</span>
            </Link>
          </div>

          {/* Contrôles Mobile */}
          <div className="lg:hidden flex items-center gap-1.5">
            <Link 
              href="/suivi"
              className="px-3 py-2 text-[#1C1716] hover:text-[#9F1239] rounded-full bg-white border border-[#EAE1DA] flex items-center gap-1.5 text-xs font-bold shadow-2xs"
              title="Suivre mon ticket"
            >
              <Search className="w-3.5 h-3.5 text-[#9F1239]" />
              <span className="hidden xs:inline">Suivi</span>
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#1C1716] hover:text-[#9F1239] rounded-full bg-white hover:bg-[#F4EFEA] border border-[#EAE1DA] cursor-pointer shadow-2xs"
              aria-label="Menu de navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FAF7F5] border-b border-[#EAE1DA] px-4 pt-3 pb-6 space-y-2.5 shadow-2xl animate-fade-in">
          
          <Link
            href="/#commander"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between p-3.5 rounded-2xl bg-white text-[#1C1716] border border-[#9F1239]/25 font-bold transition-colors active:scale-98 shadow-2xs"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#9F1239] text-white flex items-center justify-center shrink-0">
                <PlusCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-black text-[#1C1716]">Commander</div>
                <div className="text-[11px] font-normal text-stone-500">Demander un devis en FCFA</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#9F1239]" />
          </Link>

          <Link
            href="/ventes-groupees"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F3E6CE]/55 text-[#1C1716] border border-[#D49A35]/40 font-bold transition-colors active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#B47B1D] text-white flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-black flex items-center gap-1.5">
                  <span>Ventes en Groupe</span>
                  <span className="bg-[#9F1239] text-white text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase">VIP</span>
                </div>
                <div className="text-[11px] font-normal text-[#6E4506]">Commandes groupées à date fixe</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B47B1D]" />
          </Link>

          <Link
            href="/suivi"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between p-3.5 rounded-2xl bg-white hover:bg-[#F4EFEA] border border-[#EAE1DA] font-bold text-[#1C1716] transition-colors active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F4EFEA] text-[#9F1239] flex items-center justify-center shrink-0">
                <Search className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-black">Suivi Colis</div>
                <div className="text-[11px] font-normal text-stone-500">Consulter mon devis &amp; ticket</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-stone-400" />
          </Link>

          <Link
            href="/#fonctionnement"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between p-3.5 rounded-2xl bg-white hover:bg-[#F4EFEA] border border-[#EAE1DA] font-bold text-[#1C1716] transition-colors active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F4EFEA] text-[#B47B1D] flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-black">Fonctionnement</div>
                <div className="text-[11px] font-normal text-stone-500">Délais Aérien (≤ 1 mois) &amp; Mer (2-3 mois)</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-stone-400" />
          </Link>

          <Link
            href="/creer-boutique"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between p-3.5 rounded-2xl bg-[#1C1716] text-white border border-[#D49A35]/40 font-bold transition-colors active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#D49A35] text-[#1C1716] flex items-center justify-center shrink-0">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-black text-[#F3E6CE]">Créer ma boutique SaaS</div>
                <div className="text-[11px] font-normal text-stone-300">Essai gratuit 7 jours • Votre propre espace</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#E5B85C]" />
          </Link>

          {authRole === 'admin' && (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-[#9F1239]/10 border border-[#9F1239]/25 text-[#9F1239] font-bold transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#9F1239] text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-black flex items-center gap-1.5">
                    <span>Espace Administrateur</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <div className="text-[11px] font-normal text-stone-600">Session connectée • Gérer la boutique</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9F1239]" />
            </Link>
          )}

          {authRole === 'super-admin' && (
            <div className="space-y-2">
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between p-3 rounded-2xl bg-white border border-[#EAE1DA] text-[#1C1716] font-bold transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#9F1239]" />
                  <span className="text-xs">Accéder au Dashboard Admin</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
              </Link>

              <Link
                href="/super-admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-[#F3E6CE] to-[#E9D1A3] border border-[#D49A35]/50 text-[#6E4506] font-bold transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#1C1716] text-[#E5B85C] flex items-center justify-center shrink-0">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-black flex items-center gap-1.5">
                      <span>Espace Super Admin</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>
                    <div className="text-[11px] font-normal text-[#6E4506]">Contrôle des abonnements &amp; FeexPay</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#925E0E]" />
              </Link>
            </div>
          )}

          {/* Contact Rapide */}
          <div className="pt-2 border-t border-[#EAE1DA] space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`tel:${settings.phone || '0154072488'}`}
                onClick={() => trackContactClick('phone', 'navbar_mobile_call')}
                className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-white border border-[#EAE1DA] text-[#1C1716] font-bold text-xs active:bg-[#F4EFEA]"
              >
                <Phone className="w-3.5 h-3.5 text-[#9F1239]" />
                <span>Appeler</span>
              </a>

              <a
                href={whatsAppActionUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContactClick('whatsapp', isGroupTarget ? 'navbar_mobile_group' : 'navbar_mobile_direct')}
                className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-emerald-700 text-white font-bold text-xs shadow-xs active:bg-emerald-800"
                title={isGroupTarget ? "Rejoindre le Groupe WhatsApp" : "Discuter sur WhatsApp"}
              >
                <MessageCircle className="w-3.5 h-3.5 fill-white" />
                <span>{isGroupTarget ? 'Groupe VIP' : 'WhatsApp'}</span>
              </a>
            </div>

            {hasGroup && (
              <a
                href={settings.whatsappGroupLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs active:bg-emerald-100"
              >
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                <span>Communauté / Groupe WhatsApp</span>
              </a>
            )}
          </div>

        </div>
      )}

    </header>
  );
}
