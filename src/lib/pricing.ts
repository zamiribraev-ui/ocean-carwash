import type { Service } from '@/lib/types';

export type VehicleClassId = 'passenger' | 'crossover' | 'suv' | 'large-suv' | 'minivan';
export type BookableServiceId = 'body-salon' | 'body' | 'interior' | 'km';
export type PriceValue = number | string;

export interface VehicleClassConfig {
  id: VehicleClassId;
  label: string;
  shortLabel: string;
  slug: string;
}

export interface BookableServiceConfig {
  id: BookableServiceId;
  name: string;
  shortName: string;
  slugBase: string;
  description: string;
  durationMinutes: number;
  prices: Record<VehicleClassId, number>;
}

export interface AdditionalServiceConfig {
  id: string;
  name: string;
  prices: Record<VehicleClassId, PriceValue>;
}

export const VEHICLE_CLASSES: VehicleClassConfig[] = [
  { id: 'passenger', label: 'Легковые машины', shortLabel: 'Легковые', slug: 'legkovye' },
  { id: 'crossover', label: 'Кроссовер / паркетник', shortLabel: 'Кроссовер', slug: 'crossover' },
  { id: 'suv', label: 'Джипы', shortLabel: 'Джип', slug: 'suv' },
  { id: 'large-suv', label: 'Крупногабаритный джип', shortLabel: 'Большой джип', slug: 'large-suv' },
  { id: 'minivan', label: 'Минивэн', shortLabel: 'Минивэн', slug: 'minivan' },
];

export const BOOKABLE_SERVICES: BookableServiceConfig[] = [
  {
    id: 'body-salon',
    name: 'Кузов-салон',
    shortName: 'Кузов-салон',
    slugBase: 'kuzov-salon',
    description: 'Наружная мойка кузова и быстрая уборка салона в одном визите.',
    durationMinutes: 60,
    prices: {
      passenger: 4500,
      crossover: 5000,
      suv: 6000,
      'large-suv': 6500,
      minivan: 7500,
    },
  },
  {
    id: 'body',
    name: 'Кузов',
    shortName: 'Кузов',
    slugBase: 'kuzov',
    description: 'Мойка кузова с пеной, ополаскиванием и сушкой.',
    durationMinutes: 30,
    prices: {
      passenger: 2700,
      crossover: 3000,
      suv: 4000,
      'large-suv': 4500,
      minivan: 5000,
    },
  },
  {
    id: 'interior',
    name: 'Салон',
    shortName: 'Салон',
    slugBase: 'salon',
    description: 'Уборка салона, ковриков и основных зон контакта.',
    durationMinutes: 45,
    prices: {
      passenger: 2200,
      crossover: 2500,
      suv: 3000,
      'large-suv': 2500,
      minivan: 3000,
    },
  },
  {
    id: 'km',
    name: 'Комплексная мойка (КМ)',
    shortName: 'КМ',
    slugBase: 'km',
    description: 'Полный визит с акцентом на глубокую чистоту кузова и салона.',
    durationMinutes: 90,
    prices: {
      passenger: 10000,
      crossover: 11000,
      suv: 12000,
      'large-suv': 13000,
      minivan: 15000,
    },
  },
];

