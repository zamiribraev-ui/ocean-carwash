import { useEffect, useState } from 'react';
import { Plus, Save } from 'lucide-react';
import StaffLayout from '@/components/layouts/StaffLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import { supabase } from '@/lib/supabase';
import type { BusinessHours, WashBay } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

const dayNames = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];

export default function AdminSchedulePage() {
  const [hours, setHours] = useState<BusinessHours[]>([]);
  const [bays, setBays] = useState<WashBay[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locationId, setLocationId] = useState('');

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    (async () => {
      const { data: location } = await supabase.from('locations').select('id').limit(1).single();
      if (location) {
        setLocationId(location.id);

        const [{ data: hourData }, { data: bayData }] = await Promise.all([
          supabase
            .from('business_hours')
            .select('*')
            .eq('location_id', location.id)
            .order('weekday', { ascending: true }),
          supabase
            .from('wash_bays')
            .select('*')
            .eq('location_id', location.id)
            .order('sort_order', { ascending: true }),
        ]);

        setHours((hourData as BusinessHours[]) || []);
        setBays((bayData as WashBay[]) || []);
      }
      setLoading(false);
    })();
  }, []);

  const updateHour = (index: number, field: keyof BusinessHours, value: string | boolean | number) => {
    setHours((current) => current.map((hour, hourIndex) => (hourIndex === index ? { ...hour, [field]: value } : hour)));
  };

  const saveHours = async () => {
    if (!supabase) return;

    setSaving(true);
    for (const hour of hours) {
      await supabase
        .from('business_hours')
        .update({
          open_time: hour.open_time,
          close_time: hour.close_time,
          slot_interval_minutes: hour.slot_interval_minutes,
          is_closed: hour.is_closed,
        })
        .eq('id', hour.id);
    }
    setSaving(false);
  };

  const addBay = async () => {
    if (!supabase || !locationId) return;

    const name = `Bay ${bays.length + 1}`;
    await supabase.from('wash_bays').insert({
      location_id: locationId,
      name,
      sort_order: bays.length + 1,
      is_active: true,
    });

    const { data } = await supabase
      .from('wash_bays')
      .select('*')
      .eq('location_id', locationId)
      .order('sort_order', { ascending: true });
    setBays((data as WashBay[]) || []);
  };

  return (
    <StaffLayout>
      <div className="max-w-3xl space-y-8">
        <div>
          <h1 className="mb-6 font-display text-2xl font-bold">Расписание</h1>
          {loading ? (
            <LoadingSpinner />
          ) : (
            <>
              <h2 className="mb-3 font-display text-base font-semibold">Часы работы</h2>
              <div className="mb-4 space-y-3">
                {hours.map((hour, index) => (
                  <div key={hour.id} className="rounded-lg border border-border bg-card p-3">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span className="text-sm font-medium">{dayNames[hour.weekday] || `День ${hour.weekday}`}</span>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={!hour.is_closed}
                          onCheckedChange={(checked) => updateHour(index, 'is_closed', !checked)}
                        />
                        <span className="text-xs text-muted-foreground">
                          {hour.is_closed ? 'Закрыто' : 'Открыто'}
                        </span>
                      </div>
                    </div>

                    {!hour.is_closed && (
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <div>
                          <Label>Открытие</Label>
                          <Input
                            type="time"
                            value={hour.open_time}
                            onChange={(event) => updateHour(index, 'open_time', event.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Закрытие</Label>
                          <Input
                            type="time"
                            value={hour.close_time}
                            onChange={(event) => updateHour(index, 'close_time', event.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Интервал слотов (мин)</Label>
                          <Input
                            type="number"
                            min={5}
                            max={120}
                            value={hour.slot_interval_minutes}
                            onChange={(event) =>
                              updateHour(index, 'slot_interval_minutes', parseInt(event.target.value || '15', 10))
                            }
                            className="mt-1"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <Button onClick={saveHours} disabled={saving}>
                <Save className="mr-2 h-4 w-4" /> {saving ? 'Сохранение...' : 'Сохранить расписание'}
              </Button>
            </>
          )}
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Посты мойки</h2>
            <Button size="sm" variant="outline" onClick={addBay}>
              <Plus className="mr-1 h-4 w-4" /> Добавить
            </Button>
          </div>
          <div className="space-y-2">
            {bays.map((bay) => (
              <div key={bay.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
                <span className="text-sm font-medium">{bay.name}</span>
                <span className={`text-xs ${bay.is_active ? 'text-accent' : 'text-muted-foreground'}`}>
                  {bay.is_active ? 'Активен' : 'Неактивен'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </StaffLayout>
  );
}
