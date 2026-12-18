import fs from 'fs';
import path from 'path';
import { TicketOrder, QuoteStatus, OrderItem, TrackingEvent, TrackingInfo, QuoteDetails, STATUS_MAP, ShippingModeType } from './types';
import { getDatabase } from './mongodb';
import { DEFAULT_TENANT_ID } from './tenantsServer';

const DATA_DIR = path.join(process.cwd(), 'data');

declare global {
  // eslint-disable-next-line no-var
  var __cs_tickets_map: Record<string, TicketOrder[]> | undefined;
}

function getTicketsMap(): Record<string, TicketOrder[]> {
  if (!globalThis.__cs_tickets_map) {
    globalThis.__cs_tickets_map = {};
  }
  return globalThis.__cs_tickets_map;
}

function getTicketsPaths(tenantId: string) {
  if (tenantId === DEFAULT_TENANT_ID) {
    return { localPath: path.join(DATA_DIR, 'tickets.json'), tmpPath: '/tmp/tickets.json' };
  }
  return {
    localPath: path.join(DATA_DIR, 'tenants', tenantId, 'tickets.json'),
    tmpPath: path.join('/tmp', 'tenants', tenantId, 'tickets.json')
  };
}

function mongoTenantFilter(tenantId: string) {
  return tenantId === DEFAULT_TENANT_ID
    ? { $or: [{ tenantId: DEFAULT_TENANT_ID }, { tenantId: { $exists: false } }] }
    : { tenantId };
}

export function generateTicketId(): string {
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  return `CS-${randomNum}`;
}

export function createDefaultTimeline(status: QuoteStatus, createdAt: string, shippingMode: ShippingModeType = 'air'): TrackingEvent[] {
  const now = new Date(createdAt);
  
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const currentStep = STATUS_MAP[status]?.stepIndex ?? 0;
  const isSea = shippingMode === 'sea';

  return [
    {
      id: 'step-0',
      title: 'Demande enregistrée',
      description: 'Vos liens et choix d\'articles ont été reçus par l\'équipe Christaline Shop Bénin.',
      date: formatDate(now),
      location: 'Christaline Shop - Réception Cotonou',
      completed: currentStep >= 0,
      current: currentStep === 0,
    },
    {
      id: 'step-1',
      title: 'Devis calculé par Christaline',
      description: 'L\'équipe a vérifié la disponibilité et calculé le prix total de vos articles en FCFA.',
      date: currentStep >= 1 ? formatDate(new Date(now.getTime() + 2 * 3600 * 1000)) : 'À venir',
      location: 'Christaline Shop Bénin - Gestion Devis',
      completed: currentStep >= 1,
      current: currentStep === 1,
    },
    {
      id: 'step-2',
      title: 'Devis validé & Acompte reçu',
      description: 'Acompte confirmé via Mobile Money (MTN / Moov / Celtiis Bénin).',
      date: currentStep >= 3 ? formatDate(new Date(now.getTime() + 6 * 3600 * 1000)) : 'En attente validation',
      location: 'Christaline Shop - Trésorerie',
      completed: currentStep >= 3,
      current: currentStep === 2 || currentStep === 3,
    },
    {
      id: 'step-3',
      title: 'Commande validée chez le fournisseur',
      description: 'Articles commandés avec succès auprès de la plateforme partenaire.',
      date: currentStep >= 4 ? formatDate(new Date(now.getTime() + 24 * 3600 * 1000)) : 'À venir',
      location: 'Plateforme Fournisseur',
      completed: currentStep >= 4,
      current: currentStep === 4,
    },
    {
      id: 'step-4',
      title: isSea ? 'Traversée Maritime (Bateau / Conteneur)' : 'Expédition Aérienne (Vol Fret Régulier)',
      description: isSea 
        ? 'Conteneur chargé et expédié par bateau vers le Port de Cotonou. Délai maritime : 2 à 3 mois.'
        : 'Colis groupé expédié en vol fret aérien international vers Cotonou. Délai aérien : au plus 1 mois.',
      date: currentStep >= 5 ? formatDate(new Date(now.getTime() + 48 * 3600 * 1000)) : (isSea ? 'Délai 2 à 3 mois' : 'Délai au plus 1 mois'),
      location: isSea ? 'Fret Maritime International (Bateau)' : 'Fret Aérien International (Avion)',
      completed: currentStep >= 5,
      current: currentStep === 5,
    },
    {
      id: 'step-5',
      title: 'Arrivée au Bénin & Dédouanement',
      description: isSea 
        ? 'Arrivée au Port Autonome de Cotonou, déchargement et formalités douanières.'
        : 'Atterrissage à l\'Aéroport International de Cotonou (Cadjehoun), inspection et tri.',
      date: currentStep >= 6 ? formatDate(new Date(now.getTime() + (isSea ? 60 : 15) * 86400 * 1000)) : 'En cours de transit',
      location: isSea ? 'Port Autonome de Cotonou' : 'Aéroport Cadjehoun Cotonou',
      completed: currentStep >= 6,
      current: currentStep === 6,
    },
    {
      id: 'step-6',
      title: 'Prêt pour livraison / retrait',
      description: 'Colis disponible à l\'agence Christaline Shop Cotonou ou confié au livreur.',
      date: currentStep >= 7 ? formatDate(new Date(now.getTime() + (isSea ? 65 : 18) * 86400 * 1000)) : 'À venir',
      location: 'Agence Christaline Shop Cotonou',
      completed: currentStep >= 7,
      current: currentStep === 7,
    },
    {
      id: 'step-7',
      title: 'Colis remis au client',
      description: 'Commande remise en main propre. Merci de faire confiance à Christaline Shop !',
      date: currentStep >= 8 ? formatDate(new Date(now.getTime() + (isSea ? 70 : 20) * 86400 * 1000)) : 'En attente de remise',
      location: 'Client (Bénin)',
      completed: currentStep >= 8,
      current: currentStep === 8,
    },
  ];
}

