'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ShoppingBag, 
  Crown, 
  Truck, 
  Phone, 
  Search, 
  PlusCircle, 
  ShieldCheck, 
  Menu, 
  X, 
  MessageCircle, 
  Users, 
  ChevronRight,
  Box,
  Sparkles,
  LogIn
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { getWhatsAppActionUrl } from '@/lib/settings';
import { trackContactClick } from '@/lib/trackingClient';
import { getClientAuthRole, AuthRole } from '@/lib/authClient';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authRole, setAuthRole] = useState<AuthRole>('none');
  const { settings, isPlatformRoot, tenantSlug } = useSettings();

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

  const prefix = !isPlatformRoot && tenantSlug ? `/s/${tenantSlug}` : '';
  const hasGroup = !!(settings.whatsappGroupLink && settings.whatsappGroupLink.trim());
  const isGroupTarget = settings.whatsappButtonTarget === 'group' && hasGroup;
  const whatsAppActionUrl = getWhatsAppActionUrl(
    settings, 
    `Bonjour ${settings.storeName || 'KargoSpace'}, je souhaite des renseignements pour une commande`
  );

  return (
    <header className="sticky top-0 z-50 bg-[#FAF7F5]/90 backdrop-blur-xl border-b border-[#EAE1DA] transition-colors">
      
      {/* Barre supérieure */}
      <div className="bg-[#1C1716] text-[#F5EFEA] text-[11px] sm:text-xs py-1.5 px-3 sm:px-6 border-b border-[#D49A35]/25">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {isPlatformRoot ? (
            <>
              <div className="flex items-center gap-2 font-medium truncate">
                <Box className="w-3.5 h-3.5 text-[#D49A35] shrink-0" />
                <span className="truncate tracking-wide">
                  <strong className="text-white font-semibold">KargoSpace SaaS</strong> <span className="text-[#D49A35]/70 mx-1">•</span> Votre espace de gestion Import (Chine, France, Turquie &amp; Monde)
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-2 text-[11px] text-[#E5B85C] font-bold shrink-0">
                <span>Essai gratuit 7 jours • Sans engagement</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 font-medium truncate">
                <Truck className="w-3.5 h-3.5 text-[#D49A35] shrink-0" />
                <span className="truncate tracking-wide">
                  Import <strong className="text-white font-semibold">Chine • France • Turquie</strong> <span className="text-[#D49A35]/70 mx-1">|</span> Aérien ≤ 1 mois • Mer 2-3 mois
                </span>
              </div>

              <div className="flex items-center shrink-0">
                <a 
                  href={whatsAppActionUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  onClick={() => trackContactClick('whatsapp', isGroupTarget ? 'navbar_top_group' : 'navbar_top_direct')}
                  className="flex items-center gap-1.5 hover:text-[#D49A35] bg-white/10 hover:bg-white/15 px-2.5 py-0.5 rounded-full font-semibold transition-colors"
                >
                  <MessageCircle className="w-3 h-3 text-emerald-400 fill-emerald-400 shrink-0" />
                  <span className="hidden xs:inline text-stone-300">WhatsApp :</span>
                  <span className="font-mono text-white">{settings.whatsappNumber || '0154072488'}</span>
                </a>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Navigation principale */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo */}
          <Link href={prefix || '/'} className="flex items-center gap-2.5 sm:gap-3.5 group shrink-0">
            <div className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-[#1C1716] via-[#4C0D1E] to-[#9F1239] text-white shadow-md shadow-[#9F1239]/20 group-hover:scale-105 transition-transform border border-[#D49A35]/50">
              {isPlatformRoot ? (
                <Box className="w-5 h-5 sm:w-6 sm:h-6 text-[#E5B85C]" />
              ) : (
                <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6 text-[#E5B85C]" />
              )}
            </div>

            <div className="flex flex-col">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-[#1C1716] font-serif leading-none flex items-center gap-1.5">
                {isPlatformRoot ? 'KargoSpace' : (settings.storeName || 'Ma Boutique')}
                <span className="text-[#925E0E] text-[9px] sm:text-[10px] uppercase tracking-[0.18em] font-sans font-extrabold bg-[#F3E6CE]/70 px-1.5 py-0.5 rounded-md border border-[#D49A35]/30">
                  {isPlatformRoot ? 'SAAS' : 'IMPORT'}
                </span>
              </span>
              <span className="text-[10px] sm:text-[11px] font-semibold text-stone-500 tracking-[0.12em] uppercase mt-1 truncate max-w-[185px] sm:max-w-none">
                {isPlatformRoot ? 'Gestion Import & Tarifs' : 'Chine • France • Turquie'}
              </span>
            </div>
          </Link>

          {/* Liens Desktop */}
          {isPlatformRoot ? (
            <nav className="hidden lg:flex items-center gap-7">
              <Link href="/#origines" className="text-[#1C1716] hover:text-[#9F1239] font-semibold text-sm transition-colors">
                Origines Supportées
              </Link>
              <Link href="/#fonctionnement" className="text-[#1C1716] hover:text-[#9F1239] font-semibold text-sm transition-colors">
                Fonctionnalités &amp; Tarifs
              </Link>
              <Link href="/#tarifs" className="text-[#1C1716] hover:text-[#9F1239] font-semibold text-sm transition-colors">
                Abonnement SaaS
              </Link>
              <Link href="/#faq" className="text-stone-600 hover:text-[#1C1716] font-medium text-sm transition-colors">
                FAQ
              </Link>

              {authRole === 'super-admin' && (
                <Link
                  href="/super-admin"
                  className="text-[#6E4506] font-black text-xs bg-gradient-to-r from-[#F3E6CE] to-[#E9D1A3] border border-[#D49A35]/50 px-3 py-1.5 rounded-full flex items-center gap-1"
                >
                  <Crown className="w-3.5 h-3.5 text-[#925E0E]" />
                  <span>Console SaaS</span>
                </Link>
              )}
            </nav>
          ) : (
            <nav className="hidden lg:flex items-center gap-7">
              <Link href={`${prefix}/#commander`} className="text-[#1C1716] hover:text-[#9F1239] font-semibold text-sm transition-colors flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4 text-[#9F1239]" />
                <span>Commander</span>
              </Link>
              <Link href={`${prefix}/ventes-groupees`} className="text-[#6E4506] hover:text-[#9F1239] font-bold text-sm transition-all flex items-center gap-1.5 bg-[#F3E6CE]/65 hover:bg-[#F3E6CE] px-3 py-1.5 rounded-full border border-[#D49A35]/35">
                <Users className="w-4 h-4 text-[#B47B1D]" />
                <span>Ventes en Groupe</span>
              </Link>
              <Link href={`${prefix}/suivi`} className="text-[#1C1716] hover:text-[#9F1239] font-semibold text-sm transition-colors flex items-center gap-1.5">
                <Search className="w-4 h-4 text-[#B47B1D]" />
                <span>Suivi Colis</span>
              </Link>
              {authRole === 'admin' && (
                <Link href={`${prefix}/admin`} className="text-[#9F1239] font-bold text-xs bg-[#9F1239]/8 border border-[#9F1239]/25 px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Mon Admin</span>
                </Link>
              )}
            </nav>
          )}

          {/* Boutons d'action Desktop */}
          {isPlatformRoot ? (
            <div className="hidden lg:flex items-center gap-2.5">
              <Link
                href="/admin"
                className="flex items-center gap-1.5 bg-white hover:bg-[#F4EFEA] text-[#1C1716] border border-[#EAE1DA] px-4 py-2.5 rounded-full text-xs font-bold shadow-2xs transition-all"
              >
                <LogIn className="w-3.5 h-3.5 text-[#9F1239]" />
                <span>Mon Espace Admin</span>
              </Link>
              <Link
                href="/creer-boutique"
                className="flex items-center gap-1.5 bg-[#9F1239] hover:bg-[#881337] text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-md shadow-[#9F1239]/20 transition-all hover:-translate-y-0.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E5B85C]" />
                <span>Créer mon espace (7j Gratuits)</span>
              </Link>
            </div>
          ) : (
            <div className="hidden lg:flex items-center gap-2.5">
              <a
                href={whatsAppActionUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContactClick('whatsapp', isGroupTarget ? 'navbar_desktop_group' : 'navbar_desktop_direct')}
                className="flex items-center gap-1.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 px-3.5 py-2 rounded-full text-xs font-bold shadow-2xs transition-all"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
                <span>WhatsApp</span>
              </a>
              <Link
                href={`${prefix}/#commander`}
                className="flex items-center gap-1.5 bg-[#9F1239] hover:bg-[#881337] text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-md transition-all"
              >
                <span>Passer Commande</span>
              </Link>
            </div>
          )}

          {/* Contrôles Mobile */}
          <div className="lg:hidden flex items-center gap-1.5">
            {isPlatformRoot ? (
              <Link
                href="/creer-boutique"
                className="px-3.5 py-2 text-white rounded-full bg-[#9F1239] text-xs font-bold shadow-2xs"
              >
                Créer espace
              </Link>
            ) : (
              <Link
                href={`${prefix}/suivi`}
                className="px-3 py-2 text-[#1C1716] rounded-full bg-white border border-[#EAE1DA] flex items-center gap-1.5 text-xs font-bold shadow-2xs"
              >
                <Search className="w-3.5 h-3.5 text-[#9F1239]" />
                <span className="hidden xs:inline">Suivi</span>
              </Link>
            )}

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
          {isPlatformRoot ? (
            <>
              <Link
                href="/creer-boutique"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#9F1239] text-white font-bold"
              >
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-[#E5B85C]" />
                  <div>
                    <div className="text-sm font-black">Créer mon espace (7j Gratuits)</div>
                    <div className="text-[11px] text-rose-100">Lancez votre plateforme d&apos;importation</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4" />
              </Link>

              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#EAE1DA] text-[#1C1716] font-bold"
              >
                <div className="flex items-center gap-3">
                  <LogIn className="w-5 h-5 text-[#9F1239]" />
                  <div>
                    <div className="text-sm font-black">Connexion Espace Admin</div>
                    <div className="text-[11px] text-stone-500">Gérer vos tarifs, devis et clients</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400" />
              </Link>

              <Link href="/#fonctionnement" onClick={() => setMobileMenuOpen(false)} className="block p-3 rounded-xl bg-white border border-[#EAE1DA] text-xs font-bold text-[#1C1716]">
                Fonctionnalités &amp; Grille Tarifaire
              </Link>
              <Link href="/#tarifs" onClick={() => setMobileMenuOpen(false)} className="block p-3 rounded-xl bg-white border border-[#EAE1DA] text-xs font-bold text-[#1C1716]">
                Tarifs SaaS
              </Link>
            </>
          ) : (
            <>
              <Link href={`${prefix}/#commander`} onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#9F1239]/25 font-bold text-[#1C1716]">
                <span className="text-sm">Commander</span>
                <ChevronRight className="w-4 h-4 text-[#9F1239]" />
              </Link>
              <Link href={`${prefix}/ventes-groupees`} onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F3E6CE]/55 border border-[#D49A35]/40 font-bold text-[#1C1716]">
                <span className="text-sm">Ventes en Groupe</span>
                <ChevronRight className="w-4 h-4 text-[#B47B1D]" />
              </Link>
              <Link href={`${prefix}/suivi`} onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#EAE1DA] font-bold text-[#1C1716]">
                <span className="text-sm">Suivi Colis</span>
                <ChevronRight className="w-4 h-4 text-stone-400" />
              </Link>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <a href={`tel:${settings.phone || '0154072488'}`} className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-white border border-[#EAE1DA] text-[#1C1716] font-bold text-xs">
                  <Phone className="w-3.5 h-3.5 text-[#9F1239]" />
                  <span>Appeler</span>
                </a>
                <a href={whatsAppActionUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-emerald-700 text-white font-bold text-xs">
                  <MessageCircle className="w-3.5 h-3.5 fill-white" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </>
          )}
        </div>
      )}

    </header>
  );
}
