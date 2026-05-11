import { describe, expect, it } from 'vitest';
import {
  BOOKABLE_SERVICES,
  VEHICLE_CLASSES,
  buildBookableServiceSlug,
  createDemoBookableServices,
  findPricingMetaBySlug,
  formatPriceValue,
} from '@/lib/pricing';

describe('pricing helpers', () => {
  it('builds and resolves bookable slugs consistently', () => {
    const slug = buildBookableServiceSlug('body-salon', 'large-suv');

    expect(slug).toBe('kuzov-salon-large-suv');
    expect(findPricingMetaBySlug(slug)).toEqual({
      vehicleClassId: 'large-suv',
      serviceId: 'body-salon',
    });
  });

  it('creates demo services for each bookable service and vehicle class', () => {
    const demoServices = createDemoBookableServices('location-1');

    expect(demoServices).toHaveLength(BOOKABLE_SERVICES.length * VEHICLE_CLASSES.length);
    expect(demoServices[0].location_id).toBe('location-1');
    expect(demoServices.some((service) => service.slug === 'km-minivan')).toBe(true);
  });

  it('formats numeric and percentage pricing for display', () => {
    expect(formatPriceValue(4500)).toBe('4 500 ₸');
    expect(formatPriceValue('Сверху 50%')).toBe('Сверху 50%');
  });
});
