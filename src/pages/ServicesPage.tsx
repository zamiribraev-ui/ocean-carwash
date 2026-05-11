import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import PublicLayout from '@/components/layouts/PublicLayout';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ADDITIONAL_SERVICES,
  BOOKABLE_SERVICES,
  VEHICLE_CLASSES,
  formatMinutes,
  formatPriceValue,
  type BookableServiceId,
  type VehicleClassId,
} from '@/lib/pricing';

function buildBookLink(serviceId: BookableServiceId, vehicleClassId: VehicleClassId) {
  return `/book?serviceKind=${serviceId}&vehicleClass=${vehicleClassId}`;
}

export default function ServicesPage() {
  const defaultVehicleClass = VEHICLE_CLASSES[0].id;

  return (
    <PublicLayout>
      <div className="container py-12 md:py-20">
        <section className="relative overflow-hidden rounded-[32px] border border-border/60 bg-card px-6 py-8 shadow-sm md:px-10 md:py-12">
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-r from-primary/12 via-transparent to-accent/12" />
          <div className="relative max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-sm font-medium text-foreground">
              <Sparkles className="h-4 w-4 text-accent" />
              Прайс Ocean Carwash
            </div>
            <h1 className="mb-3 font-display text-3xl font-bold md:text-5xl">Прайс по классам автомобиля</h1>
            <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
              Базовые мойки можно сразу забронировать онлайн. Все дополнительные позиции показываем в том же формате,
              чтобы клиент видел честную стоимость до визита.
            </p>
            <div className="mt-6 inline-flex rounded-2xl border border-accent/20 bg-accent/5 px-4 py-3 text-sm text-foreground">
              FastTrack: +100% к стоимости выбранной услуги
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold">Базовые услуги для онлайн-записи</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Четыре основные услуги доступны для бронирования прямо на сайте. Цена и длительность зависят от класса
                автомобиля.
              </p>
            </div>
          </div>

          <div className="hidden overflow-hidden rounded-[28px] border border-border/60 bg-card md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr className="border-b border-border/60 bg-muted/30">
                    <th className="w-[260px] px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      Услуга
                    </th>
                    {VEHICLE_CLASSES.map((vehicleClass) => (
                      <th
                        key={vehicleClass.id}
                        className="min-w-[180px] px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"
                      >
                        {vehicleClass.shortLabel}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {BOOKABLE_SERVICES.map((service) => (
                    <tr key={service.id} className="border-b border-border/60 last:border-b-0">
                      <td className="px-6 py-5 align-top">
                        <div className="font-display text-lg font-semibold">{service.name}</div>
                        <p className="mt-2 text-sm text-muted-foreground">{service.description}</p>
                        <p className="mt-3 text-xs font-medium uppercase tracking-[0.18em] text-accent">
                          {formatMinutes(service.durationMinutes)}
                        </p>
                      </td>
                      {VEHICLE_CLASSES.map((vehicleClass) => (
                        <td key={vehicleClass.id} className="px-4 py-5 align-top">
                          <div className="rounded-2xl border border-border/60 bg-background/70 p-4">
                            <p className="text-lg font-semibold text-foreground">
                              {formatPriceValue(service.prices[vehicleClass.id])}
                            </p>
                            <Link to={buildBookLink(service.id, vehicleClass.id)} className="mt-4 inline-flex">
                              <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
                                Выбрать
                                <ArrowRight className="h-3 w-3" />
                              </Button>
                            </Link>
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="md:hidden">
            <Tabs defaultValue={defaultVehicleClass} className="space-y-4">
              <TabsList className="h-auto w-full justify-start gap-2 overflow-x-auto rounded-2xl bg-transparent p-0">
                {VEHICLE_CLASSES.map((vehicleClass) => (
                  <TabsTrigger
                    key={vehicleClass.id}
                    value={vehicleClass.id}
                    className="rounded-full border border-border bg-card px-4 py-2 data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                  >
                    {vehicleClass.shortLabel}
                  </TabsTrigger>
                ))}
              </TabsList>

              {VEHICLE_CLASSES.map((vehicleClass) => (
                <TabsContent key={vehicleClass.id} value={vehicleClass.id} className="mt-0 space-y-4">
                  {BOOKABLE_SERVICES.map((service) => (
                    <article key={service.id} className="rounded-[24px] border border-border/60 bg-card p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-display text-lg font-semibold">{service.name}</h3>
                          <p className="mt-2 text-sm text-muted-foreground">{service.description}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold">{formatPriceValue(service.prices[vehicleClass.id])}</p>
                          <p className="text-xs uppercase tracking-[0.18em] text-accent">
                            {formatMinutes(service.durationMinutes)}
                          </p>
                        </div>
                      </div>
                      <Link to={buildBookLink(service.id, vehicleClass.id)} className="mt-4 inline-flex">
                        <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
                          Записаться
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </article>
                  ))}
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </section>

        <section className="mt-12">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-semibold">Дополнительные услуги</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Эти позиции показываем как витрину прайса. Их можно уточнить на месте или добавить через оператора.
            </p>
          </div>

          <div className="hidden overflow-hidden rounded-[28px] border border-border/60 bg-card md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr className="border-b border-border/60 bg-muted/30">
                    <th className="w-[320px] px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      Дополнительная услуга
                    </th>
                    {VEHICLE_CLASSES.map((vehicleClass) => (
                      <th
                        key={vehicleClass.id}
                        className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"
                      >
                        {vehicleClass.shortLabel}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ADDITIONAL_SERVICES.map((service) => (
                    <tr key={service.id} className="border-b border-border/60 last:border-b-0">
                      <td className="px-6 py-4 text-sm font-medium">{service.name}</td>
                      {VEHICLE_CLASSES.map((vehicleClass) => (
                        <td key={vehicleClass.id} className="px-4 py-4 text-sm text-muted-foreground">
                          {formatPriceValue(service.prices[vehicleClass.id])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 md:hidden">
            {ADDITIONAL_SERVICES.map((service) => (
              <article key={service.id} className="rounded-[24px] border border-border/60 bg-card p-5">
                <h3 className="font-display text-base font-semibold">{service.name}</h3>
                <div className="mt-4 space-y-2">
                  {VEHICLE_CLASSES.map((vehicleClass) => (
                    <div key={vehicleClass.id} className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-muted-foreground">{vehicleClass.shortLabel}</span>
                      <span className="font-medium text-foreground">{formatPriceValue(service.prices[vehicleClass.id])}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
