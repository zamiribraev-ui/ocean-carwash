import { useEffect, useState } from 'react';
import { Pencil, Plus, Wrench } from 'lucide-react';
import StaffLayout from '@/components/layouts/StaffLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import { supabase } from '@/lib/supabase';
import type { Service } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9а-яё\s-]/gi, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function ServiceForm({
  service,
  onSave,
  onClose,
}: {
  service?: Service;
  onSave: () => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(service?.name || '');
  const [description, setDescription] = useState(service?.description || '');
  const [duration, setDuration] = useState(service?.duration_minutes?.toString() || '');
  const [price, setPrice] = useState(service?.price?.toString() || '');
  const [isActive, setIsActive] = useState(service?.is_active ?? true);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!supabase) return;

    setSaving(true);

    const payload = {
      name: name.trim(),
      slug: slugify(name),
      description: description.trim() || null,
      service_type: 'wash',
      duration_minutes: parseInt(duration, 10),
      price: parseFloat(price),
      is_active: isActive,
    };

    if (service) {
      await supabase.from('services').update(payload).eq('id', service.id);
    } else {
      const { data: location } = await supabase.from('locations').select('id').limit(1).single();
      await supabase.from('services').insert({ ...payload, location_id: location?.id || null });
    }

    onSave();
    onClose();
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <Label className="font-semibold">Название</Label>
        <Input value={name} onChange={(event) => setName(event.target.value)} className="mt-1" />
      </div>
      <div>
        <Label className="font-semibold">Описание</Label>
        <Input value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="font-semibold">Длительность (мин)</Label>
          <Input
            type="number"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label className="font-semibold">Цена (₸)</Label>
          <Input type="number" value={price} onChange={(event) => setPrice(event.target.value)} className="mt-1" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Switch checked={isActive} onCheckedChange={setIsActive} />
        <Label>Активна</Label>
      </div>
      <Button onClick={handleSave} disabled={saving || !name || !duration || !price} className="w-full">
        {saving ? 'Сохранение...' : service ? 'Обновить' : 'Создать'}
      </Button>
    </div>
  );
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editService, setEditService] = useState<Service | undefined>();

  const fetchServices = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from('services')
      .select('*')
      .eq('service_type', 'wash')
      .order('price', { ascending: true })
      .order('name', { ascending: true });

    setServices((data as Service[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchServices();
  }, []);

  return (
    <StaffLayout>
      <div className="max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Управление услугами</h1>
          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) setEditService(undefined);
            }}
          >
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-1 h-4 w-4" /> Добавить
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-display">{editService ? 'Редактировать' : 'Новая услуга'}</DialogTitle>
              </DialogHeader>
              <ServiceForm service={editService} onSave={fetchServices} onClose={() => setDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : services.length === 0 ? (
          <EmptyState icon={<Wrench className="h-10 w-10" />} title="Нет услуг" />
        ) : (
          <div className="space-y-3">
            {services.map((service) => (
              <div key={service.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
                <div>
                  <p className="font-semibold">
                    {service.name}{' '}
                    {!service.is_active && <span className="text-xs text-muted-foreground">(неактивна)</span>}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {service.price ?? 0} ₸ • {service.duration_minutes} мин
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditService(service);
                    setDialogOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </StaffLayout>
  );
}
