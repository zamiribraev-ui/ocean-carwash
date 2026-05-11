import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import PublicLayout from '@/components/layouts/PublicLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import type { AvailableSlot, Location, Service, Vehicle } from '@/lib/types';
import {
  BOOKABLE_SERVICES,
  VEHICLE_CLASSES,
  createDemoBookableServices,
  findPricingMetaBySlug,
  formatMinutes,
  formatPriceValue,
  getVehicleClassById,
  type BookableServiceId,
  type VehicleClassId,
} from '@/lib/pricing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

interface BookableServiceRecord extends Service {
  vehicleClassId: VehicleClassId;
  bookableServiceId: BookableServiceId;
}

const demoLocations: Location[] = [
  {
    id: '1',
    name: 'Ocean Carwash Central',
    slug: 'ocean-carwash-central',
    address: 'ул. Примерная, 1',
    timezone: 'Asia/Almaty',
    queue_invite_window_minutes: 15,
    fasttrack_surcharge: 3000,
    is_active: true,
    created_at: '',
    updated_at: '',
  },
];

function isVehicleClassId(value: string | null): value is VehicleClassId {
  return VEHICLE_CLASSES.some((item) => item.id === value);
}

function isBookableServiceId(value: string | null): value is BookableServiceId {
  return BOOKABLE_SERVICES.some((item) => item.id === value);
}