export const ADDITIONAL_SERVICES: AdditionalServiceConfig[] = [
  {
    id: 'dry-fog',
    name: 'Сухой туман',
    prices: { passenger: 3000, crossover: 3000, suv: 3000, 'large-suv': 3000, minivan: 3000 },
  },
  {
    id: 'tire-blackening',
    name: 'Чернение шин',
    prices: { passenger: 1000, crossover: 1000, suv: 1000, 'large-suv': 1000, minivan: 1000 },
  },
  {
    id: 'trunk-cleaning',
    name: 'Чистка багажника',
    prices: { passenger: 1000, crossover: 1000, suv: 1000, 'large-suv': 1000, minivan: 1000 },
  },
  {
    id: 'mat-cleaning',
    name: 'Чистка поликов',
    prices: { passenger: 1000, crossover: 1000, suv: 1000, 'large-suv': 1000, minivan: 1000 },
  },
  {
    id: 'underbody-wash',
    name: 'Мойка днища',
    prices: { passenger: 5000, crossover: 5000, suv: 5000, 'large-suv': 5000, minivan: 5000 },
  },
  {
    id: 'interior-polish',
    name: 'Полировка салона',
    prices: { passenger: 1500, crossover: 1500, suv: 1500, 'large-suv': 1500, minivan: 1500 },
  },
  {
    id: 'engine-wash',
    name: 'Мойка двигателя',
    prices: { passenger: 5000, crossover: 5000, suv: 5000, 'large-suv': 5000, minivan: 5000 },
  },
  {
    id: 'three-phase-wash',
    name: 'Трехфазная мойка',
    prices: { passenger: 15000, crossover: 18000, suv: 20000, 'large-suv': 22000, minivan: 25000 },
  },
  {
    id: 'leather-conditioner',
    name: 'Кондиционер кожи',
    prices: { passenger: 5000, crossover: 5000, suv: 5000, 'large-suv': 5000, minivan: 5000 },
  },
  {
    id: 'nano-wash',
    name: 'Наномойка',
    prices: { passenger: 3000, crossover: 3000, suv: 3000, 'large-suv': 3000, minivan: 3000 },
  },
  {
    id: 'wax',
    name: 'Воск',
    prices: { passenger: 1500, crossover: 1500, suv: 2000, 'large-suv': 2000, minivan: 2000 },
  },
  {
    id: 'cold-wax',
    name: 'Холодный воск',
    prices: { passenger: 1500, crossover: 1500, suv: 2000, 'large-suv': 2000, minivan: 2000 },
  },
  {
    id: 'hydropolymer',
    name: 'Гидрополимер',
    prices: { passenger: 2000, crossover: 2000, suv: 2200, 'large-suv': 2200, minivan: 2200 },
  },
  {
    id: 'body-rinse-no-foam',
    name: 'Отбивка кузова без пены',
    prices: { passenger: 1700, crossover: 1900, suv: 2200, 'large-suv': 2500, minivan: 3000 },
  },
  {
    id: 'body-rinse-foam',
    name: 'Отбивка кузова с пеной',
    prices: { passenger: 2000, crossover: 2100, suv: 2500, 'large-suv': 2800, minivan: 3600 },
  },
  {
    id: 'wheel-arches',
    name: 'Отбивка колес под крыльями',
    prices: { passenger: 2000, crossover: 2000, suv: 2000, 'large-suv': 2000, minivan: 2000 },
  },
  {
    id: 'radiator-rinse',
    name: 'Отбивка радиатора',
    prices: { passenger: 1000, crossover: 1000, suv: 1000, 'large-suv': 1000, minivan: 1000 },
  },
  {
    id: 'bug-removal',
    name: 'Удаление пятен от насекомых на капоте',
    prices: { passenger: 1500, crossover: 1500, suv: 1500, 'large-suv': 1500, minivan: 1500 },
  },
  {
    id: 'ice-removal',
    name: 'Отбивка льда под колесами',
    prices: { passenger: 2000, crossover: 2000, suv: 2000, 'large-suv': 2000, minivan: 2000 },
  },
  {
    id: 'after-hunting',
    name: 'Мойка после охоты, рыбалки и т.д.',
    prices: {
      passenger: 'Сверху 50%',
      crossover: 'Сверху 50%',
      suv: 'Сверху 50%',
      'large-suv': 'Сверху 50%',
      minivan: 'Сверху 50%',
    },
  },
];

export function formatPriceValue(value: PriceValue): string {
  if (typeof value === 'number') {
    return `${value.toLocaleString('ru-RU')} ₸`;
  }

  return value;
}

export function formatMinutes(value: number): string {
  return `${value} мин`;
}

export function getVehicleClassById(id: VehicleClassId): VehicleClassConfig {
  return VEHICLE_CLASSES.find((item) => item.id === id) ?? VEHICLE_CLASSES[0];
}

export function getBookableServiceById(id: BookableServiceId): BookableServiceConfig {
  return BOOKABLE_SERVICES.find((item) => item.id === id) ?? BOOKABLE_SERVICES[0];
}

export function buildBookableServiceSlug(serviceId: BookableServiceId, vehicleClassId: VehicleClassId): string {
  return `${getBookableServiceById(serviceId).slugBase}-${getVehicleClassById(vehicleClassId).slug}`;
}

export function findPricingMetaBySlug(slug: string): {
  vehicleClassId: VehicleClassId;
  serviceId: BookableServiceId;
} | null {
  for (const service of BOOKABLE_SERVICES) {
    for (const vehicleClass of VEHICLE_CLASSES) {
      if (slug === `${service.slugBase}-${vehicleClass.slug}`) {
        return { vehicleClassId: vehicleClass.id, serviceId: service.id };
      }
    }
  }

  return null;
}

export function createDemoBookableServices(locationId = '1'): Service[] {
  let index = 1;

  return BOOKABLE_SERVICES.flatMap((service) =>
    VEHICLE_CLASSES.map((vehicleClass) => ({
      id: `demo-${index++}`,
      location_id: locationId,
      slug: buildBookableServiceSlug(service.id, vehicleClass.id),
      name: `${service.name} — ${vehicleClass.shortLabel}`,
      description: service.description,
      service_type: 'wash',
      duration_minutes: service.durationMinutes,
      price: service.prices[vehicleClass.id],
      is_active: true,
    })),
  );
}
