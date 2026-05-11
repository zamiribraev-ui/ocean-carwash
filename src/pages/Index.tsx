import { Link } from 'react-router-dom';
import PublicLayout from '@/components/layouts/PublicLayout';
import { Button } from '@/components/ui/button';
import { Droplets, Clock, Shield, Sparkles, ArrowRight, Waves } from 'lucide-react';

const benefits = [
  { icon: Clock, title: 'Быстро', desc: 'Мойка от 20 минут без ожидания' },
  { icon: Shield, title: 'Бережно', desc: 'Профессиональная химия и оборудование' },
  { icon: Sparkles, title: 'Качественно', desc: 'Гарантия результата на каждую мойку' },
  { icon: Droplets, title: 'Удобно', desc: 'Онлайн-запись и уведомления' },
];

const servicePreview = [
  { name: 'Кузов', price: 'от 2 700 ₸', duration: '30 мин' },
  { name: 'Кузов-салон', price: 'от 4 500 ₸', duration: '60 мин' },
  { name: 'Комплексная мойка', price: 'от 10 000 ₸', duration: '90 мин' },
];

const stats = [
  { value: '10 000+', label: 'Довольных клиентов' },
  { value: '20 мин', label: 'Средняя мойка' },
  { value: '4.9★', label: 'Рейтинг сервиса' },
];

export default function IndexPage() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden gradient-hero">
        {/* Floating shapes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-[10%] w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-10 right-[15%] w-96 h-96 bg-accent/15 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl animate-pulse-slow" />
        </div>

        <div className="container relative py-24 md:py-36 text-center text-white">
          <div className="max-w-3xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/15 bg-white/5 backdrop-blur-sm text-sm text-white/70 mb-8">
              <Waves className="h-4 w-4 text-primary" />
              Профессиональная автомойка
            </div>

            <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mb-6">
              Безупречная чистота{' '}
              <span className="text-gradient-ocean">вашего автомобиля</span>
            </h1>
            <p className="text-base md:text-lg text-white/60 mb-10 max-w-xl mx-auto font-body">
              Забронируйте удобное время онлайн — мы позаботимся о вашем авто с максимальным качеством.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/book">
                <Button variant="hero" size="xl">
                  Записаться
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/services">
                <Button variant="heroOutline" size="xl">
                  Смотреть прайс
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 mt-16 pt-10 border-t border-white/10 max-w-lg mx-auto">
              {stats.map((s, i) => (
                <div key={i} className="text-center">
                  <p className="font-display text-xl md:text-2xl font-bold text-gradient-ocean">{s.value}</p>
                  <p className="text-xs text-white/50 mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 md:py-24">
        <div className="container">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-center mb-12">
            Почему <span className="text-gradient-ocean">Ocean</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((b, i) => {
              const Icon = b.icon;
              return (
                <div
                  key={i}
                  className="bg-card rounded-xl border border-border/50 p-6 text-center hover:border-primary/30 hover:shadow-md transition-all"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-4">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-base font-semibold mb-2">{b.title}</h3>
                  <p className="text-sm text-muted-foreground">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services preview */}
      <section className="py-16 md:py-24 bg-muted/50">
        <div className="container">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-center mb-12">
            Прайс и базовые услуги
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {servicePreview.map((s, i) => (
              <div key={i} className="bg-card rounded-xl border border-border/50 p-6 flex flex-col items-center text-center hover:border-primary/30 hover:shadow-md transition-all">
                <h3 className="font-display text-base font-semibold mb-2">{s.name}</h3>
                <p className="text-2xl font-bold text-primary mb-1">{s.price}</p>
                <p className="text-xs text-muted-foreground">{s.duration}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/services">
              <Button variant="outline">
                Смотреть прайс <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="relative overflow-hidden rounded-2xl gradient-dark p-10 md:p-16 text-center">
            {/* Decorative glows */}
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-accent/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-ocean mb-6">
                <Waves className="h-7 w-7 text-white" />
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-white mb-4">
                Готовы к блеску?
              </h2>
              <p className="text-white/50 mb-8 max-w-md mx-auto">
                Запишитесь онлайн прямо сейчас и приезжайте без ожидания в очереди.
              </p>
              <Link to="/book">
                <Button variant="hero" size="xl">
                  Записаться на мойку
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
