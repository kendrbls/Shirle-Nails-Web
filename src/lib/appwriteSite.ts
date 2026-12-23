export interface ServiceItem {
  id: string;
  title: string;
  price: string;
  description: string;
  enabled: boolean;
}

export interface GalleryPhoto {
  id: string;
  urlOrPath: string;
  caption: string;
  isLocalFile?: boolean;
}

export interface StudioSiteData {
  id: string;
  businessName: string;
  domain: string;
  isPublished: boolean;
  heroTitle: string;
  heroSubtitle: string;
  whatsappPhone: string;
  email: string;
  hoursText: string;
  addressText: string;
  services: ServiceItem[];
  gallery: GalleryPhoto[];
}

export const APPWRITE_CONFIG = {
  endpoint: 'https://nyc.cloud.appwrite.io/v1',
  projectId: '6b2ad4fa002dd813a069',
  databaseId: 'cms',
  tableId: 'sites',
  rowId: 'demo-manicurista',
} as const;

export const STUDIO_STATIC = {
  instagramUrl: 'https://instagram.com/shir_av_30',
  instagramHandle: '@shir_av_30',
  mapsUrl: 'https://maps.app.goo.gl/v41dDPr88mftPZ2Y7',
  mapEmbedUrl:
    'https://www.google.com/maps?q=10.0544982,-84.4330419&z=17&output=embed',
  heroImage: '/images/hero.jpg',
  profileImage: '/images/perfil.jpg',
} as const;

export const DEFAULT_SHIRLE_DATA: StudioSiteData = {
  id: 'demo-manicurista',
  businessName: 'Shirle Nails Studio',
  domain: 'shirle.kendryweb.dev',
  isPublished: true,
  heroTitle: 'Shirle Nails Studio',
  heroSubtitle: 'Tu estilo comienza en tus manos',
  whatsappPhone: '+506 8741-5254',
  email: '',
  hoursText: 'Solo con cita previa',
  addressText:
    '50m este del parque central, contiguo a Farmacia Saba, Parqueo local #7',
  services: [
    {
      id: 'srv-semipermanente',
      title: 'Esmaltado semipermanente',
      price: '₡10.000',
      description: 'Básico',
      enabled: true,
    },
    {
      id: 'srv-rubber-base',
      title: 'Rubber base',
      price: '₡15.000',
      description: 'Refuerzo protector sobre uña natural',
      enabled: true,
    },
    {
      id: 'srv-pedicure-spa',
      title: 'Pedicure spa',
      price: '₡22.000',
      description: 'Limpieza profunda, exfoliación e hidratación',
      enabled: true,
    },
    {
      id: 'srv-estructuras-1-2',
      title: 'Estructuras — Largo 1 y 2',
      price: '₡20.000',
      description: 'Acrígel · acrílicas · resina · Gel X',
      enabled: true,
    },
    {
      id: 'srv-estructuras-3-4',
      title: 'Estructuras — Largo 3 y 4',
      price: '₡24.000',
      description: 'Acrígel · acrílicas · resina · Gel X',
      enabled: true,
    },
    {
      id: 'srv-estructuras-5-6',
      title: 'Estructuras — Largo 5 y 6',
      price: '₡26.000',
      description: 'Acrígel · acrílicas · resina · Gel X',
      enabled: true,
    },
    {
      id: 'srv-relleno-basico',
      title: 'Rellenos — básico',
      price: '₡13.000',
      description: 'Mantenimiento clásico de estructura',
      enabled: true,
    },
    {
      id: 'srv-relleno-elaborado',
      title: 'Rellenos — elaborados',
      price: '₡15.000',
      description: 'Mantenimiento con diseño elaborado',
      enabled: true,
    },
    {
      id: 'srv-retiro',
      title: 'Retiro de producto',
      price: '₡5.000',
      description: 'Retiro cuidadoso protegiendo tu uña natural',
      enabled: true,
    },
  ],
  gallery: [
    {
      id: 'gal-trabajo-01',
      urlOrPath: '/images/trabajo-01.jpg',
      caption: 'Diseño en estudio #1',
    },
    {
      id: 'gal-trabajo-02',
      urlOrPath: '/images/trabajo-02.jpg',
      caption: 'Diseño en estudio #2',
    },
    {
      id: 'gal-trabajo-03',
      urlOrPath: '/images/trabajo-03.jpg',
      caption: 'Diseño en estudio #3',
    },
    {
      id: 'gal-trabajo-04',
      urlOrPath: '/images/trabajo-04.jpg',
      caption: 'Diseño en estudio #4',
    },
    {
      id: 'gal-trabajo-05',
      urlOrPath: '/images/trabajo-05.jpg',
      caption: 'Diseño en estudio #5',
    },
    {
      id: 'gal-trabajo-06',
      urlOrPath: '/images/trabajo-06.jpg',
      caption: 'Diseño en estudio #6',
    },
  ],
};

function parseJsonArray<T>(raw: unknown, fallback: T[]): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function buildWhatsAppUrl(phone: string, serviceTitle?: string): string {
  const digits = (phone || '').replace(/\D/g, '') || '50687415254';
  const msg = serviceTitle
    ? `Hola, quiero reservar una cita para: ${serviceTitle}`
    : 'Hola, quiero reservar una cita en Shirle Nails Studio';
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

export async function fetchLiveStudioSite(): Promise<StudioSiteData> {
  const url =
    `${APPWRITE_CONFIG.endpoint}/tablesdb/${APPWRITE_CONFIG.databaseId}` +
    `/tables/${APPWRITE_CONFIG.tableId}/rows/${APPWRITE_CONFIG.rowId}`;

  const res = await fetch(url, {
    headers: {
      'X-Appwrite-Project': APPWRITE_CONFIG.projectId,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Appwrite HTTP ${res.status}`);
  }

  const row = (await res.json()) as Record<string, unknown>;
  const services = parseJsonArray<ServiceItem>(
    row.services,
    DEFAULT_SHIRLE_DATA.services
  );
  const gallery = parseJsonArray<GalleryPhoto>(
    row.gallery,
    DEFAULT_SHIRLE_DATA.gallery
  );

  const str = (key: string) =>
    typeof row[key] === 'string' ? (row[key] as string).trim() : '';

  return {
    id: String(row.$id ?? DEFAULT_SHIRLE_DATA.id),
    businessName: str('businessName'),
    domain: str('domain'),
    isPublished: row.isPublished !== false,
    heroTitle: str('heroTitle'),
    heroSubtitle: str('heroSubtitle'),
    whatsappPhone: str('whatsappPhone'),
    email: str('email'),
    hoursText: str('hoursText'),
    addressText: str('addressText'),
    services,
    gallery,
  };
}
