import fs from 'fs';
import path from 'path';
import { getDatabase } from './mongodb';
import { DELIVERED_ORDERS_MOCK, DeliveredOrder } from './deliveredOrdersData';
import { DEFAULT_TENANT_ID } from './tenantsServer';

const DATA_DIR = path.join(process.cwd(), 'data');

declare global {
  // eslint-disable-next-line no-var
  var __cs_delivered_orders_map: Record<string, DeliveredOrder[]> | undefined;
}

function getOrdersMap(): Record<string, DeliveredOrder[]> {
  if (!globalThis.__cs_delivered_orders_map) {
    globalThis.__cs_delivered_orders_map = {};
  }
  return globalThis.__cs_delivered_orders_map;
}

function getOrdersPaths(tenantId: string) {
  if (tenantId === DEFAULT_TENANT_ID) {
    return { localPath: path.join(DATA_DIR, 'delivered_orders.json'), tmpPath: '/tmp/delivered_orders.json' };
  }
  return {
    localPath: path.join(DATA_DIR, 'tenants', tenantId, 'delivered_orders.json'),
    tmpPath: path.join('/tmp', 'tenants', tenantId, 'delivered_orders.json')
  };
}

function stripMongoId<T extends { _id?: any }>(item: T): Omit<T, '_id'> {
  const { _id, ...rest } = item;
  return rest as any;
}

function readLocalDeliveredOrders(tenantId = DEFAULT_TENANT_ID): DeliveredOrder[] {
  const { localPath, tmpPath } = getOrdersPaths(tenantId);
  for (const filePath of [tmpPath, localPath]) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const data = JSON.parse(raw);
        if (Array.isArray(data)) {
          return data;
        }
      }
    } catch (err) {
      console.warn('Erreur lecture locale delivered_orders.json:', err);
    }
  }
  return tenantId === DEFAULT_TENANT_ID ? DELIVERED_ORDERS_MOCK : [];
}

function writeLocalDeliveredOrders(orders: DeliveredOrder[], tenantId = DEFAULT_TENANT_ID): void {
  const { localPath, tmpPath } = getOrdersPaths(tenantId);
  for (const filePath of [tmpPath, localPath]) {
    try {
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(filePath, JSON.stringify(orders, null, 2), 'utf-8');
    } catch {
      // Environnement read-only
    }
  }
}

function mongoTenantFilter(tenantId: string) {
  return tenantId === DEFAULT_TENANT_ID
    ? { $or: [{ tenantId: DEFAULT_TENANT_ID }, { tenantId: { $exists: false } }] }
    : { tenantId };
}

export async function getAllDeliveredOrders(tenantId = DEFAULT_TENANT_ID): Promise<DeliveredOrder[]> {
  const map = getOrdersMap();
  try {
    const db = await getDatabase();
    if (db) {
      const docs = await db.collection('delivered_orders').find(mongoTenantFilter(tenantId)).toArray();
      if (docs.length > 0) {
        const orders = docs.map(stripMongoId) as DeliveredOrder[];
        map[tenantId] = orders;
        return orders;
      } else if (tenantId === DEFAULT_TENANT_ID) {
        try {
          await db.collection('delivered_orders').insertMany(DELIVERED_ORDERS_MOCK.map(o => ({ ...o, tenantId: DEFAULT_TENANT_ID })));
        } catch {}
        map[tenantId] = DELIVERED_ORDERS_MOCK;
        return DELIVERED_ORDERS_MOCK;
      } else {
        map[tenantId] = [];
        return [];
      }
    }
  } catch (err) {
    console.warn('Erreur getAllDeliveredOrders MongoDB Atlas (fallback local actif):', err);
  }

  if (map[tenantId]) {
    return map[tenantId];
  }

  const local = readLocalDeliveredOrders(tenantId);
  map[tenantId] = local;
  return local;
}

export async function saveAllDeliveredOrders(orders: DeliveredOrder[], tenantId = DEFAULT_TENANT_ID): Promise<void> {
  getOrdersMap()[tenantId] = orders;
  writeLocalDeliveredOrders(orders, tenantId);

  try {
    const db = await getDatabase();
    if (db) {
      await db.collection('delivered_orders').deleteMany(mongoTenantFilter(tenantId));
      if (orders.length > 0) {
        await db.collection('delivered_orders').insertMany(orders.map(o => ({ ...o, tenantId })));
      }
    }
  } catch (err) {
    console.error('Erreur saveAllDeliveredOrders MongoDB Atlas:', err);
  }
}

export async function createDeliveredOrder(payload: Omit<DeliveredOrder, 'id'>, tenantId = DEFAULT_TENANT_ID): Promise<DeliveredOrder> {
  const all = await getAllDeliveredOrders(tenantId);
  const newOrder: DeliveredOrder = {
    ...payload,
    id: `deliv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`
  };

  const updated = [newOrder, ...all];
  await saveAllDeliveredOrders(updated, tenantId);
  return newOrder;
}

export async function updateDeliveredOrder(id: string, updates: Partial<DeliveredOrder>, tenantId = DEFAULT_TENANT_ID): Promise<DeliveredOrder | null> {
  const all = await getAllDeliveredOrders(tenantId);
  const index = all.findIndex(o => o.id === id);
  if (index === -1) return null;

  const merged: DeliveredOrder = {
    ...all[index],
    ...updates,
    id: all[index].id
  };

  all[index] = merged;
  await saveAllDeliveredOrders(all, tenantId);
  return merged;
}

export async function deleteDeliveredOrder(id: string, tenantId = DEFAULT_TENANT_ID): Promise<boolean> {
  const all = await getAllDeliveredOrders(tenantId);
  const filtered = all.filter(o => o.id !== id);
  if (filtered.length === all.length) return false;

  await saveAllDeliveredOrders(filtered, tenantId);
  return true;
}

export async function resetToDefaultDeliveredOrders(tenantId = DEFAULT_TENANT_ID): Promise<DeliveredOrder[]> {
  const defaults = tenantId === DEFAULT_TENANT_ID ? DELIVERED_ORDERS_MOCK : [];
  await saveAllDeliveredOrders(defaults, tenantId);
  return defaults;
}
