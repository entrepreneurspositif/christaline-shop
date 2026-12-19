import fs from 'fs';
import path from 'path';
import { getDatabase } from './mongodb';
import { SubscriptionPaymentRecord } from './subscription';
import { readSubscriptionDataAsync } from './subscriptionServer';

export type TenantPlanStatus = 'trial' | 'active' | 'expired' | 'suspended';
export type TenantPlanTier = 'pro' | 'agence';

export interface TenantRecord {
  id: string;
  slug: string;
  name: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  adminPassword: string;
  plan: TenantPlanStatus;
  planTier?: TenantPlanTier;
  maintenanceMode?: boolean;
  trialEndsAt: string;
  subscriptionExpiresAt: string;
  monthlyFeeCFA: number;
  subscriptionDurationDays: number;
  createdAt: string;
  paymentHistory: SubscriptionPaymentRecord[];
}

export const DEFAULT_TENANT_ID = 'christaline';
export const RESERVED_SLUGS = new Set([
  'www',
  'api',
  'admin',
  'super-admin',
  'suivi',
  'ventes-groupees',
  'creer-boutique',
  'inscription',
  'ticket',
  's',
  'app',
  'mail',
  'root',
  'localhost'
]);

const DATA_DIR = path.join(process.cwd(), 'data');
const TENANTS_FILE = path.join(DATA_DIR, 'tenants.json');
const TMP_TENANTS_FILE = '/tmp/tenants.json';

declare global {
  // eslint-disable-next-line no-var
  var __cs_tenants_cache: TenantRecord[] | undefined;
}

export function normalizeSlug(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export function isValidTenantSlug(slug: string): boolean {
  if (!slug || slug.length < 3 || slug.length > 40) return false;
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(slug)) return false;
  return !RESERVED_SLUGS.has(slug);
}

function readLocalTenants(): TenantRecord[] {
  try {
    if (fs.existsSync(TMP_TENANTS_FILE)) {
      const raw = fs.readFileSync(TMP_TENANTS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}

  try {
    if (fs.existsSync(TENANTS_FILE)) {
      const raw = fs.readFileSync(TENANTS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}

  return [];
}

function writeLocalTenants(tenants: TenantRecord[]): void {
  globalThis.__cs_tenants_cache = tenants;
  try {
    const tmpDir = path.dirname(TMP_TENANTS_FILE);
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
    fs.writeFileSync(TMP_TENANTS_FILE, JSON.stringify(tenants, null, 2), 'utf-8');
  } catch {}
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(TENANTS_FILE, JSON.stringify(tenants, null, 2), 'utf-8');
  } catch {}
}

async function ensureDefaultTenant(tenants: TenantRecord[]): Promise<TenantRecord[]> {
  if (tenants.some((t) => t.id === DEFAULT_TENANT_ID || t.slug === DEFAULT_TENANT_ID)) {
    return tenants;
  }

  const sub = await readSubscriptionDataAsync();
  const isExpired = Date.now() >= new Date(sub.passwordExpiresAt).getTime();

  const defaultTenant: TenantRecord = {
    id: DEFAULT_TENANT_ID,
    slug: DEFAULT_TENANT_ID,
    name: 'KargoSpace',
    ownerName: 'Administration KargoSpace',
    ownerEmail: 'contact@kargospace.app',
    ownerPhone: '0154072488',
    adminPassword: sub.activeAdminPassword,
    plan: isExpired ? 'expired' : 'active',
    planTier: 'pro',
    trialEndsAt: sub.passwordExpiresAt,
    subscriptionExpiresAt: sub.passwordExpiresAt,
    monthlyFeeCFA: sub.monthlyFeeCFA || 5000,
    subscriptionDurationDays: sub.subscriptionDurationDays || 30,
    createdAt: new Date().toISOString(),
    paymentHistory: sub.paymentHistory || []
  };

  const next = [defaultTenant, ...tenants];
  writeLocalTenants(next);
  try {
    const db = await getDatabase();
    if (db) {
      await db.collection('tenants').updateOne(
        { id: DEFAULT_TENANT_ID },
        { $setOnInsert: defaultTenant },
        { upsert: true }
      );
    }
  } catch {}
  return next;
}

export async function getAllTenantsAsync(): Promise<TenantRecord[]> {
  try {
    const db = await getDatabase();
    if (db) {
      const docs = await db.collection('tenants').find({}).toArray();
      if (docs.length > 0) {
        const cleaned = docs.map(({ _id, ...rest }) => rest as unknown as TenantRecord);
        const withDefault = await ensureDefaultTenant(cleaned);
        globalThis.__cs_tenants_cache = withDefault;
        return withDefault;
      }
    }
  } catch {}

  const local = readLocalTenants();
  if (local.length > 0) {
    return await ensureDefaultTenant(local);
  }

  if (globalThis.__cs_tenants_cache && globalThis.__cs_tenants_cache.length > 0) {
    return await ensureDefaultTenant(globalThis.__cs_tenants_cache);
  }

  return await ensureDefaultTenant(local);
}

export async function getTenantBySlugAsync(slug: string): Promise<TenantRecord | null> {
  const clean = normalizeSlug(slug);
  if (!clean) return null;
  const all = await getAllTenantsAsync();
  return all.find((t) => t.slug === clean || t.id === clean) || null;
}

export async function saveTenantAsync(tenant: TenantRecord): Promise<TenantRecord> {
  const all = await getAllTenantsAsync();
  const idx = all.findIndex((t) => t.id === tenant.id || t.slug === tenant.slug);
  const updated = [...all];
  if (idx >= 0) {
    updated[idx] = tenant;
  } else {
    updated.unshift(tenant);
  }
  writeLocalTenants(updated);

  try {
    const db = await getDatabase();
    if (db) {
      await db.collection('tenants').updateOne(
        { id: tenant.id },
        { $set: tenant },
        { upsert: true }
      );
    }
  } catch {}

  return tenant;
}

export async function deleteTenantAsync(tenantId: string): Promise<boolean> {
  if (tenantId === DEFAULT_TENANT_ID) return false;
  const all = await getAllTenantsAsync();
  const filtered = all.filter((t) => t.id !== tenantId && t.slug !== tenantId);
  if (filtered.length === all.length) return false;
  writeLocalTenants(filtered);

  try {
    const db = await getDatabase();
    if (db) {
      await db.collection('tenants').deleteOne({ id: tenantId });
    }
  } catch {}

  return true;
}

export function computeTenantStatus(tenant: TenantRecord): {
  isExpired: boolean;
  isSuspended: boolean;
  daysRemaining: number;
  effectiveStatus: TenantPlanStatus;
} {
  if (tenant.plan === 'suspended') {
    return { isExpired: true, isSuspended: true, daysRemaining: 0, effectiveStatus: 'suspended' };
  }
  const now = Date.now();
  const expMs = new Date(tenant.subscriptionExpiresAt).getTime();
  const isExpired = now >= expMs;
  const daysRemaining = Math.max(0, Math.ceil((expMs - now) / (1000 * 60 * 60 * 24)));
  const effectiveStatus: TenantPlanStatus = isExpired
    ? 'expired'
    : tenant.plan === 'trial' && now < new Date(tenant.trialEndsAt).getTime()
      ? 'trial'
      : 'active';

  return { isExpired, isSuspended: false, daysRemaining, effectiveStatus };
}
