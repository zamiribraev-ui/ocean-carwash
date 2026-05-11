import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import StaffLayout from '@/components/layouts/StaffLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import { supabase } from '@/lib/supabase';
import type { Location } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AdminSettingsPage() {
  const [location, setLocation] = useState<Location | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [timezone, setTimezone] = useState('');
  const [queueInviteWindow, setQueueInviteWindow] = useState('15');
  const [fastTrackSurcharge, setFastTrackSurcharge] = useState('3000');

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    (async () => {
      const { data } = await supabase.from('locations').select('*').limit(1).single();
      if (data) {
        const nextLocation = data as Location;
        setLocation(nextLocation);
        setName(nextLocation.name);
        setAddress(nextLocation.address || '');
        setTimezone(nextLocation.timezone);
        setQueueInviteWindow(String(nextLocation.queue_invite_window_minutes));
        setFastTrackSurcharge(String(nextLocation.fasttrack_surcharge));
      }
      setLoading(false);
    })();
  }, []);

  const handleSave = async () => {
    if (!supabase || !location) return;

    setSaving(true);
    await supabase
      .from('locations')
      .update({
        name: name.trim(),
        address: address.trim() || null,
        timezone: timezone.trim() || 'Asia/Almaty',
        queue_invite_window_minutes: parseInt(queueInviteWindow, 10),
        fasttrack_surcharge: parseFloat(fastTrackSurcharge),
      })
      .eq('id', location.id);
    setSaving(false);
  };

  return (
    <StaffLayout>
      <div className="max-w-lg">
        <h1 className="mb-6 font-display text-2xl font-bold">Настройки локации</h1>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="space-y-4 rounded-lg border border-border bg-card p-6">
            <div>
              <Label className="font-semibold">Название</Label>
              <Input value={name} onChange={(event) => setName(event.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="font-semibold">Адрес</Label>
              <Input value={address} onChange={(event) => setAddress(event.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="font-semibold">Часовой пояс</Label>
              <Input value={timezone} onChange={(event) => setTimezone(event.target.value)} className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="font-semibold">Окно приглашения (мин)</Label>
                <Input
                  type="number"
                  min={5}
                  max={120}
                  value={queueInviteWindow}
                  onChange={(event) => setQueueInviteWindow(event.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="font-semibold">FastTrack доплата</Label>
                <Input
                  type="number"
                  min={0}
                  value={fastTrackSurcharge}
                  onChange={(event) => setFastTrackSurcharge(event.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
            <Button onClick={handleSave} disabled={saving}>
              <Save className="mr-2 h-4 w-4" /> {saving ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </div>
        )}
      </div>
    </StaffLayout>
  );
}
