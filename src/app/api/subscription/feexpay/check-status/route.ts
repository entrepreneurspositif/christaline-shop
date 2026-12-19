import { NextResponse } from 'next/server';
import { processSuccessfulPaymentAsync, readSubscriptionDataAsync } from '@/lib/subscriptionServer';
import { checkFeexPayTransactionStatus } from '@/lib/feexpayServer';
import { notifyNewAdminPasswordTelegram } from '@/lib/telegram';
import { setSessionCookie, sanitizeString } from '@/lib/security';
import { resolveCurrentTenant } from '@/lib/tenantContext';
import { DEFAULT_TENANT_ID, saveTenantAsync } from '@/lib/tenantsServer';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const reference = sanitizeString(body?.reference, 120);
    const phoneNumber = sanitizeString(body?.phoneNumber, 30);
    const operator = sanitizeString(body?.operator, 40);
    const forceConfirm = Boolean(body?.forceConfirm);
    const targetPlanTier = body?.targetPlanTier === 'agence' ? 'agence' : body?.targetPlanTier === 'pro' ? 'pro' : undefined;

    if (!reference) {
      return NextResponse.json({ success: false, error: 'Référence requise' }, { status: 400 });
    }

    const data = await readSubscriptionDataAsync();
    const isLive = data.feexpayConfig.mode === 'LIVE' && !!(data.feexpayConfig.shopId && data.feexpayConfig.apiToken);

    let isSuccess = false;

    // En mode LIVE, ne JAMAIS autoriser forceConfirm côté client : vérification obligatoire auprès de FeexPay
    if (isLive) {
      const statusRes = await checkFeexPayTransactionStatus(reference, data.feexpayConfig.apiToken);

      if (statusRes.status === 'PENDING') {
        return NextResponse.json({
          success: true,
          status: 'PENDING',
          reference,
          message: 'Paiement en attente de confirmation sur votre mobile...'
        });
      }

      if (statusRes.status === 'FAILED' || statusRes.status === 'INSUFFICIENT_FUNDS') {
        return NextResponse.json({
          success: false,
          status: statusRes.status,
          reference,
          error: statusRes.status === 'INSUFFICIENT_FUNDS' 
            ? 'Fonds insuffisants sur votre compte Mobile Money.'
            : 'La transaction a échoué ou a été refusée.'
        }, { status: 400 });
      }

      if (statusRes.status === 'SUCCESS') {
        isSuccess = true;
      }
    } else if (forceConfirm) {
      // Mode SANDBOX uniquement
      isSuccess = true;
    }

    if (isSuccess) {
      const tenant = await resolveCurrentTenant();
      const nextTier = targetPlanTier || tenant?.planTier || 'pro';
      const fee = targetPlanTier === 'agence'
        ? (data.agencyMonthlyFeeCFA || 15000)
        : targetPlanTier === 'pro'
          ? (data.monthlyFeeCFA || 5000)
          : (tenant?.monthlyFeeCFA || data.monthlyFeeCFA || 5000);

      if (tenant && tenant.id !== DEFAULT_TENANT_ID) {
        const durationDays = tenant.subscriptionDurationDays || data.subscriptionDurationDays || 30;
        const currentExp = new Date(tenant.subscriptionExpiresAt).getTime();
        const baseTime = currentExp > Date.now() ? currentExp : Date.now();
        const newExpiresAt = new Date(baseTime + durationDays * 24 * 60 * 60 * 1000).toISOString();
        const newPassword = `CS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

        const record = {
          id: `pay_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          reference,
          feexpayTransactionId: `FP_TX_${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
          amountCFA: fee,
          date: new Date().toISOString(),
          status: 'SUCCESS' as const,
          phoneNumber: phoneNumber || 'Non spécifié',
          operator: operator || 'FeexPay Bénin',
          generatedPassword: newPassword,
          validUntil: newExpiresAt,
          planTier: nextTier
        };

        await saveTenantAsync({
          ...tenant,
          plan: 'active',
          planTier: nextTier,
          monthlyFeeCFA: fee,
          adminPassword: newPassword,
          subscriptionExpiresAt: newExpiresAt,
          paymentHistory: [record, ...(tenant.paymentHistory || [])]
        });

        const res = NextResponse.json({
          success: true,
          status: 'SUCCESS',
          message: 'Paiement FeexPay validé ! Votre boutique est prolongée.',
          newPassword,
          expiresAt: newExpiresAt,
          record
        });
        return setSessionCookie(res, 'admin', newPassword, tenant.id);
      }

      const paymentResult = await processSuccessfulPaymentAsync({
        amountCFA: fee,
        reference: reference,
        feexpayTransactionId: `FP_TX_${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        phoneNumber: phoneNumber || 'Non spécifié',
        operator: operator || 'FeexPay Bénin'
      });

      const host = request.headers.get('host') || '';
      const protocol = request.headers.get('x-forwarded-proto') || 'https';
      const baseUrl = host ? `${protocol}://${host}` : 'https://christaline-shop.vercel.app';

      // Alerte Telegram
      notifyNewAdminPasswordTelegram({
        newPassword: paymentResult.newPassword,
        expiresAt: paymentResult.expiresAt,
        amountCFA: fee,
        reference: paymentResult.record.reference,
        operator: paymentResult.record.operator,
        source: 'feexpay',
        baseUrl
      }).catch(err => {
        console.error('Erreur notification Telegram:', err);
      });

      const res = NextResponse.json({
        success: true,
        status: 'SUCCESS',
        message: 'Paiement FeexPay validé avec succès ! Nouveau mot de passe généré et envoyé sur Telegram.',
        newPassword: paymentResult.newPassword,
        expiresAt: paymentResult.expiresAt,
        record: paymentResult.record
      });
      return setSessionCookie(res, 'admin', paymentResult.newPassword, DEFAULT_TENANT_ID);
    }

    return NextResponse.json({
      success: true,
      status: 'PENDING',
      reference,
      message: 'En attente de confirmation...'
    });
  } catch (error: any) {
    console.error('Erreur check-status FeexPay:', error);
    return NextResponse.json({
      success: false,
      error: error?.message || 'Erreur vérification statut'
    }, { status: 500 });
  }
}
