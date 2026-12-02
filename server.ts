import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { CATEGORIES, CITY_ZONES, INITIAL_LISTINGS, DEFAULT_TOP_BANNER } from './src/data/initialData.ts';
import { Listing, CityZone, TopBannerConfig } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-Memory Database Store (with MongoDB-compatible model interface)
let listingsStore: Listing[] = [...INITIAL_LISTINGS];
let userFavoritesStore: string[] = ['ad-101', 'ad-104'];
let cityZonesStore: CityZone[] = [...CITY_ZONES];
let topBannerStore: TopBannerConfig = { ...DEFAULT_TOP_BANNER };

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // API Routes
  // Top Announcement Banner API
  app.get('/api/banner', (req: Request, res: Response) => {
    res.json({ success: true, data: topBannerStore });
  });

  app.post('/api/banner', (req: Request, res: Response) => {
    topBannerStore = {
      ...topBannerStore,
      ...req.body
    };
    res.json({ success: true, data: topBannerStore, message: 'Bannière mise à jour avec succès' });
  });

  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'Joutia Agadir Backend API',
      region: 'Souss-Massa, Morocco',
      database: 'MongoDB In-Memory Engine Active',
      timestamp: new Date().toISOString()
    });
  });

  // Get categories
  app.get('/api/categories', (req: Request, res: Response) => {
    res.json({ success: true, data: CATEGORIES });
  });

  // Get locations & zones
  app.get('/api/locations', (req: Request, res: Response) => {
    res.json({ success: true, data: cityZonesStore });
  });

  // Add new city / commune with neighborhoods
  app.post('/api/locations', (req: Request, res: Response) => {
    const { nameFr, nameAr, neighborhoodsFr, neighborhoodsAr } = req.body;
    if (!nameFr || !nameAr) {
      res.status(400).json({ success: false, error: 'City name in French and Arabic is required' });
      return;
    }

    const id = `city-${Date.now()}`;
    const newCity: CityZone = {
      id,
      nameFr: nameFr.trim(),
      nameAr: nameAr.trim(),
      neighborhoodsFr: Array.isArray(neighborhoodsFr) ? neighborhoodsFr.map(n => String(n).trim()).filter(Boolean) : [],
      neighborhoodsAr: Array.isArray(neighborhoodsAr) ? neighborhoodsAr.map(n => String(n).trim()).filter(Boolean) : []
    };

    cityZonesStore.push(newCity);
    res.status(201).json({ success: true, data: newCity, allLocations: cityZonesStore });
  });

  // Update existing city / commune (add or remove quartiers)
  app.put('/api/locations/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { nameFr, nameAr, neighborhoodsFr, neighborhoodsAr } = req.body;
    const city = cityZonesStore.find(c => c.id === id);

    if (!city) {
      res.status(404).json({ success: false, error: 'City / Commune not found' });
      return;
    }

    if (nameFr) city.nameFr = nameFr.trim();
    if (nameAr) city.nameAr = nameAr.trim();
    if (Array.isArray(neighborhoodsFr)) {
      city.neighborhoodsFr = neighborhoodsFr.map(n => String(n).trim()).filter(Boolean);
    }
    if (Array.isArray(neighborhoodsAr)) {
      city.neighborhoodsAr = neighborhoodsAr.map(n => String(n).trim()).filter(Boolean);
    }

    res.json({ success: true, data: city, allLocations: cityZonesStore });
  });

  // Delete city / commune
  app.delete('/api/locations/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const prevLen = cityZonesStore.length;
    cityZonesStore = cityZonesStore.filter(c => c.id !== id);

    if (cityZonesStore.length === prevLen) {
      res.status(404).json({ success: false, error: 'City not found' });
      return;
    }

    res.json({ success: true, message: 'City deleted successfully', allLocations: cityZonesStore });
  });

  // Get stats
  app.get('/api/stats', (req: Request, res: Response) => {
    const activeAds = listingsStore.filter(l => l.status === 'active').length;
    const totalViews = listingsStore.reduce((sum, l) => sum + l.views, 0);
    res.json({
      success: true,
      data: {
        activeListings: activeAds,
        totalViews,
        citiesCovered: cityZonesStore.length,
        dailyUsers: 2450
      }
    });
  });

  // Query & Filter listings
  app.get('/api/listings', (req: Request, res: Response) => {
    const {
      query,
      category,
      city,
      neighborhood,
      minPrice,
      maxPrice,
      condition,
      sellerType,
      sortBy
    } = req.query;

    let filtered = [...listingsStore];

    // Text search (in title, description, and Arabic counterparts)
    if (query && typeof query === 'string' && query.trim() !== '') {
      const q = query.toLowerCase().trim();
      filtered = filtered.filter(item => 
        item.title.toLowerCase().includes(q) ||
        item.titleAr.includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.descriptionAr.includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.neighborhood.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (category && typeof category === 'string' && category !== 'all') {
      filtered = filtered.filter(item => item.category === category);
    }

    // City / Zone filter
    if (city && typeof city === 'string' && city !== 'all') {
      filtered = filtered.filter(item => 
        item.city.toLowerCase() === city.toLowerCase() ||
        item.cityAr.includes(city)
      );
    }

    // Neighborhood filter
    if (neighborhood && typeof neighborhood === 'string' && neighborhood !== 'all') {
      filtered = filtered.filter(item => 
        item.neighborhood.toLowerCase() === neighborhood.toLowerCase() ||
        item.neighborhoodAr.includes(neighborhood)
      );
    }

    // Condition filter
    if (condition && typeof condition === 'string' && condition !== 'all') {
      filtered = filtered.filter(item => item.condition === condition);
    }

    // Seller type filter
    if (sellerType && typeof sellerType === 'string' && sellerType !== 'all') {
      filtered = filtered.filter(item => item.sellerType === sellerType);
    }

    // Price range filters
    if (minPrice && !isNaN(Number(minPrice))) {
      filtered = filtered.filter(item => item.price >= Number(minPrice));
    }
    if (maxPrice && !isNaN(Number(maxPrice))) {
      filtered = filtered.filter(item => item.price <= Number(maxPrice));
    }

    // Sorting
    if (sortBy === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'popular') {
      filtered.sort((a, b) => b.views - a.views);
    } else {
      // Default: Recent first
      filtered.sort((a, b) => b.createdAt - a.createdAt);
    }

    res.json({
      success: true,
      count: filtered.length,
      data: filtered
    });
  });

  // Get single listing with view counter increment
  app.get('/api/listings/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const listing = listingsStore.find(item => item.id === id);
    if (!listing) {
      res.status(404).json({ success: false, error: 'Listing not found' });
      return;
    }

    // Increment view count
    listing.views += 1;
    res.json({ success: true, data: listing });
  });

  // Create a new listing
  app.post('/api/listings', (req: Request, res: Response) => {
    const body = req.body;
    if (!body.title || !body.price || !body.category || !body.city || !body.phone) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: title, price, category, city, phone'
      });
      return;
    }

    const newListing: Listing = {
      id: `ad-${Date.now()}`,
      title: body.title,
      titleAr: body.titleAr || body.title,
      description: body.description || '',
      descriptionAr: body.descriptionAr || body.description || '',
      price: Number(body.price),
      currency: 'DH',
      isNegotiable: Boolean(body.isNegotiable),
      category: body.category,
      subcategory: body.subcategory || '',
      city: body.city,
      cityAr: body.cityAr || body.city,
      neighborhood: body.neighborhood || 'Centre',
      neighborhoodAr: body.neighborhoodAr || body.neighborhood || 'وسط المدينة',
      images: Array.isArray(body.images) && body.images.length > 0
        ? body.images
        : ['https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=800&q=80'],
      phone: body.phone,
      whatsapp: body.whatsapp || body.phone.replace(/[^0-9]/g, ''),
      condition: body.condition || 'Bon état',
      sellerName: body.sellerName || 'Vendeur Agadir',
      sellerType: body.sellerType || 'particulier',
      date: 'À l\'instant',
      views: 1,
      isFeatured: Boolean(body.isFeatured),
      status: 'active',
      createdAt: Date.now()
    };

    // Prepend to store
    listingsStore.unshift(newListing);

    res.status(201).json({
      success: true,
      message: 'Listing published successfully on Joutia Agadir',
      data: newListing
    });
  });

  // Update listing status (e.g. mark as sold / active)
  app.put('/api/listings/:id/status', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;
    const listing = listingsStore.find(item => item.id === id);
    if (!listing) {
      res.status(404).json({ success: false, error: 'Listing not found' });
      return;
    }

    if (status === 'active' || status === 'sold') {
      listing.status = status;
    }

    res.json({ success: true, data: listing });
  });

  // Delete listing
  app.delete('/api/listings/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const initialLen = listingsStore.length;
    listingsStore = listingsStore.filter(item => item.id !== id);

    if (listingsStore.length === initialLen) {
      res.status(404).json({ success: false, error: 'Listing not found' });
      return;
    }

    res.json({ success: true, message: 'Listing deleted successfully' });
  });

  // Favorites API
  app.get('/api/favorites', (req: Request, res: Response) => {
    const favorites = listingsStore.filter(l => userFavoritesStore.includes(l.id));
    res.json({ success: true, data: favorites, favoriteIds: userFavoritesStore });
  });

  app.post('/api/favorites/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    if (userFavoritesStore.includes(id)) {
      userFavoritesStore = userFavoritesStore.filter(favId => favId !== id);
      res.json({ success: true, isFavorite: false, favoriteIds: userFavoritesStore });
    } else {
      userFavoritesStore.push(id);
      res.json({ success: true, isFavorite: true, favoriteIds: userFavoritesStore });
    }
  });

  // User In-Memory DB & Auth API
  let usersStore = [
    {
      id: 'usr-default',
      name: 'Yassine Agadir',
      email: 'yassine@example.com',
      password: 'password123',
      phone: '0661234589',
      city: 'Agadir Ville',
      sellerType: 'particulier',
      memberSince: 'Mars 2024'
    }
  ];

  // Register
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, password, phone, city, sellerType } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ success: false, error: 'Nom, email et mot de passe sont obligatoires' });
      return;
    }

    const existing = usersStore.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      res.status(400).json({ success: false, error: 'Cet email est déjà enregistré' });
      return;
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      phone: phone ? phone.trim() : '0600000000',
      city: city || 'Agadir Ville',
      sellerType: sellerType || 'particulier',
      memberSince: 'Aujourd\'hui'
    };

    usersStore.push(newUser);
    const { password: _, ...userWithoutPass } = newUser;
    res.status(201).json({ success: true, user: userWithoutPass });
  });

  // Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, error: 'Email et mot de passe sont requis' });
      return;
    }

    const user = usersStore.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
      res.status(401).json({ success: false, error: 'Email ou mot de passe incorrect' });
      return;
    }

    const { password: _, ...userWithoutPass } = user;
    res.json({ success: true, user: userWithoutPass });
  });

  // Update profile
  app.put('/api/auth/profile/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, phone, city, sellerType } = req.body;
    const user = usersStore.find(u => u.id === id);

    if (!user) {
      res.status(404).json({ success: false, error: 'Utilisateur non trouvé' });
      return;
    }

    if (name) user.name = name.trim();
    if (phone) user.phone = phone.trim();
    if (city) user.city = city.trim();
    if (sellerType) user.sellerType = sellerType;

    const { password: _, ...userWithoutPass } = user;
    res.json({ success: true, user: userWithoutPass });
  });

  // Vite middleware for development & Static hosting for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Joutia Agadir Full-Stack Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
