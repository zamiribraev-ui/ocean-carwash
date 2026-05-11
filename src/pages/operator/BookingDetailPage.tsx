import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Car, Lightbulb, MessageSquare, Send, User } from 'lucide-react';
import StaffLayout from '@/components/layouts/StaffLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorBlock from '@/components/ErrorBlock';
import { supabase } from '@/lib/supabase';
import type { Booking, BookingStatus, NotificationLog, Profile, ServiceRecommendation } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const statusLabels: Record<string, string> = {
  booked: 'Заявка принята',
  confirmed: 'Подтверждена',
  invite_ready: 'Готов к приглашению',
  invited: 'Приглашение отправлено',
  arrived: 'Прибыл',
  in_service: 'На мойке',
  completed: 'Завершена',
  no_show: 'Не явился',
  cancelled: 'Отменена',
};

const statusTransitions: Record<
  string,
  { label: string; status: BookingStatus; variant?: 'default' | 'destructive' | 'outline' }[]
> = {
  booked: [{ label: 'Подтвердить', status: 'confirmed' }],
  confirmed: [{ label: 'Прибыл', status: 'arrived' }],
  invite_ready: [{ label: 'Прибыл', status: 'arrived' }],
  invited: [{ label: 'Прибыл', status: 'arrived' }],
  arrived: [{ label: 'На мойке', status: 'in_service' }],
  in_service: [{ label: 'Завершить', status: 'completed' }],
};

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [customer, setCustomer] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<NotificationLog[]>([]);
  const [recommendations, setRecommendations] = useState<ServiceRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [sendingInvite, setSendingInvite] = useState(false);

  const loadBooking = async () => {
    if (!supabase || !id) return;

    setLoading(true);
    setError(null);

    const { data, error: bookingError } = await supabase
      .from('bookings')
      .select('*, service:services(*), vehicle:vehicles(*)')
      .eq('id', id)
      .single();

    if (bookingError) {
      setError(bookingError.message);
      setLoading(false);
      return;
    }

    const bookingData = data as Booking;
    setBooking(bookingData);

    if (bookingData.customer_id) {
      const [{ data: profileData }, { data: recommendationData }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', bookingData.customer_id).single(),
        supabase
          .from('service_recommendations')
          .select('*, vehicle:vehicles(*)')
          .eq('customer_id', bookingData.customer_id)
          .eq('status', 'open')
          .order('score', { ascending: false }),
      ]);

      setCustomer((profileData as Profile) || null);
      setRecommendations((recommendationData as ServiceRecommendation[]) || []);
    }

    const { data: logData } = await supabase
      .from('notification_logs')
      .select('*')
      .eq('booking_id', id)
      .order('requested_at', { ascending: false });
    setMessages((logData as NotificationLog[]) || []);

    setLoading(false);
  };

  useEffect(() => {
    loadBooking();
  }, [id]);

  const handleStatusChange = async (newStatus: BookingStatus) => {
    if (!supabase || !id) return;

    setUpdatingStatus(true);
    await supabase.rpc('update_booking_status', {
      p_booking_id: id,
      p_new_status: newStatus,
      p_note: null,
    });
    await loadBooking();
    setUpdatingStatus(false);
  };

  const handleSendInvite = async () => {
    if (!supabase || !id) return;

    setSendingInvite(true);
    await supabase.functions.invoke('send-queue-invite', {
      body: { bookingId: id },
    });
    await loadBooking();
    setSendingInvite(false);
  };

  if (loading) return <StaffLayout><LoadingSpinner /></StaffLayout>;
  if (error || !booking) return <StaffLayout><ErrorBlock message={error || 'Запись не найдена'} /></StaffLayout>;

  const transitions = statusTransitions[booking.status] || [];
  const dt = new Date(booking.slot_start);

  return (
    <StaffLayout>
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold">Запись</h1>
            {booking.fasttrack_enabled && (
              <p className="text-sm text-accent">FastTrack • +{booking.fasttrack_surcharge} ₸</p>
            )}
          </div>
          <Badge variant="outline">{statusLabels[booking.status]}</Badge>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
            <div>
              <p className="text-muted-foreground">Дата и время</p>
              <p className="font-semibold">
                {dt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })},{' '}
                {dt.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Услуга</p>
              <p className="font-semibold">{booking.service?.name || '—'}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold">
            <User className="h-4 w-4" /> Клиент
          </h2>
          <p className="text-sm font-semibold">{customer?.full_name || 'Без имени'}</p>
          <p className="text-xs text-muted-foreground">{customer?.phone || '—'}</p>
        </div>

        {booking.vehicle && (
          <div className="rounded-lg border border-border bg-card p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold">
              <Car className="h-4 w-4" /> Автомобиль
            </h2>
            <p className="text-sm font-semibold">
              {booking.vehicle.brand} {booking.vehicle.model}
            </p>
            <p className="text-xs text-muted-foreground">{booking.vehicle.plate_number}</p>
          </div>
        )}

        {booking.customer_note && (
          <div className="rounded-lg border border-border bg-card p-5">
            <h2 className="mb-2 font-display text-sm font-semibold">Комментарий клиента</h2>
            <p className="text-sm text-muted-foreground">{booking.customer_note}</p>
          </div>
        )}

        {recommendations.length > 0 && (
          <div className="rounded-lg border border-accent/30 bg-card p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-accent">
              <Lightbulb className="h-4 w-4" /> Рекомендации
            </h2>
            <div className="space-y-2">
              {recommendations.map((recommendation) => (
                <div key={recommendation.id}>
                  <p className="text-xs uppercase tracking-wide text-accent">{recommendation.title}</p>
                  <p className="text-sm">{recommendation.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold">
            <MessageSquare className="h-4 w-4" /> История уведомлений
          </h2>
          {messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">Уведомлений пока нет</p>
          ) : (
            <div className="space-y-2">
              {messages.map((message) => (
                <div key={message.id} className="rounded-md bg-muted p-3 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold">{message.channel}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(message.requested_at).toLocaleString('ru-RU')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">Статус: {message.status}</p>
                  {message.provider_message_id && (
                    <p className="text-xs text-muted-foreground">Provider ID: {message.provider_message_id}</p>
                  )}
                  {message.error_text && <p className="mt-1 text-xs text-destructive">{message.error_text}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {transitions.map((transition) => (
            <Button
              key={transition.status}
              onClick={() => handleStatusChange(transition.status)}
              disabled={updatingStatus}
            >
              {transition.label}
            </Button>
          ))}

          {['confirmed', 'invite_ready'].includes(booking.status) && (
            <Button
              variant="outline"
              onClick={handleSendInvite}
              disabled={sendingInvite}
              className="border-accent text-accent hover:bg-accent/10"
            >
              <Send className="mr-1 h-4 w-4" />
              {sendingInvite ? 'Отправка...' : 'WhatsApp-приглашение'}
            </Button>
          )}

          {!['completed', 'cancelled', 'no_show'].includes(booking.status) && (
            <>
              <Button variant="destructive" onClick={() => handleStatusChange('no_show')} disabled={updatingStatus}>
                Не явился
              </Button>
              <Button
                variant="outline"
                onClick={() => handleStatusChange('cancelled')}
                disabled={updatingStatus}
                className="border-destructive text-destructive"
              >
                Отменить
              </Button>
            </>
          )}
        </div>
      </div>
    </StaffLayout>
  );
}
