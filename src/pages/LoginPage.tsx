import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone } from 'lucide-react';
import PublicLayout from '@/components/layouts/PublicLayout';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LoginPage() {
  const { user, signInWithOtp, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    navigate('/profile', { replace: true });
    return null;
  }

  const handleSendOtp = async () => {
    if (!phone.trim()) return;

    setLoading(true);
    setError(null);

    const { error: authError } = await signInWithOtp(phone.trim());
    if (authError) {
      setError(authError.message);
    } else {
      setStep('otp');
    }

    setLoading(false);
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) return;

    setLoading(true);
    setError(null);

    const { error: authError } = await verifyOtp(phone.trim(), otp.trim());
    if (authError) {
      setError(authError.message);
    } else {
      navigate('/profile', { replace: true });
    }

    setLoading(false);
  };

  return (
    <PublicLayout>
      <div className="container flex justify-center py-20">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Phone className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-bold">Вход по телефону</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {step === 'phone' ? 'Введите номер телефона для получения кода' : 'Введите код из SMS'}
            </p>
          </div>

          <div className="space-y-4">
            {step === 'phone' ? (
              <>
                <div>
                  <Label htmlFor="phone" className="font-semibold">
                    Номер телефона
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+7 (999) 123-45-67"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className="mt-1"
                  />
                </div>
                <Button className="w-full" onClick={handleSendOtp} disabled={loading}>
                  {loading ? 'Отправка...' : 'Получить код'}
                </Button>
              </>
            ) : (
              <>
                <div>
                  <Label htmlFor="otp" className="font-semibold">
                    Код подтверждения
                  </Label>
                  <Input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    placeholder="123456"
                    value={otp}
                    onChange={(event) => setOtp(event.target.value)}
                    maxLength={6}
                    className="mt-1 text-center text-lg tracking-widest"
                  />
                </div>
                <Button className="w-full" onClick={handleVerifyOtp} disabled={loading}>
                  {loading ? 'Проверка...' : 'Войти'}
                </Button>
                <button
                  className="w-full text-sm text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    setStep('phone');
                    setOtp('');
                    setError(null);
                  }}
                >
                  Изменить номер
                </button>
              </>
            )}
            {error && <p className="text-center text-sm text-destructive">{error}</p>}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
