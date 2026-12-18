'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Box, ShoppingBag, Phone, Clock, ShieldCheck, MessageCircle, Users, Globe } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { formatPhoneNumber, getWhatsAppDirectUrl } from '@/lib/settings';
import { trackContactClick } from '@/lib/trackingClient';
import { getClientAuthRole, AuthRole } from '@/lib/authClient';

export default function Footer() {
  const { settings, isPlatformRoot, tenantSlug } = useSettings();
  const [authRole, setAuthRole] = useState<AuthRole>('none');

  useEffect(() => {
    const updateRole = () => setAuthRole(getClientAuthRole());
    updateRole();
    window.addEventListener('storage', updateRole);
    window.addEventListener('cs-auth-change', updateRole);
    return () => {
      window.removeEventListener('storage', updateRole);
      window.removeEventListener('cs-auth-change', updateRole);
    };
  }, []);

  const prefix = !isPlatformRoot && tenantSlug ? `/s/${tenantSlug}` : '';
  const phone = settings?.phone || '0154072488';
  const waNumber = settings?.whatsappNumber || '0154072488';
  const groupLink = settings?.whatsappGroupLink;

  return (
    <footer className="bg-[#161211] text-stone-300 pt-16 pb-12 border-t-2 border-[#D49A35]/40 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-stone-800/90">
          
          {/* Colonne 1 : Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#1C1716] via-[#4C0D1E] to-[#9F1239] text-white shadow-md border border-[#D49A35]/50">
                {isPlatformRoot ? (
                  <Box className="w-5 h-5 text-[#E5B85C]" />
                ) : (
                  <ShoppingBag className="w-5 h-5 text-[#E5B85C]" />
                )}
              </div>
              <span className="text-xl font-black text-white font-serif tracking-tight">
                {isPlatformRoot ? 'KargoSpace' : (settings?.storeName || 'Ma Boutique')}{' '}
                <span className="text-[#E5B85C] text-[10px] font-sans font-bold tracking-[0.18em]">
                  {isPlatformRoot ? 'SAAS' : 'IMPORT'}
                </span>
              </span>
            </div>
            <p className="text-stone-400 text-sm leading-relaxed">
              {isPlatformRoot
                ? "La plateforme SaaS conçue pour les importateurs, transitaires et personal shoppers : gérez vos tarifs, vos devis en FCFA, vos clients et vos suivis colis dans votre propre espace."
                : `Votre espace dédié pour commander facilement depuis la Chine, la France, la Turquie et le monde entier avec suivi colis en direct.`
              }
            </p>
          </div>

          {/* Colonne 2 : Liens Rapides */}
          <div className="space-y-4">
            <h3 className="text-white font-serif font-bold text-base tracking-wide border-l-2 border-[#9F1239] pl-3">
              {isPlatformRoot ? 'Plateforme SaaS' : 'Accès Rapide'}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {isPlatformRoot ? (
                <>
                  <li>
                    <Link href="/creer-boutique" className="hover:text-[#F3E6CE] transition-colors flex items-center gap-2 text-[#E5B85C] font-bold">
                      <span>+</span> Créer mon espace (7j Gratuits)
                    </Link>
                  </li>
                  <li>
                    <Link href="/#fonctionnement" className="hover:text-[#E5B85C] transition-colors flex items-center gap-2">
                      <span className="text-[#9F1239]">›</span> Fonctionnalités &amp; Tarifs
                    </Link>
                  </li>
                  <li>
                    <Link href="/#origines" className="hover:text-[#E5B85C] transition-colors flex items-center gap-2">
                      <span className="text-[#9F1239]">›</span> Chine, France, Turquie &amp; Monde
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin" className="hover:text-[#E5B85C] transition-colors flex items-center gap-2">
                      <span className="text-[#9F1239]">›</span> Connexion Espace Admin
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link href={`${prefix}/#commander`} className="hover:text-[#E5B85C] transition-colors flex items-center gap-2">
                      <span className="text-[#9F1239]">›</span> Passer une commande
                    </Link>
                  </li>
                  <li>
                    <Link href={`${prefix}/ventes-groupees`} className="hover:text-[#F3E6CE] transition-colors flex items-center gap-2 text-[#E5B85C] font-bold">
                      <span>✦</span> Ventes en Groupe
                    </Link>
                  </li>
                  <li>
                    <Link href={`${prefix}/suivi`} className="hover:text-[#E5B85C] transition-colors flex items-center gap-2">
                      <span className="text-[#9F1239]">›</span> Suivre mon colis
                    </Link>
                  </li>
                </>
              )}
              {authRole !== 'none' && (
                <li>
                  <Link 
                    href={authRole === 'super-admin' ? '/super-admin' : `${prefix}/admin`} 
                    className="hover:text-[#F3E6CE] transition-colors flex items-center gap-2 text-[#E5B85C] font-semibold"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#E5B85C]" />
                    <span>{authRole === 'super-admin' ? 'Console Super Admin' : 'Mon Espace Admin'}</span>
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Colonne 3 : Origines supportées */}
          <div className="space-y-4">
            <h3 className="text-white font-serif font-bold text-base tracking-wide border-l-2 border-[#D49A35] pl-3">
              Origines &amp; Plateformes
            </h3>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="bg-[#211B19] text-white px-3 py-1 rounded-full border border-stone-700 font-semibold">🇨🇳 Chine (1688, Shein, Temu)</span>
              <span className="bg-[#211B19] text-[#E5B85C] px-3 py-1 rounded-full border border-stone-700 font-semibold">🇫🇷 France (Zara, Amazon)</span>
              <span className="bg-[#211B19] text-rose-300 px-3 py-1 rounded-full border border-stone-700 font-semibold">🇹🇷 Turquie (Trendyol)</span>
              <span className="bg-[#211B19] text-stone-300 px-3 py-1 rounded-full border border-stone-700 font-semibold">🌍 USA &amp; Dubaï</span>
            </div>
            <div className="pt-2 text-xs text-[#E5B85C] font-medium flex items-center gap-1.5">
              <Clock className="w-4 h-4 shrink-0" />
              <span>Modes : <strong className="text-white">Aérien &amp; Maritime</strong></span>
            </div>
          </div>

          {/* Colonne 4 : SaaS Info ou Contact Boutique */}
          <div className="space-y-4">
            {isPlatformRoot ? (
              <>
                <h3 className="text-white font-serif font-bold text-base tracking-wide border-l-2 border-emerald-500 pl-3">
                  Démarrez en 30 secondes
                </h3>
                <p className="text-xs text-stone-400 leading-relaxed">
                  Configurez votre propre grille tarifaire (prix au kg, CBM bateau, devises EUR/USD/CNY/TRY, commissions) et partagez votre lien à vos clients.
                </p>
                <Link
                  href="/creer-boutique"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#9F1239] hover:bg-[#881337] text-white font-bold text-xs shadow-md transition-all"
                >
                  <Globe className="w-4 h-4 text-[#E5B85C]" />
                  <span>Ouvrir mon espace (7j Gratuits)</span>
                </Link>
              </>
            ) : (
              <>
                <h3 className="text-white font-serif font-bold text-base tracking-wide border-l-2 border-emerald-500 pl-3">
                  Contact &amp; Réservation
                </h3>
                <div className="space-y-2.5 text-sm">
                  {groupLink && (
                    <a 
                      href={groupLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={() => trackContactClick('whatsapp', 'footer_whatsapp_group')}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-emerald-950 to-teal-950 border border-emerald-500/40 text-emerald-200 font-medium"
                    >
                      <Users className="w-5 h-5 text-emerald-400 shrink-0" />
                      <span className="font-bold text-white text-xs">Rejoindre le Groupe VIP ↗</span>
                    </a>
                  )}
                  <a 
                    href={getWhatsAppDirectUrl(waNumber)} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={() => trackContactClick('whatsapp', 'footer_whatsapp_direct')}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-[#211B19] border border-emerald-800/60 text-emerald-300 font-medium"
                  >
                    <MessageCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div>
                      <div className="text-xs text-stone-400">WhatsApp officiel</div>
                      <div className="font-bold text-white text-base font-mono">{waNumber}</div>
                    </div>
                  </a>
                  <a 
                    href={`tel:${phone}`} 
                    onClick={() => trackContactClick('phone', 'footer_phone_call')}
                    className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#211B19] border border-stone-800 text-stone-300 text-xs"
                  >
                    <Phone className="w-4 h-4 text-[#E5B85C] shrink-0" />
                    <span>Appel : <strong className="font-mono text-white">{formatPhoneNumber(phone)}</strong></span>
                  </a>
                </div>
              </>
            )}
          </div>

        </div>

        {/* Bas de page */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} {isPlatformRoot ? 'KargoSpace SaaS' : (settings?.storeName || 'KargoSpace')}. Tous droits réservés.</p>
          <p className="text-center sm:text-right">
            {isPlatformRoot
              ? 'Plateforme SaaS multi-espaces pour importateurs • Chine, France, Turquie & International'
              : 'Propulsé par KargoSpace • Importation Internationale'}
          </p>
        </div>
      </div>
    </footer>
  );
}
