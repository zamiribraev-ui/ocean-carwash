import { useEffect, useState } from 'react';
import { FileText, Pencil, Plus } from 'lucide-react';
import StaffLayout from '@/components/layouts/StaffLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import { supabase } from '@/lib/supabase';
import type { NotificationTemplate } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

function TemplateForm({
  template,
  onSave,
  onClose,
}: {
  template?: NotificationTemplate;
  onSave: () => void;
  onClose: () => void;
}) {
  const [templateKey, setTemplateKey] = useState(template?.template_key || '');
  const [name, setName] = useState(template?.name || '');
  const [channel, setChannel] = useState(template?.channel || 'whatsapp');
  const [body, setBody] = useState(template?.body || '');
  const [isActive, setIsActive] = useState(template?.is_active ?? true);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!supabase) return;

    setSaving(true);
    const payload = {
      template_key: templateKey.trim(),
      name: name.trim(),
      channel,
      body: body.trim(),
      is_active: isActive,
    };

    if (template) {
      await supabase.from('notification_templates').update(payload).eq('id', template.id);
    } else {
      await supabase.from('notification_templates').insert(payload);
    }

    onSave();
    onClose();
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <Label className="font-semibold">Ключ шаблона</Label>
        <Input
          value={templateKey}
          onChange={(event) => setTemplateKey(event.target.value)}
          placeholder="queue_invite_whatsapp"
          className="mt-1"
        />
      </div>
      <div>
        <Label className="font-semibold">Название</Label>
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Queue Invite" className="mt-1" />
      </div>
      <div>
        <Label className="font-semibold">Канал</Label>
        <Input value={channel} onChange={(event) => setChannel(event.target.value)} className="mt-1" />
      </div>
      <div>
        <Label className="font-semibold">Текст шаблона</Label>
        <Textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={5}
          className="mt-1"
          placeholder="Здравствуйте, {{customer_name}}! В Ocean Carwash скоро подходит ваша очередь..."
        />
      </div>
      <div className="flex items-center gap-2">
        <Switch checked={isActive} onCheckedChange={setIsActive} />
        <Label>Активен</Label>
      </div>
      <Button onClick={handleSave} disabled={saving || !templateKey || !name || !body} className="w-full">
        {saving ? 'Сохранение...' : template ? 'Обновить' : 'Создать'}
      </Button>
    </div>
  );
}

export default function AdminTemplatesPage() {
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTemplate, setEditTemplate] = useState<NotificationTemplate | undefined>();

  const fetchTemplates = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from('notification_templates')
      .select('*')
      .order('created_at', { ascending: true });
    setTemplates((data as NotificationTemplate[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  return (
    <StaffLayout>
      <div className="max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Шаблоны уведомлений</h1>
          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) setEditTemplate(undefined);
            }}
          >
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-1 h-4 w-4" /> Добавить
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-display">{editTemplate ? 'Редактировать' : 'Новый шаблон'}</DialogTitle>
              </DialogHeader>
              <TemplateForm template={editTemplate} onSave={fetchTemplates} onClose={() => setDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : templates.length === 0 ? (
          <EmptyState icon={<FileText className="h-10 w-10" />} title="Нет шаблонов" />
        ) : (
          <div className="space-y-3">
            {templates.map((template) => (
              <div key={template.id} className="flex items-start justify-between rounded-lg border border-border bg-card p-4">
                <div>
                  <p className="font-semibold text-sm">
                    {template.template_key}{' '}
                    {!template.is_active && <span className="text-xs text-muted-foreground">(неактивен)</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">{template.name} • {template.channel}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{template.body}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditTemplate(template);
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
