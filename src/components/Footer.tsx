'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, Crown, Heart, Phone, Clock, ShieldCheck, MessageCircle, Users } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { formatPhoneNumber, getWhatsAppDirectUrl } from '@/lib/settings';
import { trackContactClick } from '@/lib/trackingClient';
import { getClientAuthRole, AuthRole } from '@/lib/authClient';

export default function Footer() {
  const { settings } = useSettings();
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

  const phone = settings?.phone || '0154072488';
  const waNumber = settings?.whatsappNumber || '0154072488';
  const groupLink = settings?.whatsappGroupLink;

  return (
    <footer className="bg-[#161211] text-stone-300 pt-16 pb-12 border-t-2 border-[#D49A35]/40 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-stone-800/90">
          
          {/* Colonne 1 : Maison & Citation éditoriale */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#9F1239] to-[#700D28] text-white shadow-md border border-[#D49A35]/40">
                <Crown className="w-4 h-4 absolute -top-2 text-[#E5B85C]" />
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="text-xl font-black text-white font-serif tracking-tight">
                {settings?.storeName || 'Christaline'} <span className="text-[#E5B85C] text-xs font-sans font-bold tracking-[0.18em]">SHOP</span>
              </span>
            </div>
            <p className="text-stone-400 text-sm leading-relaxed">
              Votre plateforme de confiance pour importer facilement depuis la <strong className="text-stone-200">Chine</strong> (1688, Alibaba, Shein, Temu), la <strong className="text-stone-200">France</strong> (Zara, Amazon, Sephora), la <strong className="text-stone-200">Turquie</strong> (Trendyol) et le reste du monde.
            </p>
            <div className="bg-[#211B19] p-4 rounded-2xl border border-[#D49A35]/20 text-xs text-[#F3E6CE] flex items-start gap-2.5">
              <Heart className="w-4 h-4 text-[#D49A35] shrink-0 mt-0.5" />
              <p className="italic leading-relaxed">
                &ldquo;Merci pour votre patience. La qualité vaut parfois quelques jours d’attente.&rdquo;
              </p>
            </div>
          </div>

          {/* Colonne 2 : Liens Rapides */}
          <div className="space-y-4">
            <h3 className="text-white font-serif font-bold text-base tracking-wide border-l-2 border-[#9F1239] pl-3">
              Accès Rapide
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/#commander" className="hover:text-[#E5B85C] transition-colors flex items-center gap-2">
                  <span className="text-[#9F1239]">›</span> Passer une précommande
                </Link>
              </li>
              <li>
                <Link href="/ventes-groupees" className="hover:text-[#F3E6CE] transition-colors flex items-center gap-2 text-[#E5B85C] font-bold">
                  <span>✦</span> Ventes en Groupe (VIP)
                </Link>
              </li>
              <li>
                <Link href="/suivi" className="hover:text-[#E5B85C] transition-colors flex items-center gap-2">
                  <span className="text-[#9F1239]">›</span> Suivre mon colis avec mon Ticket
                </Link>
              </li>
              <li>
                <Link href="/#fonctionnement" className="hover:text-[#E5B85C] transition-colors flex items-center gap-2">
                  <span className="text-[#9F1239]">›</span> Comment fonctionne le service
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-[#E5B85C] transition-colors flex items-center gap-2">
                  <span className="text-[#9F1239]">›</span> Questions fréquentes &amp; Tarifs
                </Link>
              </li>
              <li>
                <Link href="/creer-boutique" className="hover:text-[#F3E6CE] transition-colors flex items-center gap-2 text-[#E5B85C] font-semibold">
                  <span className="text-[#E5B85C]">+</span> Créer ma propre boutique SaaS
                </Link>
              </li>
              {authRole !== 'none' && (
                <li>
                  <Link 
                    href={authRole === 'super-admin' ? '/super-admin' : '/admin'} 
                    className="hover:text-[#F3E6CE] transition-colors flex items-center gap-2 text-[#E5B85C] font-semibold"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#E5B85C]" />
                    <span>{authRole === 'super-admin' ? 'Espace Super Admin (Connecté)' : 'Espace Admin (Connecté)'}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Colonne 3 : Plateformes & Catégories */}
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
            <p className="text-stone-400 text-xs leading-relaxed">
              Robes de soirée, costumes de mariage, chaussures habillées, maquillage &amp; pinceaux, vestes &amp; doudounes, joggings molletonnés, sacs et accessoires.
            </p>
            <div className="pt-2 text-xs text-[#E5B85C] font-medium flex items-center gap-1.5">
              <Clock className="w-4 h-4 shrink-0" />
              <span>Délais : <strong className="text-white">Aérien (≤ 1 mois) • Maritime (2 à 3 mois)</strong></span>
            </div>
          </div>

          {/* Colonne 4 : Contact Officiel */}
          <div className="space-y-4">
            <h3 className="text-white font-serif font-bold text-base tracking-wide border-l-2 border-emerald-500 pl-3">
              Contact &amp; Réservation
            </h3>
            <p className="text-xs text-stone-400">
              Les commandes se font uniquement sur réservation avec acompte validé.
            </p>
            <div className="space-y-2.5 text-sm">
              {groupLink && (
                <a 
                  href={groupLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  onClick={() => trackContactClick('whatsapp', 'footer_whatsapp_group')}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-emerald-950 to-teal-950 border border-emerald-500/40 text-emerald-200 hover:border-emerald-400 transition-colors font-medium"
                >
                  <Users className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">Communauté WhatsApp</div>
                    <div className="font-bold text-white text-xs">Rejoindre le Groupe VIP ↗</div>
                  </div>
                </a>
              )}

              <a 
                href={getWhatsAppDirectUrl(waNumber)} 
                target="_blank" 
                rel="noopener noreferrer"
                onClick={() => trackContactClick('whatsapp', 'footer_whatsapp_direct')}
                className="flex items-center gap-3 p-3 rounded-2xl bg-[#211B19] border border-emerald-800/60 text-emerald-300 hover:bg-emerald-950/60 transition-colors font-medium"
              >
                <MessageCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs text-stone-400">WhatsApp officiel (Bénin)</div>
                  <div className="font-bold text-white text-base font-mono">{waNumber}</div>
                </div>
              </a>

              <a 
                href={`tel:${phone}`} 
                onClick={() => trackContactClick('phone', 'footer_phone_call')}
                className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#211B19] hover:bg-stone-800 border border-stone-800 text-stone-300 transition-colors text-xs"
              >
                <Phone className="w-4 h-4 text-[#E5B85C] shrink-0" />
                <span>Appel direct : <strong className="font-mono text-white">{formatPhoneNumber(phone)}</strong></span>
              </a>
            </div>
          </div>

        </div>

        {/* Bas de page */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} {settings?.storeName || 'Christaline Shop'}. Tous droits réservés.</p>
          <p className="text-center sm:text-right">
            Service de commande et transit sécurisé • Bénin (Cotonou, Calavi, Porto-Novo) &amp; International
          </p>
        </div>
      </div>
    </footer>
  );
}
