import { useEffect, useState } from 'react';
import { Car, Pencil, Plus } from 'lucide-react';
import PublicLayout from '@/components/layouts/PublicLayout';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import type { Vehicle } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import EmptyState from '@/components/EmptyState';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import LoadingSpinner from '@/components/LoadingSpinner';

function VehicleForm({
  vehicle,
  onSave,
  onClose,
}: {
  vehicle?: Vehicle;
  onSave: () => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    plate_number: vehicle?.plate_number || '',
    brand: vehicle?.brand || '',
    model: vehicle?.model || '',
    year: vehicle?.year?.toString() || '',
    mileage: vehicle?.mileage?.toString() || '',
    last_oil_change_at: vehicle?.last_oil_change_at || '',
    last_service_at: vehicle?.last_service_at || '',
    last_detailing_at: vehicle?.last_detailing_at || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!supabase) return;

    setSaving(true);
    setError(null);

    const { error: rpcError } = await supabase.rpc('upsert_vehicle', {
      p_vehicle_id: vehicle?.id || null,
      p_plate_number: form.plate_number.trim(),
      p_brand: form.brand.trim(),
      p_model: form.model.trim(),
      p_year: form.year ? parseInt(form.year, 10) : null,
      p_mileage: form.mileage ? parseInt(form.mileage, 10) : null,
      p_last_oil_change_at: form.last_oil_change_at || null,
      p_last_service_at: form.last_service_at || null,
      p_last_detailing_at: form.last_detailing_at || null,
    });

    if (rpcError) {
      setError(rpcError.message);
    } else {
      onSave();
      onClose();
    }

    setSaving(false);
  };

  const setValue = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="font-semibold">Гос. номер *</Label>
          <Input
            value={form.plate_number}
            onChange={(event) => setValue('plate_number', event.target.value)}
            placeholder="A123BC777"
            className="mt-1"
          />
        </div>
        <div>
          <Label className="font-semibold">Марка *</Label>
          <Input
            value={form.brand}
            onChange={(event) => setValue('brand', event.target.value)}
            placeholder="Toyota"
            className="mt-1"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="font-semibold">Модель *</Label>
          <Input
            value={form.model}
            onChange={(event) => setValue('model', event.target.value)}
            placeholder="Camry"
            className="mt-1"
          />
        </div>
        <div>
          <Label className="font-semibold">Год</Label>
          <Input
            type="number"
            value={form.year}
            onChange={(event) => setValue('year', event.target.value)}
            placeholder="2022"
            className="mt-1"
          />
        </div>
      </div>
      <div>
        <Label className="font-semibold">Пробег (км)</Label>
        <Input
          type="number"
          value={form.mileage}
          onChange={(event) => setValue('mileage', event.target.value)}
          placeholder="45000"
          className="mt-1"
        />
      </div>
      <div className="grid grid-cols-1 gap-4">
        <div>
          <Label className="font-semibold">Последняя замена масла</Label>
          <Input
            type="date"
            value={form.last_oil_change_at}
            onChange={(event) => setValue('last_oil_change_at', event.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label className="font-semibold">Последнее ТО</Label>
          <Input
            type="date"
            value={form.last_service_at}
            onChange={(event) => setValue('last_service_at', event.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label className="font-semibold">Последний детейлинг</Label>
          <Input
            type="date"
            value={form.last_detailing_at}
            onChange={(event) => setValue('last_detailing_at', event.target.value)}
            className="mt-1"
          />
        </div>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button
        onClick={handleSave}
        disabled={saving || !form.plate_number || !form.brand || !form.model}
        className="w-full"
      >
        {saving ? 'Сохранение...' : vehicle ? 'Обновить' : 'Добавить'}
      </Button>
    </div>
  );
}

export default function VehiclesPage() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [editVehicle, setEditVehicle] = useState<Vehicle | undefined>();
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchVehicles = async () => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data } = await supabase
      .from('vehicles')
      .select('*')
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false });
    setVehicles((data as Vehicle[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchVehicles();
  }, [user]);

  return (
    <PublicLayout>
      <div className="container max-w-lg py-12">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Мои автомобили</h1>
          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) setEditVehicle(undefined);
            }}
          >
            <DialogTrigger asChild>
              <Button size="sm" onClick={() => setDialogOpen(true)}>
                <Plus className="mr-1 h-4 w-4" /> Добавить
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-display">
                  {editVehicle ? 'Редактировать авто' : 'Новый автомобиль'}
                </DialogTitle>
              </DialogHeader>
              <VehicleForm vehicle={editVehicle} onSave={fetchVehicles} onClose={() => setDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : vehicles.length === 0 ? (
          <EmptyState
            icon={<Car className="h-10 w-10" />}
            title="Нет автомобилей"
            description="Добавьте первый автомобиль для онлайн-записи"
          />
        ) : (
          <div className="space-y-4">
            {vehicles.map((vehicle) => (
              <div key={vehicle.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
                <div>
                  <p className="font-semibold">
                    {vehicle.brand} {vehicle.model}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {vehicle.plate_number}
                    {vehicle.year ? ` • ${vehicle.year}` : ''}
                  </p>
                  <p className="text-xs text-muted-foreground">{vehicle.mileage.toLocaleString()} км</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditVehicle(vehicle);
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
    </PublicLayout>
  );
}