function readLocalTickets(tenantId = DEFAULT_TENANT_ID): TicketOrder[] {
  const { localPath, tmpPath } = getTicketsPaths(tenantId);
  for (const filePath of [tmpPath, localPath]) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const data = JSON.parse(raw) as TicketOrder[];
        if (Array.isArray(data)) return data;
      }
    } catch (err) {
      console.error('Erreur lecture locale tickets.json:', err);
    }
  }
  return [];
}

function writeLocalTickets(tickets: TicketOrder[], tenantId = DEFAULT_TENANT_ID): void {
  const { localPath, tmpPath } = getTicketsPaths(tenantId);
  for (const filePath of [tmpPath, localPath]) {
    try {
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(filePath, JSON.stringify(tickets, null, 2), 'utf-8');
    } catch {
      // Environnement read-only
    }
  }
}

function stripMongoId<T>(item: T): T {
  if (!item || typeof item !== 'object') return item;
  const { _id, ...rest } = item as Record<string, any>;
  return rest as T;
}

export async function getAllTickets(tenantId = DEFAULT_TENANT_ID): Promise<TicketOrder[]> {
  const map = getTicketsMap();
  try {
    const db = await getDatabase();
    if (db) {
      const docs = await db.collection('tickets').find(mongoTenantFilter(tenantId)).toArray();
      const tickets = docs.map(d => stripMongoId(d)) as unknown as TicketOrder[];
      tickets.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      map[tenantId] = tickets;
      return tickets;
    }
  } catch (err) {
    console.error('Erreur getAllTickets depuis MongoDB Atlas:', err);
  }

  if (map[tenantId]) {
    return map[tenantId];
  }
  const local = readLocalTickets(tenantId);
  map[tenantId] = local;
  return local;
}

export function getAllTicketsSync(tenantId = DEFAULT_TENANT_ID): TicketOrder[] {
  const map = getTicketsMap();
  if (map[tenantId]) {
    return map[tenantId];
  }
  const local = readLocalTickets(tenantId);
  map[tenantId] = local;
  return local;
}

