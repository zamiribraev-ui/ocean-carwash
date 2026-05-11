import { useEffect, useState } from 'react';
import { Bell, Eye, ListChecks } from 'lucide-react';
import { Link } from 'react-router-dom';
import StaffLayout from '@/components/layouts/StaffLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import ErrorBlock from '@/components/ErrorBlock';
import { supabase } from '@/lib/supabase';
import type { OperatorQueueEntry } from '@/lib/types';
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

export default function OperatorQueuePage() {
  const [queue, setQueue] = useState<OperatorQueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadQueue = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    await supabase.rpc('mark_invite_ready_bookings', {});

    const { data, error: rpcError } = await supabase.rpc('get_operator_queue', {});

    if (rpcError) {
      setError(rpcError.message);
    } else {
      setQueue((data as OperatorQueueEntry[]) || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const inviteReady = queue.filter(
    (entry) => entry.invite_ready && ['booked', 'confirmed', 'invite_ready'].includes(entry.status)
  );
  const restQueue = queue.filter((entry) => !inviteReady.includes(entry));

  return (
    <StaffLayout>
      <div className="max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Очередь на сегодня</h1>
          <Button variant="outline" size="sm" onClick={loadQueue}>
            Обновить
          </Button>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <ErrorBlock message={error} onRetry={loadQueue} />
        ) : queue.length === 0 ? (
          <EmptyState icon={<ListChecks className="h-10 w-10" />} title="Нет записей на сегодня" />
        ) : (
          <>
            {inviteReady.length > 0 && (
              <div className="mb-8">
                <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-accent">
                  <Bell className="h-4 w-4" /> Готовы к приглашению
                </h2>
                <div className="space-y-3">
                  {inviteReady.map((entry) => (
                    <QueueCard key={entry.booking_id} entry={entry} highlight />
                  ))}
                </div>
              </div>
            )}

            {restQueue.length > 0 && (
              <div>
                <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Все записи
                </h2>
                <div className="space-y-3">
                  {restQueue.map((entry) => (
                    <QueueCard key={entry.booking_id} entry={entry} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </StaffLayout>
  );
}

function QueueCard({ entry, highlight }: { entry: OperatorQueueEntry; highlight?: boolean }) {
  const time = new Date(entry.slot_start).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className={`flex items-center justify-between rounded-lg border p-4 ${
        highlight ? 'border-accent shadow-sm' : 'border-border'
      } bg-card`}
    >
      <div>
        <div className="flex items-center gap-2">
          <p className="font-semibold text-sm">
            {time} - {entry.service_name}
          </p>
          {entry.fasttrack_enabled && <Badge className="bg-accent text-accent-foreground">FastTrack</Badge>}
        </div>
        <p className="text-xs text-muted-foreground">
          {entry.customer_name || 'Клиент'} • {entry.vehicle_label}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge variant="outline" className="text-xs">
            {statusLabels[entry.status] || entry.status}
          </Badge>
          {entry.fasttrack_enabled && (
            <Badge variant="secondary" className="text-xs">
              +{entry.fasttrack_surcharge} ₸
            </Badge>
          )}
        </div>
      </div>
      <Link to={`/operator/booking/${entry.booking_id}`}>
        <Button variant="ghost" size="sm">
          <Eye className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}
