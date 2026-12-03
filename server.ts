import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from './src/generated/prisma/client.ts';
import { CATEGORIES, DEFAULT_TOP_BANNER } from './src/data/initialData.ts';
import { AdSenseSettingsConfig, Listing as ListingDto, PopupBannerConfig, SponsoredBannerConfig, TopBannerConfig, UserProfile } from './src/types.ts';

const DEFAULT_SPONSORED_BANNER: SponsoredBannerConfig = {
  enabled: false,
  title: 'Sponsorisé',
  imageUrl: '',
  targetUrl: '',
};

const DEFAULT_ADSENSE_SETTINGS: AdSenseSettingsConfig = {
  publisherId: '',
  enableAutoAds: true,
  showAdSlots: false,
  leaderboardSlot: '',
  sidebarSlot: '',
  infeedSlot: '',
};

const DEFAULT_POPUP_BANNER: PopupBannerConfig = {
  enabled: false,
  imageUrl: '',
  title: '',
  description: '',
  targetUrl: '',
  durationSeconds: 30,
};

const { Pool } = pg;

const globalForPrisma = globalThis as unknown as {
  __pgPool?: pg.Pool;
  __prisma?: PrismaClient;
};

function createPgPool(rawUrl: string): pg.Pool {
  const useSsl =
    Boolean(process.env.VERCEL) ||
    process.env.NODE_ENV === 'production' ||
    rawUrl.includes('supabase.com');

  let sanitizedUrl = rawUrl.trim();
  if (useSsl) {
    try {
      const parsed = new URL(sanitizedUrl);
      // Remove sslmode query param so pg does not override ssl: { rejectUnauthorized: false }
      if (parsed.searchParams.has('sslmode')) {
        parsed.searchParams.delete('sslmode');
        sanitizedUrl = parsed.toString();
      }
    } catch {
      // Keep original string if URL parsing fails
    }
  }

  return new Pool({
    connectionString: sanitizedUrl,
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    max: process.env.VERCEL ? 3 : 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 20000,
  });
}

function getPrismaClient(): PrismaClient {
  if (globalForPrisma.__prisma) {
    return globalForPrisma.__prisma;
  }

  const connectionString = process.env.DATABASE_URL || process.env.DIRECT_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL or DIRECT_URL is not configured in environment variables.');
  }

  const pool = globalForPrisma.__pgPool ?? createPgPool(connectionString);
  globalForPrisma.__pgPool = pool;

  const adapter = new PrismaPg(pool);
  const client = new PrismaClient({ adapter });
  globalForPrisma.__prisma = client;

  return client;
}

const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});

const JWT_SECRET = process.env.JWT_SECRET || 'joutia-agadir-dev-jwt-secret-change-in-production';
const AUTH_COOKIE_NAME = 'joutia_token';
const JWT_EXPIRES_IN = '7d';

interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string;
  userRole?: string;
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(val);
    }
  }
  return cookies;
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[AUTH_COOKIE_NAME] || null;
}

function signAuthToken(user: { id: string; email: string; role: string }): string {
  return jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
      req.userId = decoded.userId;
      req.userEmail = decoded.email;
      req.userRole = decoded.role;
    } catch {
      // Invalid or expired token is ignored on optional-auth routes
    }
  }
  next();
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ success: false, error: 'Authentification requise' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    req.userRole = decoded.role;
    next();
  } catch {
    res.status(401).json({ success: false, error: 'Session expirée ou jeton invalide' });
  }
}

async function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ success: false, error: 'Authentification administrateur requise' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    if (decoded.role !== 'admin') {
      res.status(403).json({ success: false, error: 'Accès refusé : droits administrateur requis' });
      return;
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true },
    });

    if (!dbUser || dbUser.role !== 'admin') {
      res.status(403).json({ success: false, error: 'Accès refusé : droits administrateur requis' });
      return;
    }

    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    req.userRole = dbUser.role;
    next();
  } catch {
    res.status(401).json({ success: false, error: 'Session expirée ou jeton invalide' });
  }
}

function sanitizeUser(user: {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  sellerType: string;
  role: string;
  avatarUrl: string | null;
  memberSince: string;
}): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    city: user.city,
    sellerType: user.sellerType as UserProfile['sellerType'],
    role: user.role === 'admin' ? 'admin' : 'user',
    avatarUrl: user.avatarUrl ?? undefined,
    memberSince: user.memberSince,
  };
}