export async function getTicketById(id: string, tenantId = DEFAULT_TENANT_ID): Promise<TicketOrder | null> {
  const cleanId = id.trim().toUpperCase();
  try {
    const db = await getDatabase();
    if (db) {
      const doc = await db.collection('tickets').findOne({
        id: cleanId,
        ...mongoTenantFilter(tenantId)
      });
      if (doc) {
        return stripMongoId(doc) as unknown as TicketOrder;
      }
    }
  } catch (err) {
    console.error('Erreur getTicketById depuis MongoDB Atlas:', err);
  }

  const all = await getAllTickets(tenantId);
  return all.find(t => t.id.toUpperCase() === cleanId) || null;
}

export async function saveTickets(tickets: TicketOrder[], tenantId = DEFAULT_TENANT_ID): Promise<void> {
  const cleaned: TicketOrder[] = tickets.map(t => stripMongoId(t));
  getTicketsMap()[tenantId] = cleaned;
  writeLocalTickets(cleaned, tenantId);

  try {
    const db = await getDatabase();
    if (db) {
      const collection = db.collection('tickets');
      await collection.deleteMany(mongoTenantFilter(tenantId));
      if (cleaned.length > 0) {
        await collection.insertMany(cleaned.map(t => ({ ...t, tenantId })));
      }
    }
  } catch (err) {
    console.error('Erreur saveTickets sur MongoDB Atlas:', err);
  }
}

export async function insertTicket(newTicket: TicketOrder, tenantId = DEFAULT_TENANT_ID): Promise<TicketOrder> {
  const cleanTicket = stripMongoId(newTicket);

  try {
    const db = await getDatabase();
    if (db) {
      await db.collection('tickets').insertOne({ ...cleanTicket, tenantId });
    }
  } catch (err) {
    console.error('Erreur insertTicket sur MongoDB Atlas:', err);
  }

  const tickets = await getAllTickets(tenantId);
  const existingIdx = tickets.findIndex(t => t.id === cleanTicket.id);
  if (existingIdx !== -1) {
    tickets[existingIdx] = cleanTicket;
  } else {
    tickets.unshift(cleanTicket);
  }
  getTicketsMap()[tenantId] = tickets;
  writeLocalTickets(tickets, tenantId);

  return cleanTicket;
}


export interface CreateTicketPayload {
  shippingMode?: ShippingModeType;
  client: {
    name: string;
    phone: string;
    whatsapp: string;
    city: string;
    address?: string;
    notes?: string;
  };
  items: Array<{
    platform: string;
    url: string;
    name: string;
    variant?: string;
    quantity: number;
    originalPrice?: number | null;
    originalCurrency?: string;
    notes?: string;
  }>;
}

