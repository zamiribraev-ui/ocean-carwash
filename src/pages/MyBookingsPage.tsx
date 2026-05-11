import { useEffect, useState } from 'react';
import { CalendarDays, Clock } from 'lucide-react';
import PublicLayout from '@/components/layouts/PublicLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import type { Booking } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

const statusLabels: Record<string, string> = {
  booked: 'Заявка принята',
  confirmed: 'Подтверждена',
  invite_ready: 'Готовы пригласить',
  invited: 'Приглашение отправлено',
  arrived: 'Прибыл',
  in_service: 'На мойке',
  completed: 'Завершена',
  no_show: 'Не явился',
  cancelled: 'Отменена',
};

const statusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (status === 'completed') return 'default';
  if (['cancelled', 'no_show'].includes(status)) return 'destructive';
  if (['in_service', 'arrived', 'invited'].includes(status)) return 'secondary';
  return 'outline';
};

export default function MyBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }

    (async () => {
      const { data } = await supabase
        .from('bookings')
        .select('*, service:services(*), vehicle:vehicles(*)')
        .eq('customer_id', user.id)
        .order('slot_start', { ascending: false });

      setBookings((data as Booking[]) || []);
      setLoading(false);
    })();
  }, [user]);

  const now = new Date().toISOString();
  const upcoming = bookings.filter(
    (booking) => booking.slot_start >= now && !['completed', 'cancelled', 'no_show'].includes(booking.status)
  );
  const past = bookings.filter((booking) => !upcoming.includes(booking));

  return (
    <PublicLayout>
      <div className="container max-w-lg py-12">
        <h1 className="mb-6 font-display text-2xl font-bold">Мои записи</h1>

        {loading ? (
          <LoadingSpinner />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="h-10 w-10" />}
            title="Нет записей"
            description="Запишитесь на мойку, и ваши бронирования появятся здесь"
          />
        ) : (
          <>
            {upcoming.length > 0 && (
              <div className="mb-8">
                <h2 className="mb-3 font-display text-base font-semibold text-accent">Предстоящие</h2>
                <div className="space-y-3">
                  {upcoming.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>
              </div>
            )}
            {past.length > 0 && (
              <div>
                <h2 className="mb-3 font-display text-base font-semibold text-muted-foreground">Прошедшие</h2>
                <div className="space-y-3">
                  {past.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}

function BookingCard({ booking }: { booking: Booking }) {
  const dt = new Date(booking.slot_start);
  const date = dt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  const time = dt.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{booking.service?.name || 'Услуга'}</p>
          {booking.vehicle && (
            <p className="text-xs text-muted-foreground">
              {booking.vehicle.brand} {booking.vehicle.model}
            </p>
          )}
          {booking.fasttrack_enabled && (
            <p className="mt-1 text-xs text-accent">FastTrack • +{booking.fasttrack_surcharge} ₸</p>
          )}
        </div>
        <Badge variant={statusVariant(booking.status)}>{statusLabels[booking.status] || booking.status}</Badge>
      </div>
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="flex items-center gap-1">
          <CalendarDays className="h-3 w-3" /> {date}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" /> {time}
        </span>
      </div>
      {booking.customer_note && <p className="mt-3 text-sm text-muted-foreground">{booking.customer_note}</p>}
    </div>
  );
}