function formatListing(row: {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  price: number;
  currency: string;
  isNegotiable: boolean;
  category: string;
  subcategory: string | null;
  city: string;
  cityAr: string;
  neighborhood: string;
  neighborhoodAr: string;
  images: string[];
  phone: string;
  whatsapp: string;
  condition: string;
  sellerName: string;
  sellerType: string;
  date: string;
  views: number;
  isFeatured: boolean;
  status: string;
  userId: string | null;
  createdAt: Date;
}): ListingDto {
  return {
    id: row.id,
    title: row.title,
    titleAr: row.titleAr,
    description: row.description,
    descriptionAr: row.descriptionAr,
    price: row.price,
    currency: row.currency,
    isNegotiable: row.isNegotiable,
    category: row.category,
    subcategory: row.subcategory ?? undefined,
    city: row.city,
    cityAr: row.cityAr,
    neighborhood: row.neighborhood,
    neighborhoodAr: row.neighborhoodAr,
    images: row.images,
    phone: row.phone,
    whatsapp: row.whatsapp,
    condition: row.condition as ListingDto['condition'],
    sellerName: row.sellerName,
    sellerType: row.sellerType as ListingDto['sellerType'],
    date: row.date,
    views: row.views,
    isFeatured: row.isFeatured,
    status: row.status as ListingDto['status'],
    userId: row.userId ?? undefined,
    createdAt: row.createdAt.getTime(),
  };
}

function formatBanner(row: {
  enabled: boolean;
  imageUrl: string;
  badgeTextFr: string | null;
  badgeTextAr: string | null;
  titleFr: string;
  titleAr: string;
  descriptionFr: string;
  descriptionAr: string;
  buttonTextFr: string;
  buttonTextAr: string;
  linkUrl: string;
  openInNewTab: boolean;
  styleVariant: string | null;
}): TopBannerConfig {
  return {
    enabled: row.enabled,
    imageUrl: row.imageUrl,
    badgeTextFr: row.badgeTextFr ?? undefined,
    badgeTextAr: row.badgeTextAr ?? undefined,
    titleFr: row.titleFr,
    titleAr: row.titleAr,
    descriptionFr: row.descriptionFr,
    descriptionAr: row.descriptionAr,
    buttonTextFr: row.buttonTextFr,
    buttonTextAr: row.buttonTextAr,
    linkUrl: row.linkUrl,
    openInNewTab: row.openInNewTab,
    styleVariant: (row.styleVariant as TopBannerConfig['styleVariant']) ?? 'gradient',
  };
}