export default function BookPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const rawVehicleClass = searchParams.get('vehicleClass');
  const rawServiceKind = searchParams.get('serviceKind');
  const preselectedServiceId = searchParams.get('service') ?? '';
  const preselectedVehicleClass = isVehicleClassId(rawVehicleClass) ? rawVehicleClass : '';
  const preselectedServiceKind = isBookableServiceId(rawServiceKind) ? rawServiceKind : null;

  const [locations, setLocations] = useState<Location[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [slots, setSlots] = useState<AvailableSlot[]>([]);

  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedVehicleClass, setSelectedVehicleClass] = useState<VehicleClassId | ''>(
    preselectedVehicleClass || '',
  );
  const [selectedService, setSelectedService] = useState(preselectedServiceId);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const [customerNote, setCustomerNote] = useState('');
  const [fastTrackEnabled, setFastTrackEnabled] = useState(false);

  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [booked, setBooked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedLocationData = useMemo(
    () => locations.find((location) => location.id === selectedLocation) ?? null,
    [locations, selectedLocation],
  );

  const bookableServices = useMemo<BookableServiceRecord[]>(
    () =>
      services.flatMap((service) => {
        const pricingMeta = findPricingMetaBySlug(service.slug);
        if (!pricingMeta) {
          return [];
        }

        return [{ ...service, vehicleClassId: pricingMeta.vehicleClassId, bookableServiceId: pricingMeta.serviceId }];
      }),
    [services],
  );

  const visibleServices = useMemo(
    () =>
      bookableServices.filter(
        (service) =>
          (!service.location_id || service.location_id === selectedLocation) &&
          (!!selectedVehicleClass ? service.vehicleClassId === selectedVehicleClass : false),
      ),
    [bookableServices, selectedLocation, selectedVehicleClass],
  );

  const selectedServiceData = useMemo(
    () => bookableServices.find((service) => service.id === selectedService) ?? null,
    [bookableServices, selectedService],
  );

  const selectedVehicleClassData = useMemo(
    () => (selectedVehicleClass ? getVehicleClassById(selectedVehicleClass) : null),
    [selectedVehicleClass],
  );

  const basePrice = selectedServiceData?.price ?? 0;
  const fastTrackSurcharge = fastTrackEnabled ? basePrice : 0;
  const totalPrice = basePrice + fastTrackSurcharge;

  useEffect(() => {
    loadInitialData();
  }, [user]);

  useEffect(() => {
    if (selectedService && selectedServiceData && !selectedVehicleClass) {
      setSelectedVehicleClass(selectedServiceData.vehicleClassId);
    }
  }, [selectedService, selectedServiceData, selectedVehicleClass]);

  useEffect(() => {
    if (!bookableServices.length) return;

    if (!selectedVehicleClass && preselectedServiceId) {
      const preselectedById = bookableServices.find((service) => service.id === preselectedServiceId);
      if (preselectedById) {
        setSelectedVehicleClass(preselectedById.vehicleClassId);
      }
    }

    if (!selectedService && selectedVehicleClass && preselectedServiceKind) {
      const match = bookableServices.find(
        (service) =>
          service.bookableServiceId === preselectedServiceKind &&
          service.vehicleClassId === selectedVehicleClass &&
          (!service.location_id || service.location_id === selectedLocation),
      );

      if (match) {
        setSelectedService(match.id);
      }
    }
  }, [
    bookableServices,
    preselectedServiceId,
    preselectedServiceKind,
    selectedLocation,
    selectedService,
    selectedVehicleClass,
  ]);

  useEffect(() => {
    if (!selectedService || !selectedVehicleClass || !selectedLocation) return;

    const isStillVisible = visibleServices.some((service) => service.id === selectedService);
    if (!isStillVisible) {
      setSelectedService('');
      setSelectedSlot(null);
      setFastTrackEnabled(false);
    }
  }, [selectedService, visibleServices]);

  useEffect(() => {
    if (selectedDate && selectedLocation && selectedService) {
      loadSlots();
    } else {
      setSlots([]);
      setSelectedSlot(null);
    }
  }, [selectedDate, selectedLocation, selectedService]);

  const loadInitialData = async () => {
    if (!supabase) {
      setLocations(demoLocations);
      setServices(createDemoBookableServices());
      setSelectedLocation('1');
      return;
    }

    const { data: locationData } = await supabase
      .from('locations')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true });
    setLocations((locationData as Location[]) || []);

    if (locationData && locationData.length === 1) {
      setSelectedLocation(locationData[0].id);
    }

    const { data: serviceData } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .eq('service_type', 'wash')
      .order('price', { ascending: true })
      .order('name', { ascending: true });
    setServices((serviceData as Service[]) || []);

    if (user) {
      const { data: vehicleData } = await supabase
        .from('vehicles')
        .select('*')
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false });
      setVehicles((vehicleData as Vehicle[]) || []);
    } else {
      setVehicles([]);
      setSelectedVehicle('');
    }
  };

  const loadSlots = async () => {
    if (!supabase || !selectedLocation || !selectedService || !selectedDate) return;

    setSlotsLoading(true);
    setError(null);

    const { data, error: rpcError } = await supabase.rpc('get_available_slots', {
      p_location_id: selectedLocation,
      p_service_id: selectedService,
      p_booking_date: selectedDate,
    });

    if (rpcError) {
      setError(rpcError.message);
      setSlots([]);
    } else {
      setSlots((data as AvailableSlot[]) || []);
    }

    setSlotsLoading(false);
  };

  const handleBook = async () => {
    if (!supabase || !user || !selectedVehicle || !selectedSlot || !selectedServiceData) return;

    setLoading(true);
    setError(null);

    const { error: rpcError } = await supabase.rpc('create_booking', {
      p_location_id: selectedLocation,
      p_service_id: selectedService,
      p_vehicle_id: selectedVehicle,
      p_slot_start: selectedSlot.slot_start,
      p_customer_note: customerNote.trim() || null,
      p_fasttrack_enabled: fastTrackEnabled,
      p_fasttrack_surcharge: fastTrackEnabled ? selectedServiceData.price ?? 0 : null,
    });

    if (rpcError) {
      setError(rpcError.message);
    } else {
      setBooked(true);
    }

    setLoading(false);
  };

  const resetForm = () => {
    setBooked(false);
    setSelectedDate('');
    setSelectedSlot(null);
    setCustomerNote('');
    setFastTrackEnabled(false);
    setError(null);
  };

  if (booked) {
    return (
      <PublicLayout>
        <div className="container py-20 text-center">
          <CheckCircle2 className="mx-auto mb-6 h-16 w-16 text-accent" />
          <h1 className="mb-2 font-display text-2xl font-bold">Заявка принята</h1>
          <p className="mb-6 text-muted-foreground">
            Мы сохранили вашу запись в Ocean Carwash. Статус можно посмотреть в разделе «Мои записи».
          </p>
          <Button variant="outline" onClick={resetForm}>
            Создать ещё одну запись
          </Button>
        </div>
      </PublicLayout>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const canBook = !!user && !!selectedVehicle && !!selectedSlot && !!selectedServiceData;

  return (
    <PublicLayout>
      <div className="container py-12 md:py-20">
        <div className="mb-8 max-w-3xl">
          <h1 className="mb-2 font-display text-3xl font-bold md:text-4xl">Запись на мойку</h1>
          <p className="text-muted-foreground">
            Сначала выберите класс автомобиля, затем увидите доступные базовые услуги, точную цену и свободные слоты.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            {!user && (
              <div className="rounded-2xl border border-accent/20 bg-accent/10 p-4 text-sm text-foreground">
                <Link to="/login" className="font-semibold text-accent underline">
                  Войдите
                </Link>{' '}
                , чтобы выбрать автомобиль и завершить запись.
              </div>
            )}

            <section className="rounded-[28px] border border-border/60 bg-card p-6">
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Шаг 1</p>
                <h2 className="mt-2 font-display text-xl font-semibold">Класс автомобиля</h2>
              </div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {VEHICLE_CLASSES.map((vehicleClass) => {
                  const active = selectedVehicleClass === vehicleClass.id;

                  return (
                    <button
                      key={vehicleClass.id}
                      type="button"
                      onClick={() => {
                        setSelectedVehicleClass(vehicleClass.id);
                        setSelectedSlot(null);
                      }}
                      className={`rounded-2xl border px-4 py-4 text-left transition-colors ${
                        active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background hover:border-accent hover:bg-accent/5'
                      }`}
                    >
                      <div className="font-display text-base font-semibold">{vehicleClass.label}</div>
                      <div className={`mt-2 text-sm ${active ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                        Цена и доступные мойки обновятся под выбранный класс.
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-[28px] border border-border/60 bg-card p-6">
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Шаг 2</p>
                <h2 className="mt-2 font-display text-xl font-semibold">Локация и услуга</h2>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <Label className="mb-2 block font-semibold">Локация</Label>
                  <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите локацию" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location.id} value={location.id}>
                          {location.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="mb-2 block font-semibold">Услуга</Label>
                  <Select
                    value={selectedService}
                    onValueChange={(value) => {
                      setSelectedService(value);
                      setSelectedSlot(null);
                      setFastTrackEnabled(false);
                    }}
                    disabled={!selectedVehicleClass}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={selectedVehicleClass ? 'Выберите услугу' : 'Сначала выберите класс автомобиля'}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {visibleServices.map((service) => (
                        <SelectItem key={service.id} value={service.id}>
                          {service.name} • {formatPriceValue(service.price ?? 0)} • {formatMinutes(service.duration_minutes)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {selectedVehicleClass && visibleServices.length === 0 && (
                <div className="mt-4 rounded-2xl border border-border bg-background/70 p-4 text-sm text-muted-foreground">
                  Для выбранного класса пока нет активных услуг в базе. После загрузки 20 услуг из нового seed эта секция
                  заполнится автоматически.
                </div>
              )}

              {selectedServiceData && (
                <div className="mt-6 rounded-2xl border border-accent/20 bg-accent/5 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-display text-lg font-semibold">{selectedServiceData.name}</p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {selectedVehicleClassData?.label} • {formatMinutes(selectedServiceData.duration_minutes)}
                      </p>
                    </div>
                    <p className="text-xl font-semibold">{formatPriceValue(basePrice)}</p>
                  </div>
                </div>
              )}
            </section>

            <section className="rounded-[28px] border border-border/60 bg-card p-6">
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Шаг 3</p>
                <h2 className="mt-2 font-display text-xl font-semibold">Автомобиль и FastTrack</h2>
              </div>

              {user && vehicles.length > 0 && (
                <div>
                  <Label className="mb-2 block font-semibold">Автомобиль</Label>
                  <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите авто" />
                    </SelectTrigger>
                    <SelectContent>
                      {vehicles.map((vehicle) => (
                        <SelectItem key={vehicle.id} value={vehicle.id}>
                          {vehicle.brand} {vehicle.model} • {vehicle.plate_number}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {user && vehicles.length === 0 && (
                <div className="rounded-2xl border border-border bg-background/70 p-4 text-sm text-muted-foreground">
                  Сначала добавьте автомобиль в разделе{' '}
                  <Link to="/vehicles" className="font-semibold text-accent underline">
                    Мои автомобили
                  </Link>
                  , затем вернитесь к бронированию.
                </div>
              )}

              {selectedServiceData && (
                <div className="mt-6 rounded-2xl border border-accent/20 bg-accent/5 p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">FastTrack</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Приоритетная очередь. Доплата считается как +100% от стоимости выбранной услуги.
                      </p>
                    </div>
                    <Switch checked={fastTrackEnabled} onCheckedChange={setFastTrackEnabled} />
                  </div>
                  <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center justify-between">
                      <span>Базовая цена</span>
                      <span className="font-medium text-foreground">{formatPriceValue(basePrice)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>FastTrack surcharge</span>
                      <span className="font-medium text-foreground">{formatPriceValue(fastTrackSurcharge)}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-border/60 pt-2 text-base">
                      <span className="font-semibold text-foreground">Итого</span>
                      <span className="font-semibold text-foreground">{formatPriceValue(totalPrice)}</span>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <section className="rounded-[28px] border border-border/60 bg-card p-6">
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Шаг 4</p>
                <h2 className="mt-2 font-display text-xl font-semibold">Дата и свободные слоты</h2>
              </div>

              <div>
                <Label className="mb-2 block font-semibold">Дата</Label>
                <Input
                  type="date"
                  min={today}
                  value={selectedDate}
                  onChange={(event) => {
                    setSelectedDate(event.target.value);
                    setSelectedSlot(null);
                  }}
                />
              </div>

              {selectedDate && selectedLocation && selectedService && (
                <div className="mt-6">
                  <Label className="mb-2 block font-semibold">Доступное время</Label>
                  {slotsLoading ? (
                    <LoadingSpinner className="py-4" />
                  ) : !supabase ? (
                    <p className="text-sm text-muted-foreground">Подключите Supabase, чтобы загрузить реальные слоты.</p>
                  ) : slots.length === 0 ? (
                    <p className="text-sm text-muted-foreground">На выбранную дату свободных слотов нет.</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                      {slots.map((slot, index) => {
                        const time = new Date(slot.slot_start).toLocaleTimeString('ru-RU', {
                          hour: '2-digit',
                          minute: '2-digit',
                        });
                        const active = selectedSlot?.slot_start === slot.slot_start;

                        return (
                          <button
                            key={`${slot.slot_start}-${index}`}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`rounded-xl border px-3 py-3 text-sm font-medium transition-colors ${
                              active
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border hover:border-accent hover:text-accent'
                            }`}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </section>

            <section className="rounded-[28px] border border-border/60 bg-card p-6">
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Шаг 5</p>
                <h2 className="mt-2 font-display text-xl font-semibold">Комментарий к записи</h2>
              </div>

              <Textarea
                rows={4}
                value={customerNote}
                onChange={(event) => setCustomerNote(event.target.value)}
                placeholder="Например: нужна только наружная мойка или важен багажник."
              />

              {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

              <Button
                className="mt-6 w-full bg-accent font-display font-semibold text-accent-foreground hover:bg-accent/90"
                size="lg"
                disabled={!canBook || loading}
                onClick={handleBook}
              >
                {loading ? 'Бронирование...' : 'Подтвердить запись'}
              </Button>
            </section>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[28px] border border-border/60 bg-card p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Итог</p>
              <h2 className="mt-2 font-display text-xl font-semibold">Сводка записи</h2>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted-foreground">Класс авто</span>
                  <span className="text-right font-medium">{selectedVehicleClassData?.label ?? 'Не выбран'}</span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted-foreground">Услуга</span>
                  <span className="text-right font-medium">{selectedServiceData?.name ?? 'Не выбрана'}</span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted-foreground">Длительность</span>
                  <span className="text-right font-medium">
                    {selectedServiceData ? formatMinutes(selectedServiceData.duration_minutes) : '—'}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted-foreground">Базовая цена</span>
                  <span className="text-right font-medium">{selectedServiceData ? formatPriceValue(basePrice) : '—'}</span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted-foreground">FastTrack</span>
                  <span className="text-right font-medium">{selectedServiceData ? formatPriceValue(fastTrackSurcharge) : '—'}</span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted-foreground">Дата</span>
                  <span className="text-right font-medium">
                    {selectedDate ? new Date(selectedDate).toLocaleDateString('ru-RU') : 'Не выбрана'}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted-foreground">Слот</span>
                  <span className="text-right font-medium">
                    {selectedSlot
                      ? new Date(selectedSlot.slot_start).toLocaleTimeString('ru-RU', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Не выбран'}
                  </span>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-accent/20 bg-accent/5 p-4">
                <div className="flex items-center justify-between text-base font-semibold">
                  <span>Итого</span>
                  <span>{selectedServiceData ? formatPriceValue(totalPrice) : '—'}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  FastTrack передаётся в существующий booking RPC как surcharge, равный базовой цене услуги.
                </p>
              </div>

              <Link to="/services" className="mt-4 inline-flex text-sm font-medium text-accent underline-offset-4 hover:underline">
                Посмотреть полный прайс
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </PublicLayout>
  );
}
