import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.ts';
import { CITY_ZONES, DEFAULT_TOP_BANNER, INITIAL_LISTINGS } from '../src/data/initialData.ts';

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('Missing DIRECT_URL or DATABASE_URL environment variable.');
}

const adapter = new PrismaPg({
  connectionString,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 20000,
});

const prisma = new PrismaClient({ adapter });

const DEFAULT_USER_ID = 'usr-default';
const DEFAULT_USER_AD_IDS = new Set(['ad-101', 'ad-107']);
const DEFAULT_FAVORITE_AD_IDS = ['ad-101', 'ad-104'];

async function main() {
  console.log('Seeding Joutia Agadir database...');

  // 1. Seed default demo user
  const hashedPassword = await bcrypt.hash('password123', 10);
  const defaultUser = await prisma.user.upsert({
    where: { id: DEFAULT_USER_ID },
    update: {
      name: 'Yassine Agadir',
      email: 'yassine@example.com',
      phone: '0661234589',
      city: 'Agadir Ville',
      sellerType: 'particulier',
      role: 'user',
      memberSince: 'Mars 2024',
    },
    create: {
      id: DEFAULT_USER_ID,
      name: 'Yassine Agadir',
      email: 'yassine@example.com',
      password: hashedPassword,
      phone: '0661234589',
      city: 'Agadir Ville',
      sellerType: 'particulier',
      role: 'user',
      memberSince: 'Mars 2024',
    },
  });

  // 1b. Seed main admin user
  const adminHashedPassword = await bcrypt.hash('As!Nat1982021', 10);
  await prisma.user.upsert({
    where: { email: 'rnami10@gmail.com' },
    update: {
      name: 'rnami1O',
      password: adminHashedPassword,
      role: 'admin',
    },
    create: {
      id: 'usr-admin',
      name: 'rnami1O',
      email: 'rnami10@gmail.com',
      password: adminHashedPassword,
      phone: '0600000000',
      city: 'Agadir Ville',
      sellerType: 'professionnel',
      role: 'admin',
      memberSince: 'Mars 2024',
    },
  });

  // 2. Seed CityZones
  for (const zone of CITY_ZONES) {
    await prisma.cityZone.upsert({
      where: { id: zone.id },
      update: {
        nameFr: zone.nameFr,
        nameAr: zone.nameAr,
        neighborhoodsFr: zone.neighborhoodsFr,
        neighborhoodsAr: zone.neighborhoodsAr,
      },
      create: {
        id: zone.id,
        nameFr: zone.nameFr,
        nameAr: zone.nameAr,
        neighborhoodsFr: zone.neighborhoodsFr,
        neighborhoodsAr: zone.neighborhoodsAr,
      },
    });
  }

  // 3. Seed TopBanner (singleton)
  await prisma.topBanner.upsert({
    where: { id: 'default' },
    update: {
      enabled: DEFAULT_TOP_BANNER.enabled,
      imageUrl: DEFAULT_TOP_BANNER.imageUrl,
      badgeTextFr: DEFAULT_TOP_BANNER.badgeTextFr ?? null,
      badgeTextAr: DEFAULT_TOP_BANNER.badgeTextAr ?? null,
      titleFr: DEFAULT_TOP_BANNER.titleFr,
      titleAr: DEFAULT_TOP_BANNER.titleAr,
      descriptionFr: DEFAULT_TOP_BANNER.descriptionFr,
      descriptionAr: DEFAULT_TOP_BANNER.descriptionAr,
      buttonTextFr: DEFAULT_TOP_BANNER.buttonTextFr,
      buttonTextAr: DEFAULT_TOP_BANNER.buttonTextAr,
      linkUrl: DEFAULT_TOP_BANNER.linkUrl,
      openInNewTab: DEFAULT_TOP_BANNER.openInNewTab,
      styleVariant: DEFAULT_TOP_BANNER.styleVariant ?? 'gradient',
    },
    create: {
      id: 'default',
      enabled: DEFAULT_TOP_BANNER.enabled,
      imageUrl: DEFAULT_TOP_BANNER.imageUrl,
      badgeTextFr: DEFAULT_TOP_BANNER.badgeTextFr ?? null,
      badgeTextAr: DEFAULT_TOP_BANNER.badgeTextAr ?? null,
      titleFr: DEFAULT_TOP_BANNER.titleFr,
      titleAr: DEFAULT_TOP_BANNER.titleAr,
      descriptionFr: DEFAULT_TOP_BANNER.descriptionFr,
      descriptionAr: DEFAULT_TOP_BANNER.descriptionAr,
      buttonTextFr: DEFAULT_TOP_BANNER.buttonTextFr,
      buttonTextAr: DEFAULT_TOP_BANNER.buttonTextAr,
      linkUrl: DEFAULT_TOP_BANNER.linkUrl,
      openInNewTab: DEFAULT_TOP_BANNER.openInNewTab,
      styleVariant: DEFAULT_TOP_BANNER.styleVariant ?? 'gradient',
    },
  });

  // 3b. Seed SponsoredBanner (singleton, disabled by default until configured in Admin)
  await prisma.sponsoredBanner.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      enabled: false,
      title: 'Sponsorisé',
      imageUrl: '',
      targetUrl: '',
    },
  });

  // 3c. Seed AdSenseSettings (singleton, ad slot placeholders hidden by default)
  await prisma.adSenseSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      publisherId: '',
      enableAutoAds: true,
      showAdSlots: false,
      leaderboardSlot: '',
      sidebarSlot: '',
      infeedSlot: '',
    },
  });

  // 3d. Seed PopupBanner (singleton, disabled by default until configured in Admin)
  await prisma.popupBanner.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      enabled: false,
      imageUrl: '',
      title: '',
      description: '',
      targetUrl: '',
      durationSeconds: 30,
    },
  });

  // 4. Seed initial Listings
  for (const item of INITIAL_LISTINGS) {
    const ownerId = DEFAULT_USER_AD_IDS.has(item.id) ? defaultUser.id : null;
    await prisma.listing.upsert({
      where: { id: item.id },
      update: {
        title: item.title,
        titleAr: item.titleAr,
        description: item.description,
        descriptionAr: item.descriptionAr,
        price: item.price,
        currency: item.currency,
        isNegotiable: Boolean(item.isNegotiable),
        category: item.category,
        subcategory: item.subcategory ?? null,
        city: item.city,
        cityAr: item.cityAr,
        neighborhood: item.neighborhood,
        neighborhoodAr: item.neighborhoodAr,
        images: item.images,
        phone: item.phone,
        whatsapp: item.whatsapp,
        condition: item.condition,
        sellerName: item.sellerName,
        sellerType: item.sellerType,
        date: item.date,
        views: item.views,
        isFeatured: Boolean(item.isFeatured),
        status: item.status,
        userId: ownerId,
      },
      create: {
        id: item.id,
        title: item.title,
        titleAr: item.titleAr,
        description: item.description,
        descriptionAr: item.descriptionAr,
        price: item.price,
        currency: item.currency,
        isNegotiable: Boolean(item.isNegotiable),
        category: item.category,
        subcategory: item.subcategory ?? null,
        city: item.city,
        cityAr: item.cityAr,
        neighborhood: item.neighborhood,
        neighborhoodAr: item.neighborhoodAr,
        images: item.images,
        phone: item.phone,
        whatsapp: item.whatsapp,
        condition: item.condition,
        sellerName: item.sellerName,
        sellerType: item.sellerType,
        date: item.date,
        views: item.views,
        isFeatured: Boolean(item.isFeatured),
        status: item.status,
        userId: ownerId,
        createdAt: new Date(item.createdAt),
      },
    });
  }

  // 5. Seed Favorites for default user
  for (const listingId of DEFAULT_FAVORITE_AD_IDS) {
    await prisma.favorite.upsert({
      where: {
        userId_listingId: {
          userId: defaultUser.id,
          listingId,
        },
      },
      update: {},
      create: {
        userId: defaultUser.id,
        listingId,
      },
    });
  }

  const [userCount, zoneCount, bannerCount, listingCount, favCount] = await Promise.all([
    prisma.user.count(),
    prisma.cityZone.count(),
    prisma.topBanner.count(),
    prisma.listing.count(),
    prisma.favorite.count(),
  ]);

  console.log('Seed completed:', {
    users: userCount,
    cityZones: zoneCount,
    topBanners: bannerCount,
    listings: listingCount,
    favorites: favCount,
  });
}

main()
  .catch((err) => {
    console.error('Error seeding database:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
