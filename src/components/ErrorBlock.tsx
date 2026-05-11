import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorBlockProps {
  message?: string;
  onRetry?: () => void;
}

export default function ErrorBlock({ message = 'Произошла ошибка', onRetry }: ErrorBlockProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <AlertTriangle className="h-10 w-10 text-destructive mb-4" />
      <p className="text-sm text-muted-foreground mb-4">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Повторить
        </Button>
      )}
    </div>
  );
}
