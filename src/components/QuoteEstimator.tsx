'use client';

import React, { useState, useMemo } from 'react';
import { Calculator, Plane, Ship, Sparkles } from 'lucide-react';
import { DEFAULT_PRICING_CONFIG, PricingConfig } from '@/lib/settings';

interface QuoteEstimatorProps {
  pricingConfig?: PricingConfig;
  storeName?: string;
}

export default function QuoteEstimator({ pricingConfig, storeName }: QuoteEstimatorProps) {
  const pc = pricingConfig || DEFAULT_PRICING_CONFIG;

  const [currency, setCurrency] = useState<'EUR' | 'USD' | 'CNY' | 'TRY'>('EUR');
  const [itemPrice, setItemPrice] = useState<number>(30);
  const [shippingMode, setShippingMode] = useState<'air' | 'sea'>('air');
  const [quantityMetric, setQuantityMetric] = useState<number>(1.5);

  const estimate = useMemo(() => {
    const rate = pc.exchangeRates?.[currency] || DEFAULT_PRICING_CONFIG.exchangeRates[currency];
    const articleCFA = Math.round((Number(itemPrice) || 0) * rate);
    const freightCFA =
      shippingMode === 'air'
        ? Math.round((Number(quantityMetric) || 0) * pc.airRatePerKgCFA)
        : Math.round((Number(quantityMetric) || 0) * pc.seaRatePerCbmCFA);
    const rawCommission = Math.round((articleCFA * (pc.commissionPercent || 0)) / 100);
    const serviceFeeCFA = articleCFA > 0 ? Math.max(pc.minServiceFeeCFA || 0, rawCommission) : 0;
    const totalCFA = articleCFA + freightCFA + serviceFeeCFA;
    const depositCFA = Math.round((totalCFA * (pc.defaultDepositPercent || 60)) / 100);

    return {
      rate,
      articleCFA,
      freightCFA,
      serviceFeeCFA,
      totalCFA,
      depositCFA
    };
  }, [pc, currency, itemPrice, shippingMode, quantityMetric]);

  return (
    <div className="bg-white rounded-[2rem] border border-[#EAE1DA] shadow-lg p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EAE1DA] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#9F1239] text-white flex items-center justify-center shadow-xs">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif font-black text-lg text-[#1C1716]">
              Simulateur de Devis Instantané (FCFA)
            </h3>
            <p className="text-xs text-stone-500">
              Estimez votre commande selon la grille officielle de {storeName || 'votre agence'}.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#B47B1D] bg-amber-50 border border-amber-200 px-3 py-1 rounded-full self-start sm:self-center">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Calcul en direct</span>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Contrôles */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone-600 block">
              Devise du site marchand
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as any)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#EAE1DA] bg-[#FAF7F5] text-sm font-bold text-[#1C1716] outline-hidden focus:border-[#9F1239]"
            >
              <option value="EUR">EUR (€) • 1 € = {pc.exchangeRates?.EUR || 660} F</option>
              <option value="USD">USD ($) • 1 $ = {pc.exchangeRates?.USD || 620} F</option>
              <option value="CNY">CNY (¥) • 1 ¥ = {pc.exchangeRates?.CNY || 90} F</option>
              <option value="TRY">TRY (₺) • 1 ₺ = {pc.exchangeRates?.TRY || 20} F</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone-600 block">
              Prix total articles ({currency})
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={itemPrice}
              onChange={(e) => setItemPrice(Number(e.target.value) || 0)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#EAE1DA] bg-[#FAF7F5] text-sm font-mono font-bold text-[#1C1716] outline-hidden focus:border-[#9F1239]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone-600 block">
              Mode d&apos;expédition
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setShippingMode('air');
                  setQuantityMetric(1.5);
                }}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  shippingMode === 'air'
                    ? 'bg-[#1C1716] text-white border-[#1C1716]'
                    : 'bg-[#FAF7F5] text-stone-700 border-[#EAE1DA]'
                }`}
              >
                <Plane className="w-3.5 h-3.5" />
                <span>Aérien (kg)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShippingMode('sea');
                  setQuantityMetric(0.2);
                }}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  shippingMode === 'sea'
                    ? 'bg-[#1C1716] text-white border-[#1C1716]'
                    : 'bg-[#FAF7F5] text-stone-700 border-[#EAE1DA]'
                }`}
              >
                <Ship className="w-3.5 h-3.5" />
                <span>Maritime (CBM)</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone-600 block">
              {shippingMode === 'air' ? 'Poids estimé (kg)' : 'Volume estimé (CBM)'}
            </label>
            <input
              type="number"
              min={0}
              step={shippingMode === 'air' ? '0.5' : '0.1'}
              value={quantityMetric}
              onChange={(e) => setQuantityMetric(Number(e.target.value) || 0)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#EAE1DA] bg-[#FAF7F5] text-sm font-mono font-bold text-[#1C1716] outline-hidden focus:border-[#9F1239]"
            />
          </div>
        </div>

        {/* Résultat */}
        <div className="lg:col-span-5 bg-[#1C1716] text-white rounded-3xl p-6 space-y-3 border border-[#D49A35]/40">
          <div className="flex justify-between text-xs text-stone-300">
            <span>Articles ({itemPrice} {currency})</span>
            <span className="font-mono font-bold">{estimate.articleCFA.toLocaleString('fr-FR')} FCFA</span>
          </div>
          <div className="flex justify-between text-xs text-stone-300">
            <span>Fret {shippingMode === 'air' ? 'aérien' : 'maritime'}</span>
            <span className="font-mono font-bold">{estimate.freightCFA.toLocaleString('fr-FR')} FCFA</span>
          </div>
          <div className="flex justify-between text-xs text-stone-300">
            <span>Commission &amp; dossier ({pc.commissionPercent}%)</span>
            <span className="font-mono font-bold">{estimate.serviceFeeCFA.toLocaleString('fr-FR')} FCFA</span>
          </div>
          <div className="pt-3 border-t border-white/10 flex items-baseline justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E5B85C]">Total Estimé</span>
            <span className="text-2xl font-black font-mono text-[#E5B85C]">
              {estimate.totalCFA.toLocaleString('fr-FR')} FCFA
            </span>
          </div>
          <div className="text-[11px] text-stone-300 bg-white/5 rounded-xl px-3 py-2 flex items-center justify-between">
            <span>Acompte indicatif ({pc.defaultDepositPercent}%) :</span>
            <strong className="font-mono text-white">{estimate.depositCFA.toLocaleString('fr-FR')} FCFA</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