const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Health Check
  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({
        status: 'ok',
        service: 'Joutia Agadir Backend API',
        region: 'Souss-Massa, Morocco',
        database: 'Supabase PostgreSQL (Prisma)',
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Health check failed:', err);
      res.status(503).json({
        status: 'error',
        service: 'Joutia Agadir Backend API',
        database: 'Disconnected',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // Top Announcement Banner API
  app.get('/api/banner', async (_req: Request, res: Response) => {
    try {
      const banner = await prisma.topBanner.findUnique({ where: { id: 'default' } });
      res.json({
        success: true,
        data: banner ? formatBanner(banner) : DEFAULT_TOP_BANNER,
      });
    } catch (err) {
      console.error('Error fetching banner:', err);
      res.status(500).json({ success: false, error: 'Failed to load banner' });
    }
  });

  app.post('/api/banner', requireAdmin, async (req: Request, res: Response) => {
    try {
      const existing = await prisma.topBanner.findUnique({ where: { id: 'default' } });
      const base = existing ? formatBanner(existing) : DEFAULT_TOP_BANNER;
      const merged: TopBannerConfig = {
        ...base,
        ...req.body,
      };

      const saved = await prisma.topBanner.upsert({
        where: { id: 'default' },
        update: {
          enabled: Boolean(merged.enabled),
          imageUrl: merged.imageUrl,
          badgeTextFr: merged.badgeTextFr ?? null,
          badgeTextAr: merged.badgeTextAr ?? null,
          titleFr: merged.titleFr,
          titleAr: merged.titleAr,
          descriptionFr: merged.descriptionFr,
          descriptionAr: merged.descriptionAr,
          buttonTextFr: merged.buttonTextFr,
          buttonTextAr: merged.buttonTextAr,
          linkUrl: merged.linkUrl,
          openInNewTab: Boolean(merged.openInNewTab),
          styleVariant: merged.styleVariant ?? 'gradient',
        },
        create: {
          id: 'default',
          enabled: Boolean(merged.enabled),
          imageUrl: merged.imageUrl,
          badgeTextFr: merged.badgeTextFr ?? null,
          badgeTextAr: merged.badgeTextAr ?? null,
          titleFr: merged.titleFr,
          titleAr: merged.titleAr,
          descriptionFr: merged.descriptionFr,
          descriptionAr: merged.descriptionAr,
          buttonTextFr: merged.buttonTextFr,
          buttonTextAr: merged.buttonTextAr,
          linkUrl: merged.linkUrl,
          openInNewTab: Boolean(merged.openInNewTab),
          styleVariant: merged.styleVariant ?? 'gradient',
        },
      });

      res.json({
        success: true,
        data: formatBanner(saved),
        message: 'Bannière mise à jour avec succès',
      });
    } catch (err) {
      console.error('Error saving banner:', err);
      res.status(500).json({ success: false, error: 'Failed to update banner' });
    }
  });

  // Listing-Detail Sponsored Banner Settings API (separate from Google AdSense)
  app.get('/api/settings/sponsored-banner', async (_req: Request, res: Response) => {
    try {
      const banner = await prisma.sponsoredBanner.findUnique({ where: { id: 'default' } });
      res.json({
        success: true,
        data: banner
          ? {
              enabled: banner.enabled,
              title: banner.title,
              imageUrl: banner.imageUrl,
              targetUrl: banner.targetUrl,
            }
          : DEFAULT_SPONSORED_BANNER,
      });
    } catch (err) {
      console.error('Error fetching sponsored banner:', err);
      res.status(500).json({ success: false, error: 'Failed to load sponsored banner' });
    }
  });

  app.put('/api/settings/sponsored-banner', requireAdmin, async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const existing = await prisma.sponsoredBanner.findUnique({ where: { id: 'default' } });
      const enabled = body.enabled !== undefined ? Boolean(body.enabled) : (existing?.enabled ?? false);
      const title = body.title !== undefined ? String(body.title).trim() : (existing?.title ?? 'Sponsorisé');
      const imageUrl = body.imageUrl !== undefined ? String(body.imageUrl).trim() : (existing?.imageUrl ?? '');
      const targetUrl = body.targetUrl !== undefined ? String(body.targetUrl).trim() : (existing?.targetUrl ?? '');

      const saved = await prisma.sponsoredBanner.upsert({
        where: { id: 'default' },
        update: { enabled, title, imageUrl, targetUrl },
        create: { id: 'default', enabled, title, imageUrl, targetUrl },
      });

      res.json({
        success: true,
        data: {
          enabled: saved.enabled,
          title: saved.title,
          imageUrl: saved.imageUrl,
          targetUrl: saved.targetUrl,
        },
        message: 'Bannière sponsorisée mise à jour avec succès',
      });
    } catch (err) {
      console.error('Error saving sponsored banner:', err);
      res.status(500).json({ success: false, error: 'Failed to update sponsored banner' });
    }
  });

  // Google AdSense Settings API & /ads.txt verification route
  app.get('/api/settings/adsense', async (_req: Request, res: Response) => {
    try {
      const row = await prisma.adSenseSettings.findUnique({ where: { id: 'default' } });
      res.json({
        success: true,
        data: row
          ? {
              publisherId: row.publisherId,
              enableAutoAds: row.enableAutoAds,
              showAdSlots: row.showAdSlots,
              leaderboardSlot: row.leaderboardSlot,
              sidebarSlot: row.sidebarSlot,
              infeedSlot: row.infeedSlot,
            }
          : DEFAULT_ADSENSE_SETTINGS,
      });
    } catch (err) {
      console.error('Error fetching AdSense settings:', err);
      res.status(500).json({ success: false, error: 'Failed to load AdSense settings' });
    }
  });

  app.put('/api/settings/adsense', requireAdmin, async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const existing = await prisma.adSenseSettings.findUnique({ where: { id: 'default' } });

      const publisherId =
        body.publisherId !== undefined
          ? String(body.publisherId).trim()
          : (existing?.publisherId ?? '');
      const enableAutoAds =
        body.enableAutoAds !== undefined
          ? Boolean(body.enableAutoAds)
          : (existing?.enableAutoAds ?? true);
      const showAdSlots =
        body.showAdSlots !== undefined
          ? Boolean(body.showAdSlots)
          : (existing?.showAdSlots ?? false);
      const leaderboardSlot =
        body.leaderboardSlot !== undefined
          ? String(body.leaderboardSlot).trim()
          : (existing?.leaderboardSlot ?? '');
      const sidebarSlot =
        body.sidebarSlot !== undefined
          ? String(body.sidebarSlot).trim()
          : (existing?.sidebarSlot ?? '');
      const infeedSlot =
        body.infeedSlot !== undefined
          ? String(body.infeedSlot).trim()
          : (existing?.infeedSlot ?? '');

      const saved = await prisma.adSenseSettings.upsert({
        where: { id: 'default' },
        update: {
          publisherId,
          enableAutoAds,
          showAdSlots,
          leaderboardSlot,
          sidebarSlot,
          infeedSlot,
        },
        create: {
          id: 'default',
          publisherId,
          enableAutoAds,
          showAdSlots,
          leaderboardSlot,
          sidebarSlot,
          infeedSlot,
        },
      });

      res.json({
        success: true,
        data: {
          publisherId: saved.publisherId,
          enableAutoAds: saved.enableAutoAds,
          showAdSlots: saved.showAdSlots,
          leaderboardSlot: saved.leaderboardSlot,
          sidebarSlot: saved.sidebarSlot,
          infeedSlot: saved.infeedSlot,
        },
        message: 'Paramètres Google AdSense enregistrés avec succès',
      });
    } catch (err) {
      console.error('Error saving AdSense settings:', err);
      res.status(500).json({ success: false, error: 'Failed to update AdSense settings' });
    }
  });

  app.get('/ads.txt', async (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    try {
      const row = await prisma.adSenseSettings.findUnique({ where: { id: 'default' } });
      const rawPub = (row?.publisherId || process.env.ADSENSE_PUBLISHER_ID || '').trim();
      const match = rawPub.match(/^(?:ca-)?(pub-\d+)$/i);
      if (match) {
        res.send(`google.com, ${match[1].toLowerCase()}, DIRECT, f08c47fec0942fa0\n`);
        return;
      }
    } catch (err) {
      console.error('Error serving /ads.txt:', err);
    }
    res.send('# Google AdSense Publisher ID not configured yet\n');
  });

  // Promotional Popup Banner (250x250) Settings API
  app.get('/api/settings/popup-banner', async (_req: Request, res: Response) => {
    try {
      const row = await prisma.popupBanner.findUnique({ where: { id: 'default' } });
      res.json({
        success: true,
        data: row
          ? {
              enabled: row.enabled,
              imageUrl: row.imageUrl,
              title: row.title,
              description: row.description,
              targetUrl: row.targetUrl,
              durationSeconds: row.durationSeconds,
            }
          : DEFAULT_POPUP_BANNER,
      });
    } catch (err) {
      console.error('Error fetching popup banner:', err);
      res.status(500).json({ success: false, error: 'Failed to load popup banner' });
    }
  });

  app.put('/api/settings/popup-banner', requireAdmin, async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const existing = await prisma.popupBanner.findUnique({ where: { id: 'default' } });

      const enabled = body.enabled !== undefined ? Boolean(body.enabled) : (existing?.enabled ?? false);
      const imageUrl = body.imageUrl !== undefined ? String(body.imageUrl).trim() : (existing?.imageUrl ?? '');
      const title = body.title !== undefined ? String(body.title).trim() : (existing?.title ?? '');
      const description = body.description !== undefined ? String(body.description).trim() : (existing?.description ?? '');
      const targetUrl = body.targetUrl !== undefined ? String(body.targetUrl).trim() : (existing?.targetUrl ?? '');
      const parsedDuration =
        body.durationSeconds !== undefined ? Number(body.durationSeconds) : (existing?.durationSeconds ?? 30);
      const durationSeconds =
        Number.isFinite(parsedDuration) && parsedDuration > 0
          ? Math.min(300, Math.max(5, Math.round(parsedDuration)))
          : 30;

      const saved = await prisma.popupBanner.upsert({
        where: { id: 'default' },
        update: { enabled, imageUrl, title, description, targetUrl, durationSeconds },
        create: { id: 'default', enabled, imageUrl, title, description, targetUrl, durationSeconds },
      });

      res.json({
        success: true,
        data: {
          enabled: saved.enabled,
          imageUrl: saved.imageUrl,
          title: saved.title,
          description: saved.description,
          targetUrl: saved.targetUrl,
          durationSeconds: saved.durationSeconds,
        },
        message: 'Popup promotionnel enregistré avec succès',
      });
    } catch (err) {
      console.error('Error saving popup banner:', err);
      res.status(500).json({ success: false, error: 'Failed to update popup banner' });
    }
  });

  // Categories with live active listing counts from PostgreSQL
  app.get('/api/categories', async (_req: Request, res: Response) => {
    try {
      const grouped = await prisma.listing.groupBy({
        by: ['category'],
        where: { status: 'active' },
        _count: { _all: true },
      });

      const countMap = new Map<string, number>();
      for (const row of grouped) {
        countMap.set(row.category, row._count._all);
      }

      const data = CATEGORIES.map((cat) => ({
        ...cat,
        count: countMap.get(cat.id) ?? 0,
      }));

      res.json({ success: true, data });
    } catch (err) {
      console.error('Error fetching categories:', err);
      res.status(500).json({ success: false, error: 'Failed to fetch categories' });
    }
  });

  // Locations & Zones
  app.get('/api/locations', async (_req: Request, res: Response) => {
    try {
      const locations = await prisma.cityZone.findMany({
        orderBy: { createdAt: 'asc' },
      });
      res.json({ success: true, data: locations });
    } catch (err) {
      console.error('Error fetching locations:', err);
      res.status(500).json({ success: false, error: 'Failed to fetch locations' });
    }
  });

  app.post('/api/locations', requireAdmin, async (req: Request, res: Response) => {
    const { nameFr, nameAr, neighborhoodsFr, neighborhoodsAr } = req.body;
    if (!nameFr || !nameAr) {
      res.status(400).json({ success: false, error: 'City name in French and Arabic is required' });
      return;
    }

    try {
      const newCity = await prisma.cityZone.create({
        data: {
          id: `city-${Date.now()}`,
          nameFr: String(nameFr).trim(),
          nameAr: String(nameAr).trim(),
          neighborhoodsFr: Array.isArray(neighborhoodsFr)
            ? neighborhoodsFr.map((n) => String(n).trim()).filter(Boolean)
            : [],
          neighborhoodsAr: Array.isArray(neighborhoodsAr)
            ? neighborhoodsAr.map((n) => String(n).trim()).filter(Boolean)
            : [],
        },
      });

      const allLocations = await prisma.cityZone.findMany({ orderBy: { createdAt: 'asc' } });
      res.status(201).json({ success: true, data: newCity, allLocations });
    } catch (err) {
      console.error('Error creating location:', err);
      res.status(500).json({ success: false, error: 'Failed to create city' });
    }
  });

  app.put('/api/locations/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const { nameFr, nameAr, neighborhoodsFr, neighborhoodsAr } = req.body;

    try {
      const existing = await prisma.cityZone.findUnique({ where: { id } });
      if (!existing) {
        res.status(404).json({ success: false, error: 'City / Commune not found' });
        return;
      }

      const data: Prisma.CityZoneUpdateInput = {};
      if (nameFr) data.nameFr = String(nameFr).trim();
      if (nameAr) data.nameAr = String(nameAr).trim();
      if (Array.isArray(neighborhoodsFr)) {
        data.neighborhoodsFr = neighborhoodsFr.map((n) => String(n).trim()).filter(Boolean);
      }
      if (Array.isArray(neighborhoodsAr)) {
        data.neighborhoodsAr = neighborhoodsAr.map((n) => String(n).trim()).filter(Boolean);
      }

      const updated = await prisma.cityZone.update({ where: { id }, data });
      const allLocations = await prisma.cityZone.findMany({ orderBy: { createdAt: 'asc' } });
      res.json({ success: true, data: updated, allLocations });
    } catch (err) {
      console.error('Error updating location:', err);
      res.status(500).json({ success: false, error: 'Failed to update city' });
    }
  });

  app.delete('/api/locations/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
      await prisma.cityZone.delete({ where: { id } });
      const allLocations = await prisma.cityZone.findMany({ orderBy: { createdAt: 'asc' } });
      res.json({ success: true, message: 'City deleted successfully', allLocations });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        res.status(404).json({ success: false, error: 'City not found' });
        return;
      }
      console.error('Error deleting location:', err);
      res.status(500).json({ success: false, error: 'Failed to delete city' });
    }
  });

  // Stats
  app.get('/api/stats', async (_req: Request, res: Response) => {
    try {
      const [activeListings, viewsAggregate, citiesCovered, totalUsers] = await Promise.all([
        prisma.listing.count({ where: { status: 'active' } }),
        prisma.listing.aggregate({ _sum: { views: true } }),
        prisma.cityZone.count(),
        prisma.user.count(),
      ]);

      res.json({
        success: true,
        data: {
          activeListings,
          totalViews: viewsAggregate._sum.views ?? 0,
          citiesCovered,
          totalUsers,
          dailyUsers: 2450,
        },
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
      res.status(500).json({ success: false, error: 'Failed to fetch stats' });
    }
  });

  // Query & Filter listings
  app.get('/api/listings', async (req: Request, res: Response) => {
    const {
      query,
      category,
      city,
      neighborhood,
      minPrice,
      maxPrice,
      condition,
      sellerType,
      status,
      sortBy,
    } = req.query;

    const andConditions: Prisma.ListingWhereInput[] = [];

    if (status === 'active' || status === 'sold') {
      andConditions.push({ status });
    }

    if (query && typeof query === 'string' && query.trim() !== '') {
      const q = query.trim();
      andConditions.push({
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { titleAr: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { descriptionAr: { contains: q, mode: 'insensitive' } },
          { city: { contains: q, mode: 'insensitive' } },
          { neighborhood: { contains: q, mode: 'insensitive' } },
        ],
      });
    }

    if (category && typeof category === 'string' && category !== 'all') {
      andConditions.push({ category });
    }

    if (city && typeof city === 'string' && city !== 'all') {
      andConditions.push({
        OR: [
          { city: { equals: city, mode: 'insensitive' } },
          { cityAr: { contains: city } },
        ],
      });
    }

    if (neighborhood && typeof neighborhood === 'string' && neighborhood !== 'all') {
      andConditions.push({
        OR: [
          { neighborhood: { equals: neighborhood, mode: 'insensitive' } },
          { neighborhoodAr: { contains: neighborhood } },
        ],
      });
    }

    if (condition && typeof condition === 'string' && condition !== 'all') {
      andConditions.push({ condition });
    }

    if (sellerType && typeof sellerType === 'string' && sellerType !== 'all') {
      andConditions.push({ sellerType });
    }

    const priceFilter: Prisma.FloatFilter = {};
    if (minPrice && !isNaN(Number(minPrice))) {
      priceFilter.gte = Number(minPrice);
    }
    if (maxPrice && !isNaN(Number(maxPrice))) {
      priceFilter.lte = Number(maxPrice);
    }
    if (Object.keys(priceFilter).length > 0) {
      andConditions.push({ price: priceFilter });
    }

    let orderBy: Prisma.ListingOrderByWithRelationInput = { createdAt: 'desc' };
    if (sortBy === 'price-asc') {
      orderBy = { price: 'asc' };
    } else if (sortBy === 'price-desc') {
      orderBy = { price: 'desc' };
    } else if (sortBy === 'popular') {
      orderBy = { views: 'desc' };
    }

    try {
      const rows = await prisma.listing.findMany({
        where: andConditions.length > 0 ? { AND: andConditions } : undefined,
        orderBy,
      });

      const data = rows.map(formatListing);
      res.json({
        success: true,
        count: data.length,
        data,
      });
    } catch (err) {
      console.error('Error querying listings:', err);
      res.status(500).json({ success: false, error: 'Failed to fetch listings' });
    }
  });

  // Get single listing with atomic view counter increment
  app.get('/api/listings/:id', async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
      const updated = await prisma.listing.update({
        where: { id },
        data: { views: { increment: 1 } },
      });

      res.json({ success: true, data: formatListing(updated) });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        res.status(404).json({ success: false, error: 'Listing not found' });
        return;
      }
      console.error('Error fetching listing:', err);
      res.status(500).json({ success: false, error: 'Failed to fetch listing' });
    }
  });

  // Create a new listing (associates with authenticated userId when logged in)
  app.post('/api/listings', optionalAuth, async (req: AuthenticatedRequest, res: Response) => {
    const body = req.body;
    if (!body.title || body.price === undefined || body.price === '' || !body.category || !body.city || !body.phone) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: title, price, category, city, phone',
      });
      return;
    }

    try {
      const images =
        Array.isArray(body.images) && body.images.length > 0
          ? body.images.map((img: unknown) => String(img))
          : ['https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=800&q=80'];

      const created = await prisma.listing.create({
        data: {
          id: `ad-${Date.now()}`,
          title: String(body.title),
          titleAr: String(body.titleAr || body.title),
          description: String(body.description || ''),
          descriptionAr: String(body.descriptionAr || body.description || ''),
          price: Number(body.price),
          currency: 'DH',
          isNegotiable: Boolean(body.isNegotiable),
          category: String(body.category),
          subcategory: body.subcategory ? String(body.subcategory) : null,
          city: String(body.city),
          cityAr: String(body.cityAr || body.city),
          neighborhood: String(body.neighborhood || 'Centre'),
          neighborhoodAr: String(body.neighborhoodAr || body.neighborhood || 'وسط المدينة'),
          images,
          phone: String(body.phone),
          whatsapp: String(body.whatsapp || String(body.phone).replace(/[^0-9]/g, '')),
          condition: String(body.condition || 'Bon état'),
          sellerName: String(body.sellerName || 'Vendeur Agadir'),
          sellerType: String(body.sellerType || 'particulier'),
          date: "À l'instant",
          views: 1,
          isFeatured: Boolean(body.isFeatured),
          status: 'active',
          userId: req.userId ?? null,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Listing published successfully on Joutia Agadir',
        data: formatListing(created),
      });
    } catch (err) {
      console.error('Error creating listing:', err);
      res.status(500).json({ success: false, error: 'Failed to create listing' });
    }
  });

  // Update listing status (active / sold) - requires owner or admin
  app.put('/api/listings/:id/status', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    if (status !== 'active' && status !== 'sold') {
      res.status(400).json({ success: false, error: 'Invalid status value' });
      return;
    }

    try {
      const [listing, actor] = await Promise.all([
        prisma.listing.findUnique({ where: { id }, select: { id: true, userId: true } }),
        prisma.user.findUnique({ where: { id: req.userId! }, select: { role: true } }),
      ]);

      if (!listing) {
        res.status(404).json({ success: false, error: 'Listing not found' });
        return;
      }

      const isAdmin = actor?.role === 'admin';
      const isOwner = Boolean(listing.userId && listing.userId === req.userId);
      if (!isAdmin && !isOwner) {
        res.status(403).json({ success: false, error: 'Action réservée au propriétaire ou à l\'administrateur' });
        return;
      }

      const updated = await prisma.listing.update({
        where: { id },
        data: { status },
      });

      res.json({ success: true, data: formatListing(updated) });
    } catch (err) {
      console.error('Error updating listing status:', err);
      res.status(500).json({ success: false, error: 'Failed to update listing status' });
    }
  });

  // Delete listing - requires owner or admin
  app.delete('/api/listings/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;

    try {
      const [listing, actor] = await Promise.all([
        prisma.listing.findUnique({ where: { id }, select: { id: true, userId: true } }),
        prisma.user.findUnique({ where: { id: req.userId! }, select: { role: true } }),
      ]);

      if (!listing) {
        res.status(404).json({ success: false, error: 'Listing not found' });
        return;
      }

      const isAdmin = actor?.role === 'admin';
      const isOwner = Boolean(listing.userId && listing.userId === req.userId);
      if (!isAdmin && !isOwner) {
        res.status(403).json({ success: false, error: 'Action réservée au propriétaire ou à l\'administrateur' });
        return;
      }

      await prisma.listing.delete({ where: { id } });
      res.json({ success: true, message: 'Listing deleted successfully' });
    } catch (err) {
      console.error('Error deleting listing:', err);
      res.status(500).json({ success: false, error: 'Failed to delete listing' });
    }
  });

  // Favorites API (scoped to authenticated user)
  app.get('/api/favorites', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const favorites = await prisma.favorite.findMany({
        where: { userId: req.userId! },
        include: { listing: true },
        orderBy: { createdAt: 'desc' },
      });

      const data = favorites.map((fav) => formatListing(fav.listing));
      const favoriteIds = favorites.map((fav) => fav.listingId);
      res.json({ success: true, data, favoriteIds });
    } catch (err) {
      console.error('Error fetching favorites:', err);
      res.status(500).json({ success: false, error: 'Failed to fetch favorites' });
    }
  });

  app.post('/api/favorites/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const { id: listingId } = req.params;
    const userId = req.userId!;

    try {
      const listing = await prisma.listing.findUnique({
        where: { id: listingId },
        select: { id: true },
      });
      if (!listing) {
        res.status(404).json({ success: false, error: 'Listing not found' });
        return;
      }

      const existing = await prisma.favorite.findUnique({
        where: {
          userId_listingId: { userId, listingId },
        },
      });

      let isFavorite: boolean;
      if (existing) {
        await prisma.favorite.delete({ where: { id: existing.id } });
        isFavorite = false;
      } else {
        await prisma.favorite.create({ data: { userId, listingId } });
        isFavorite = true;
      }

      const userFavorites = await prisma.favorite.findMany({
        where: { userId },
        select: { listingId: true },
      });

      res.json({
        success: true,
        isFavorite,
        favoriteIds: userFavorites.map((f) => f.listingId),
      });
    } catch (err) {
      console.error('Error toggling favorite:', err);
      res.status(500).json({ success: false, error: 'Failed to toggle favorite' });
    }
  });

  // Auth: Register
  app.post('/api/auth/register', async (req: Request, res: Response) => {
    const { name, email, password, phone, city, sellerType } = req.body ?? {};
    if (!name || !email || !password) {
      res.status(400).json({ success: false, error: 'Nom, email et mot de passe sont obligatoires' });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    try {
      const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (existing) {
        res.status(400).json({ success: false, error: 'Cet email est déjà enregistré' });
        return;
      }

      const hashedPassword = await bcrypt.hash(String(password), 10);
      const newUser = await prisma.user.create({
        data: {
          id: `usr-${Date.now()}`,
          name: String(name).trim(),
          email: normalizedEmail,
          password: hashedPassword,
          phone: phone ? String(phone).trim() : '0600000000',
          city: city ? String(city).trim() : 'Agadir Ville',
          sellerType: sellerType === 'professionnel' ? 'professionnel' : 'particulier',
          role: 'user',
          memberSince: "Aujourd'hui",
        },
      });

      const token = signAuthToken(newUser);
      setAuthCookie(res, token);
      res.status(201).json({ success: true, token, user: sanitizeUser(newUser) });
    } catch (err) {
      const errInfo =
        err instanceof Error
          ? { name: err.name, message: err.message, code: (err as { code?: string }).code, stack: err.stack }
          : { raw: String(err) };
      console.error('[AUTH_REGISTER_ERROR]', errInfo);
      res.status(500).json({
        success: false,
        error: "Erreur lors de l'inscription",
        details: err instanceof Error ? err.message : undefined,
      });
    }
  });

  // Auth: Login
  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      res.status(400).json({ success: false, error: 'Email et mot de passe sont requis' });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    try {
      const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (!user) {
        res.status(401).json({ success: false, error: 'Email ou mot de passe incorrect' });
        return;
      }

      const isMatch = await bcrypt.compare(String(password), user.password);
      if (!isMatch) {
        res.status(401).json({ success: false, error: 'Email ou mot de passe incorrect' });
        return;
      }

      const token = signAuthToken(user);
      setAuthCookie(res, token);
      res.json({ success: true, token, user: sanitizeUser(user) });
    } catch (err) {
      const errInfo =
        err instanceof Error
          ? { name: err.name, message: err.message, code: (err as { code?: string }).code, stack: err.stack }
          : { raw: String(err) };
      console.error('[AUTH_LOGIN_ERROR]', errInfo);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la connexion',
        details: err instanceof Error ? err.message : undefined,
      });
    }
  });

  // Auth: Current user session
  app.get('/api/auth/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await prisma.user.findUnique({ where: { id: req.userId! } });
      if (!user) {
        res.status(404).json({ success: false, error: 'Utilisateur non trouvé' });
        return;
      }
      res.json({ success: true, user: sanitizeUser(user) });
    } catch (err) {
      console.error('Error fetching current user:', err);
      res.status(500).json({ success: false, error: 'Erreur lors de la récupération du profil' });
    }
  });

  // Auth: Logout (clears HttpOnly cookie)
  app.post('/api/auth/logout', (_req: Request, res: Response) => {
    res.clearCookie(AUTH_COOKIE_NAME, { path: '/' });
    res.json({ success: true });
  });

  // Auth: Update profile
  app.put('/api/auth/profile/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    if (req.userId !== id) {
      res.status(403).json({ success: false, error: 'Action non autorisée sur ce profil' });
      return;
    }

    const { name, phone, city, sellerType } = req.body;

    try {
      const data: Prisma.UserUpdateInput = {};
      if (name) data.name = String(name).trim();
      if (phone) data.phone = String(phone).trim();
      if (city) data.city = String(city).trim();
      if (sellerType === 'particulier' || sellerType === 'professionnel') {
        data.sellerType = sellerType;
      }

      const updated = await prisma.user.update({ where: { id }, data });
      res.json({ success: true, user: sanitizeUser(updated) });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        res.status(404).json({ success: false, error: 'Utilisateur non trouvé' });
        return;
      }
      console.error('Error updating profile:', err);
      res.status(500).json({ success: false, error: 'Erreur lors de la mise à jour du profil' });
    }
  });

// Express JSON error handler (prevents non-JSON 500 responses on API routes)
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[EXPRESS_UNHANDLED_ERROR]', err);
  if (res.headersSent) return;
  const message = err instanceof Error ? err.message : 'Erreur interne du serveur';
  res.status(500).json({ success: false, error: message });
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  // Vite middleware for development & Static hosting for production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Joutia Agadir Full-Stack Server running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch(async (err) => {
    console.error('Failed to start server:', err);
    await prisma.$disconnect();
    process.exit(1);
  });
}

export default app;
