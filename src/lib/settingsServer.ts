import fs from 'fs';
import path from 'path';
import { AppSettings, DEFAULT_SETTINGS, DEFAULT_PRICING_CONFIG } from './settings';
import { getDatabase } from './mongodb';
import { DEFAULT_TENANT_ID } from './tenantsServer';

const DATA_DIR = path.join(process.cwd(), 'data');

declare global {
  // eslint-disable-next-line no-var
  var __cs_settings_cache_map: Record<string, AppSettings> | undefined;
}

function getSettingsMap(): Record<string, AppSettings> {
  if (!globalThis.__cs_settings_cache_map) {
    globalThis.__cs_settings_cache_map = {};
  }
  return globalThis.__cs_settings_cache_map;
}

function getSettingsFilePaths(tenantId: string): { localPath: string; tmpPath: string } {
  if (tenantId === DEFAULT_TENANT_ID) {
    return {
      localPath: path.join(DATA_DIR, 'settings.json'),
      tmpPath: '/tmp/settings.json'
    };
  }
  return {
    localPath: path.join(DATA_DIR, 'tenants', tenantId, 'settings.json'),
    tmpPath: path.join('/tmp', 'tenants', tenantId, 'settings.json')
  };
}

function normalizeSettings(parsed: any): AppSettings {
  return { 
    ...DEFAULT_SETTINGS, 
    ...parsed,
    whatsappGroupLink: parsed.whatsappGroupLink ?? DEFAULT_SETTINGS.whatsappGroupLink,
    whatsappButtonTarget: parsed.whatsappButtonTarget ?? DEFAULT_SETTINGS.whatsappButtonTarget,
    platforms: parsed.platforms || DEFAULT_SETTINGS.platforms,
    shippingModes: parsed.shippingModes || DEFAULT_SETTINGS.shippingModes,
    telegram: {
      ...DEFAULT_SETTINGS.telegram,
      ...(parsed.telegram || {})
    },
    marketing: {
      facebookPixel: {
        ...DEFAULT_SETTINGS.marketing.facebookPixel,
        ...(parsed.marketing?.facebookPixel || {})
      },
      tiktokPixel: {
        ...DEFAULT_SETTINGS.marketing.tiktokPixel,
        ...(parsed.marketing?.tiktokPixel || {})
      },
      googleAnalytics: {
        ...DEFAULT_SETTINGS.marketing.googleAnalytics,
        ...(parsed.marketing?.googleAnalytics || {})
      }
    },
    paymentInstructions: {
      ...DEFAULT_SETTINGS.paymentInstructions,
      ...(parsed.paymentInstructions || {})
    },
    pricingConfig: {
      ...DEFAULT_PRICING_CONFIG,
      ...(parsed.pricingConfig || {}),
      exchangeRates: {
        ...DEFAULT_PRICING_CONFIG.exchangeRates,
        ...(parsed.pricingConfig?.exchangeRates || {})
      }
    },
    heroBadge: parsed.heroBadge ?? '',
    heroTitle: parsed.heroTitle ?? '',
    heroSubtitle: parsed.heroSubtitle ?? '',
    heroCtaText: parsed.heroCtaText ?? '',
    highlights: Array.isArray(parsed.highlights) ? parsed.highlights : undefined,
    clientFaqs: Array.isArray(parsed.clientFaqs) ? parsed.clientFaqs : undefined,
    siteTemplate: (parsed.siteTemplate === 'cargo_pro' || parsed.siteTemplate === 'tropical_market' || parsed.siteTemplate === 'luxe_atelier')
      ? parsed.siteTemplate
      : 'luxe_atelier',
    customDomain: parsed.customDomain ?? '',
    teamManagers: Array.isArray(parsed.teamManagers) ? parsed.teamManagers : []
  };
}

function readLocalSettings(tenantId = DEFAULT_TENANT_ID): AppSettings {
  const { localPath, tmpPath } = getSettingsFilePaths(tenantId);
  for (const filePath of [tmpPath, localPath]) {
    try {
      if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(data);
        return normalizeSettings(parsed);
      }
    } catch (err) {
      console.error('Erreur lecture locale settings.json:', err);
    }
  }
  return DEFAULT_SETTINGS;
}

function writeLocalSettings(settings: AppSettings, tenantId = DEFAULT_TENANT_ID): void {
  const { localPath, tmpPath } = getSettingsFilePaths(tenantId);
  for (const filePath of [tmpPath, localPath]) {
    try {
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(filePath, JSON.stringify(settings, null, 2), 'utf-8');
    } catch {
      // Environnement read-only (ex: Vercel)
    }
  }
}

export async function getSettingsAsync(tenantId = DEFAULT_TENANT_ID): Promise<AppSettings> {
  const docId = tenantId === DEFAULT_TENANT_ID ? 'app_settings' : `app_settings_${tenantId}`;
  const cache = getSettingsMap();
  try {
    const db = await getDatabase();
    if (db) {
      const doc = await db.collection('settings').findOne({ _id: docId as any });
      if (doc) {
        const { _id, ...rest } = doc;
        const normalized = normalizeSettings(rest);
        cache[tenantId] = normalized;
        return normalized;
      }
    }
  } catch (err) {
    console.error('Erreur getSettingsAsync MongoDB Atlas:', err);
  }

  if (cache[tenantId]) {
    return cache[tenantId];
  }
  const local = readLocalSettings(tenantId);
  cache[tenantId] = local;
  return local;
}

export function getSettings(tenantId = DEFAULT_TENANT_ID): AppSettings {
  const cache = getSettingsMap();
  if (cache[tenantId]) {
    return cache[tenantId];
  }
  const local = readLocalSettings(tenantId);
  cache[tenantId] = local;
  return local;
}

export function saveSettings(settings: AppSettings, tenantId = DEFAULT_TENANT_ID): AppSettings {
  const docId = tenantId === DEFAULT_TENANT_ID ? 'app_settings' : `app_settings_${tenantId}`;
  const normalized = normalizeSettings(settings);
  getSettingsMap()[tenantId] = normalized;
  writeLocalSettings(normalized, tenantId);

  getDatabase().then(db => {
    if (db) {
      db.collection('settings').updateOne(
        { _id: docId as any },
        { $set: { ...normalized, _id: docId } },
        { upsert: true }
      ).catch(e => console.error('Erreur écriture settings MongoDB:', e));
    }
  }).catch(e => console.error('Erreur db settings:', e));

  return normalized;
}

export async function saveSettingsAsync(settings: AppSettings, tenantId = DEFAULT_TENANT_ID): Promise<AppSettings> {
  const docId = tenantId === DEFAULT_TENANT_ID ? 'app_settings' : `app_settings_${tenantId}`;
  const normalized = normalizeSettings(settings);
  getSettingsMap()[tenantId] = normalized;
  writeLocalSettings(normalized, tenantId);

  try {
    const db = await getDatabase();
    if (db) {
      await db.collection('settings').updateOne(
        { _id: docId as any },
        { $set: { ...normalized, _id: docId } },
        { upsert: true }
      );
    }
  } catch (err) {
    console.error('Erreur saveSettingsAsync sur MongoDB Atlas:', err);
  }

  return normalized;
}
