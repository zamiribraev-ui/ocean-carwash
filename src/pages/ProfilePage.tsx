import { useEffect, useState } from 'react';
import { Lightbulb, Save } from 'lucide-react';
import PublicLayout from '@/components/layouts/PublicLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import type { ServiceRecommendation } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

export default function ProfilePage() {
  const { profile, user, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [recommendations, setRecommendations] = useState<ServiceRecommendation[]>([]);
  const [recsLoading, setRecsLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setWhatsappConsent(profile.whatsapp_service_consent);
      setMarketingConsent(profile.marketing_consent);
    }
  }, [profile]);

  useEffect(() => {
    if (user && supabase) {
      loadRecommendations();
    }
  }, [user]);

  const loadRecommendations = async () => {
    if (!supabase || !user) return;

    setRecsLoading(true);
    await supabase.rpc('generate_recommendations', { p_customer_id: user.id });

    const { data } = await supabase
      .from('service_recommendations')
      .select('*, vehicle:vehicles(*)')
      .eq('customer_id', user.id)
      .eq('status', 'open')
      .order('score', { ascending: false });

    setRecommendations((data as ServiceRecommendation[]) || []);
    setRecsLoading(false);
  };

  const handleSave = async () => {
    if (!supabase || !user) return;

    setSaving(true);

    await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim() || null,
        whatsapp_service_consent: whatsappConsent,
        marketing_consent: marketingConsent,
      })
      .eq('id', user.id);

    await refreshProfile();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    setSaving(false);
  };

  if (!profile && !supabase) {
    return (
      <PublicLayout>
        <div className="container max-w-lg py-12">
          <h1 className="mb-6 font-display text-2xl font-bold">Профиль</h1>
          <p className="text-muted-foreground">Подключите Supabase, чтобы работать с профилем.</p>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="container max-w-lg py-12">
        <h1 className="mb-6 font-display text-2xl font-bold">Профиль</h1>

        <div className="space-y-5 rounded-lg border border-border bg-card p-6">
          <div>
            <Label className="font-semibold">Телефон</Label>
            <p className="mt-1 text-sm text-muted-foreground">{profile?.phone || user?.phone || '—'}</p>
          </div>

          <div>
            <Label htmlFor="fullName" className="font-semibold">
              Имя
            </Label>
            <Input
              id="fullName"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Ваше имя"
              className="mt-1"
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="whatsapp" className="cursor-pointer font-semibold">
              WhatsApp-уведомления
            </Label>
            <Switch id="whatsapp" checked={whatsappConsent} onCheckedChange={setWhatsappConsent} />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="marketing" className="cursor-pointer font-semibold">
              Маркетинговые сообщения
            </Label>
            <Switch id="marketing" checked={marketingConsent} onCheckedChange={setMarketingConsent} />
          </div>

          <Button onClick={handleSave} disabled={saving} className="w-full">
            <Save className="mr-2 h-4 w-4" />
            {saved ? 'Сохранено ✓' : saving ? 'Сохранение...' : 'Сохранить'}
          </Button>
        </div>

        <div className="mt-8">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold">
            <Lightbulb className="h-5 w-5 text-accent" />
            Рекомендации
          </h2>
          {recsLoading ? (
            <LoadingSpinner className="py-4" />
          ) : recommendations.length === 0 ? (
            <p className="text-sm text-muted-foreground">Нет рекомендаций</p>
          ) : (
            <div className="space-y-3">
              {recommendations.map((recommendation) => (
                <div key={recommendation.id} className="rounded-lg border border-border bg-card p-4">
                  <p className="text-xs uppercase tracking-wide text-accent">{recommendation.title}</p>
                  <p className="text-sm font-medium">{recommendation.message}</p>
                  {recommendation.vehicle && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {recommendation.vehicle.brand} {recommendation.vehicle.model} - {recommendation.vehicle.plate_number}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