export async function createNewTicket(payload: CreateTicketPayload, tenantId = DEFAULT_TENANT_ID): Promise<TicketOrder> {
  const tickets = await getAllTickets(tenantId);
  const now = new Date().toISOString();
  const shippingMode = payload.shippingMode === 'sea' ? 'sea' : 'air';
  
  let newId = generateTicketId();
  while (tickets.some(t => t.id === newId)) {
    newId = generateTicketId();
  }

  const items: OrderItem[] = payload.items.map((it, idx) => ({
    id: `item-${idx + 1}-${Date.now()}`,
    platform: it.platform,
    url: it.url.trim(),
    name: it.name.trim() || `Article ${it.platform.toUpperCase()} #${idx + 1}`,
    variant: it.variant?.trim() || '',
    quantity: Number(it.quantity) > 0 ? Number(it.quantity) : 1,
    originalPrice: it.originalPrice ? Number(it.originalPrice) : null,
    originalCurrency: it.originalCurrency || 'EUR',
    notes: it.notes?.trim() || '',
    unitPriceCFA: 0,
    shippingFeeCFA: 0,
    serviceFeeCFA: 0,
    customsFeeCFA: 0,
    totalItemCFA: 0,
    status: 'pending'
  }));

  const estimatedDelivery = shippingMode === 'sea' ? '2 à 3 mois' : 'Au plus 1 mois';

  const newTicket: TicketOrder = {
    id: newId,
    createdAt: now,
    updatedAt: now,
    shippingMode,
    client: {
      name: payload.client.name.trim(),
      phone: payload.client.phone.trim(),
      whatsapp: payload.client.whatsapp.trim() || payload.client.phone.trim(),
      city: payload.client.city.trim(),
      address: payload.client.address?.trim() || '',
      notes: payload.client.notes?.trim() || ''
    },
    items,
    quote: {
      status: 'pending',
      subtotalItemsCFA: 0,
      totalShippingCFA: 0,
      totalServiceFeeCFA: 0,
      totalCustomsCFA: 0,
      discountCFA: 0,
      grandTotalCFA: 0,
      depositRequiredCFA: 0,
      depositPaidCFA: 0,
      balanceRemainingCFA: 0,
      adminNote: `Demande reçue par Christaline Shop Bénin (Mode : ${shippingMode === 'sea' ? 'Voie Maritime' : 'Voie Aérienne'}). Chiffrage en cours.`,
      quotedAt: null
    },
    tracking: {
      currentStatus: 'pending',
      statusLabel: 'En attente de chiffrage par l\'équipe Christaline',
      shippingMode,
      estimatedDelivery,
      estimatedDeliveryDate: null,
      supplierOrderNumber: null,
      carrierName: null,
      carrierTrackingNumber: null,
      carrierTrackingUrl: null,
      events: createDefaultTimeline('pending', now, shippingMode)
    }
  };

  return await insertTicket(newTicket, tenantId);
}

export async function updateTicket(id: string, updates: Partial<TicketOrder>, tenantId = DEFAULT_TENANT_ID): Promise<TicketOrder | null> {
  const cleanId = id.trim().toUpperCase();
  const now = new Date().toISOString();

  let updatedTicket: TicketOrder | null = null;

  try {
    const db = await getDatabase();
    if (db) {
      const existing = await db.collection('tickets').findOne({ id: cleanId, ...mongoTenantFilter(tenantId) });
      if (existing) {
        const merged = {
          ...stripMongoId(existing),
          ...updates,
          updatedAt: now
        } as TicketOrder;

        await db.collection('tickets').updateOne(
          { id: cleanId, ...mongoTenantFilter(tenantId) },
          { $set: { ...updates, updatedAt: now } }
        );
        updatedTicket = merged;
      }
    }
  } catch (err) {
    console.error('Erreur updateTicket sur MongoDB Atlas:', err);
  }

  const tickets = await getAllTickets(tenantId);
  const index = tickets.findIndex(t => t.id.toUpperCase() === cleanId);
  if (index !== -1) {
    const merged = {
      ...tickets[index],
      ...updates,
      updatedAt: now
    };
    tickets[index] = merged;
    getTicketsMap()[tenantId] = tickets;
    writeLocalTickets(tickets, tenantId);
    if (!updatedTicket) updatedTicket = merged;
  }

  return updatedTicket;
}

export async function deleteTicket(id: string, tenantId = DEFAULT_TENANT_ID): Promise<boolean> {
  const cleanId = id.trim().toUpperCase();
  let deleted = false;

  try {
    const db = await getDatabase();
    if (db) {
      const res = await db.collection('tickets').deleteOne({ id: cleanId, ...mongoTenantFilter(tenantId) });
      if (res.deletedCount > 0) deleted = true;
    }
  } catch (err) {
    console.error('Erreur deleteTicket sur MongoDB Atlas:', err);
  }

  const tickets = await getAllTickets(tenantId);
  const filtered = tickets.filter(t => t.id.toUpperCase() !== cleanId);
  if (filtered.length !== tickets.length) {
    deleted = true;
    getTicketsMap()[tenantId] = filtered;
    writeLocalTickets(filtered, tenantId);
  }

  return deleted;
}
