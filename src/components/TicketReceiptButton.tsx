'use client';

import React from 'react';
import { Printer } from 'lucide-react';
import { TicketOrder } from '@/lib/types';

interface TicketReceiptButtonProps {
  ticket: TicketOrder;
  storeName?: string;
  phone?: string;
  city?: string;
  className?: string;
  label?: string;
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function TicketReceiptButton({
  ticket,
  storeName = 'KargoSpace',
  phone = '',
  city = 'Cotonou',
  className = '',
  label = 'Reçu / Facture PDF'
}: TicketReceiptButtonProps) {
  const handlePrint = () => {
    if (typeof window === 'undefined') return;
    const win = window.open('', '_blank', 'width=820,height=900');
    if (!win) {
      alert('Veuillez autoriser les pop-ups pour imprimer ou enregistrer votre reçu en PDF.');
      return;
    }

    const totalCFA = Number(ticket.quote?.grandTotalCFA || 0);
    const depositPaid = Number(ticket.quote?.depositPaidCFA || 0);
    const balanceDue = Math.max(0, Number(ticket.quote?.balanceRemainingCFA ?? totalCFA - depositPaid));
    const trackingUrl = `${window.location.origin}/ticket/${encodeURIComponent(ticket.id)}`;

    const itemsRows = (ticket.items || [])
      .map(
        (it, idx) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #eee;">${idx + 1}. ${escapeHtml(it.name || it.platform || 'Article')}<br/><small style="color:#666;">${escapeHtml(it.platform)}${it.variant ? ' • ' + escapeHtml(it.variant) : ''}</small></td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;">${it.quantity || 1}</td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;font-family:monospace;">${Number(it.unitPriceCFA || 0).toLocaleString('fr-FR')} F</td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;font-family:monospace;font-weight:bold;">${Number(it.totalItemCFA || (it.quantity || 1) * Number(it.unitPriceCFA || 0)).toLocaleString('fr-FR')} F</td>
      </tr>`
      )
      .join('');

    const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Reçu ${escapeHtml(ticket.id)} — ${escapeHtml(storeName)}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #1C1716; margin: 0; padding: 32px; background: #fff; }
    .header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom: 2px solid #1C1716; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 22px; font-weight: 900; color: #9F1239; }
    .meta { text-align:right; font-size: 12px; color:#555; }
    .box { background:#FAF7F5; border:1px solid #EAE1DA; border-radius:12px; padding:16px; margin-bottom:20px; font-size:13px; }
    table { width:100%; border-collapse:collapse; font-size:13px; margin-bottom:20px; }
    th { background:#1C1716; color:#fff; padding:10px; text-align:left; font-size:11px; text-transform:uppercase; }
    .totals { max-width:320px; margin-left:auto; font-size:13px; }
    .totals div { display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid #eee; }
    .totals .grand { font-size:16px; font-weight:900; color:#9F1239; border-bottom:none; padding-top:10px; }
    .footer { margin-top:32px; padding-top:16px; border-top:1px dashed #ccc; font-size:11px; color:#666; text-align:center; }
    @media print { body { padding: 12px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">${escapeHtml(storeName)}</div>
      <div style="font-size:12px;color:#555;margin-top:4px;">${escapeHtml(city)} ${phone ? '• Tél / WhatsApp : ' + escapeHtml(phone) : ''}</div>
    </div>
    <div class="meta">
      <div style="font-size:15px;font-weight:bold;color:#1C1716;">REÇU / FACTURE</div>
      <div>Ticket : <strong>${escapeHtml(ticket.id)}</strong></div>
      <div>Date : ${new Date(ticket.createdAt).toLocaleDateString('fr-FR')}</div>
    </div>
  </div>

  <div class="box">
    <strong>Client :</strong> ${escapeHtml(ticket.client?.name || '')}<br/>
    <strong>Téléphone / WhatsApp :</strong> ${escapeHtml(ticket.client?.whatsapp || '')}<br/>
    <strong>Ville / Quartier :</strong> ${escapeHtml(ticket.client?.city || '')}<br/>
    <strong>Mode d'expédition :</strong> ${ticket.tracking?.shippingMode === 'sea' ? 'Voie Maritime' : 'Voie Aérienne'}
  </div>

  <table>
    <thead>
      <tr>
        <th>Article / Plateforme</th>
        <th style="text-align:center;">Qté</th>
        <th style="text-align:right;">Prix Unit.</th>
        <th style="text-align:right;">Total</th>
      </tr>
    </thead>
    <tbody>
      ${itemsRows}
    </tbody>
  </table>

  <div class="totals">
    <div><span>Total Commande :</span><strong style="font-family:monospace;">${totalCFA.toLocaleString('fr-FR')} FCFA</strong></div>
    <div><span>Acompte Payé :</span><strong style="font-family:monospace;color:#059669;">${depositPaid.toLocaleString('fr-FR')} FCFA</strong></div>
    <div class="grand"><span>Reste à Payer :</span><span style="font-family:monospace;">${balanceDue.toLocaleString('fr-FR')} FCFA</span></div>
  </div>

  <div class="footer">
    Suivi en temps réel : ${escapeHtml(trackingUrl)}<br/>
    Merci pour votre confiance — ${escapeHtml(storeName)}
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  return (
    <button
      type="button"
      onClick={handlePrint}
      className={
        className ||
        'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold shadow-2xs transition-all cursor-pointer'
      }
    >
      <Printer className="w-4 h-4 text-[#9F1239]" />
      <span>{label}</span>
    </button>
  );
}
