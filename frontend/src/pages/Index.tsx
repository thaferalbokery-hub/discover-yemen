import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Landmark, Building2, Store, UtensilsCrossed, Shirt, CalendarDays, Users } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AdvertisementCard,
  ClothingCard,
  DestinationCard,
  EventCard,
  FoodCard,
  GovernorateCard,
  GuideCard,
  HistoricalSiteCard,
  MarketCard,
  MuseumCard,
} from '@/components/cards/ContentCards';
import {
  useActiveAdvertisements,
  useClothing,
  useDestinations,
  useFoods,
  useGovernorates,
  useGuides,
  useHistoricalSites,
  useMarkets,
  useMuseums,
  useUpcomingEvents,
} from '@/hooks/useContentData';

const HERO_IMAGE =
  'https://mgx-backend-cdn.metadl.com/generate/images/1505287/2026-08-19/uy6el2qcakcq/hero-yemen-shibam-sunset.png';

function SectionHeading({
  title,
  subtitle,
  icon,
  moreTo,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  moreTo?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-primary sm:text-3xl">
          <span className="text-accent">{icon}</span>
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground sm:text-base">{subtitle}</p>
      </div>
      {moreTo && (
        <Button asChild variant="outline" size="sm" className="!bg-transparent hover:!bg-transparent">
          <Link to={moreTo}>عرض الكل</Link>
        </Button>
      )}
    </div>
  );
}

function CardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-[4/3] w-full" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-full" />
        </div>
      ))}
    </div>
  );
}

export default function Index() {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');

  const governorates = useGovernorates();
  const destinations = useDestinations();
  const sites = useHistoricalSites();
  const museums = useMuseums();
  const markets = useMarkets();
  const foods = useFoods();
  const clothing = useClothing();
  const events = useUpcomingEvents();
  const guides = useGuides();
  const ads = useActiveAdvertisements();

  const govMap = useMemo(() => {
    const map = new Map<number, string>();
    (governorates.data ?? []).forEach((g) => map.set(g.id, g.name));
    return map;
  }, [governorates.data]);

  const destinationCountByGov = useMemo(() => {
    const counts = new Map<number, number>();
    (destinations.data ?? []).forEach((d) => {
      counts.set(d.governorate_id, (counts.get(d.governorate_id) ?? 0) + 1);
    });
    return counts;
  }, [destinations.data]);

  const featuredGovernorates = (governorates.data ?? []).slice(0, 8);
  const featuredDestinations = (destinations.data ?? [])
    .filter((d) => d.is_featured)
    .slice(0, 8);
  const naturalPlaces = (destinations.data ?? [])
    .filter((d) => d.destination_type === 'طبيعية' || d.destination_type === 'مغامرات')
    .slice(0, 4);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = term.trim();
    navigate(q.length > 0 ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const stats = [
    { label: 'محافظة', value: (governorates.data ?? []).length },
    { label: 'وجهة سياحية', value: (destinations.data ?? []).length },
    { label: 'موقع تاريخي', value: (sites.data ?? []).length },
    { label: 'مرشد سياحي', value: (guides.data ?? []).length },
  ];

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />

      {/* الواجهة الرئيسية */}
      <section className="relative overflow-hidden">
        <img src={HERO_IMAGE} alt="مشهد من اليمن" className="h-[70vh] min-h-[440px] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-l from-primary/90 via-primary/70 to-primary/40" />
        <div className="absolute inset-0 pattern-qamariya opacity-20" />
        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto w-full max-w-screen-xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl text-primary-foreground">
              <p className="mb-3 inline-block rounded-full bg-accent px-4 py-1 text-sm font-bold text-accent-foreground">
                بوابتك إلى تراث وطبيعة اليمن
              </p>
              <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
                اكتشف اليمن
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-primary-foreground/90 sm:text-xl">
                من ناطحات السحاب الطينية في شبام إلى أشجار دم الأخوين في سقطرى، ومن أسواق صنعاء
                القديمة إلى مدرجات إب الخضراء — دليل شامل للمحافظات والوجهات والثقافة اليمنية.
              </p>

              <form onSubmit={submitSearch} className="mt-8 flex max-w-xl gap-2">
                <Input
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="ابحث عن محافظة، وجهة، سوق، أو أكلة..."
                  className="h-12 bg-card text-base text-foreground"
                />
                <Button type="submit" size="lg" className="h-12 shrink-0 bg-accent font-bold text-accent-foreground hover:bg-accent/90">
                  <Search className="ml-1 h-5 w-5" />
                  بحث
                </Button>
              </form>

              <div className="mt-8 grid max-w-xl grid-cols-2 gap-4 sm:grid-cols-4">
                {stats.map((s) => (
                  <div key={s.label} className="rounded-lg bg-primary-foreground/10 p-3 backdrop-blur">
                    <p className="text-2xl font-extrabold tabular-nums text-accent">{s.value}</p>
                    <p className="text-xs text-primary-foreground/80">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-screen-xl px-4 py-14 sm:px-6 lg:px-8">
        {/* المحافظات */}
        <section className="mb-16">
          <SectionHeading
            title="محافظات اليمن"
            subtitle="تعرّف على كل محافظة ومعالمها السياحية والثقافية"
            icon={<MapPin className="h-6 w-6" />}
            moreTo="/governorates"
          />
          {governorates.isLoading ? (
            <CardsSkeleton />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredGovernorates.map((g) => (
                <GovernorateCard
                  key={g.id}
                  governorate={g}
                  destinationsCount={destinationCountByGov.get(g.id) ?? 0}
                />
              ))}
            </div>
          )}
        </section>

        {/* الوجهات المميزة */}
        <section className="mb-16">
          <SectionHeading
            title="وجهات سياحية مميزة"
            subtitle="أشهر الأماكن التي يجب أن تزورها في اليمن"
            icon={<MapPin className="h-6 w-6" />}
            moreTo="/destinations"
          />
          {destinations.isLoading ? (
            <CardsSkeleton />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredDestinations.map((d) => (
                <DestinationCard
                  key={d.id}
                  destination={d}
                  governorateName={govMap.get(d.governorate_id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* الإعلانات النشطة */}
        {(ads.data ?? []).length > 0 && (
          <section className="mb-16 rounded-xl bg-secondary/60 p-6">
            <SectionHeading
              title="عروض ورحلات سياحية"
              subtitle="إعلانات نشطة من مكاتب ومنظمي الرحلات"
              icon={<CalendarDays className="h-6 w-6" />}
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(ads.data ?? []).slice(0, 4).map((ad) => (
                <AdvertisementCard key={ad.id} ad={ad} />
              ))}
            </div>
          </section>
        )}

        {/* المواقع التاريخية */}
        <section className="mb-16">
          <SectionHeading
            title="مواقع تاريخية وأثرية"
            subtitle="شواهد على حضارات سبأ ومعين وحضرموت والعصور الإسلامية"
            icon={<Landmark className="h-6 w-6" />}
            moreTo="/culture"
          />
          {sites.isLoading ? (
            <CardsSkeleton />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(sites.data ?? []).slice(0, 4).map((s) => (
                <HistoricalSiteCard
                  key={s.id}
                  site={s}
                  governorateName={govMap.get(s.governorate_id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* أماكن طبيعية */}
        <section className="mb-16">
          <SectionHeading
            title="أماكن طبيعية ومغامرات"
            subtitle="جزر وشواطئ وجبال ومدرجات زراعية"
            icon={<MapPin className="h-6 w-6" />}
            moreTo="/destinations"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {naturalPlaces.map((d) => (
              <DestinationCard
                key={d.id}
                destination={d}
                governorateName={govMap.get(d.governorate_id)}
              />
            ))}
          </div>
        </section>

        {/* المتاحف والأسواق */}
        <section className="mb-16 grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              title="المتاحف"
              subtitle="مقتنيات الحضارة اليمنية"
              icon={<Building2 className="h-6 w-6" />}
              moreTo="/culture"
            />
            <div className="grid gap-6 sm:grid-cols-2">
              {(museums.data ?? []).slice(0, 2).map((m) => (
                <MuseumCard key={m.id} museum={m} governorateName={govMap.get(m.governorate_id)} />
              ))}
            </div>
          </div>
          <div>
            <SectionHeading
              title="الأسواق الشعبية"
              subtitle="روح التجارة والحرف اليمنية"
              icon={<Store className="h-6 w-6" />}
              moreTo="/culture"
            />
            <div className="grid gap-6 sm:grid-cols-2">
              {(markets.data ?? []).slice(0, 2).map((m) => (
                <MarketCard key={m.id} market={m} governorateName={govMap.get(m.governorate_id)} />
              ))}
            </div>
          </div>
        </section>

        {/* الأكلات */}
        <section className="mb-16">
          <SectionHeading
            title="الأكلات اليمنية"
            subtitle="السلتة والمندي وبنت الصحن وعسل دوعن والقهوة اليمنية"
            icon={<UtensilsCrossed className="h-6 w-6" />}
            moreTo="/culture"
          />
          {foods.isLoading ? (
            <CardsSkeleton />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(foods.data ?? []).slice(0, 4).map((f) => (
                <FoodCard key={f.id} food={f} governorateName={govMap.get(f.governorate_id)} />
              ))}
            </div>
          )}
        </section>

        {/* الملابس التقليدية */}
        <section className="mb-16">
          <SectionHeading
            title="الملابس التقليدية"
            subtitle="أزياء يمنية بتطريز يدوي ورمزية اجتماعية"
            icon={<Shirt className="h-6 w-6" />}
            moreTo="/culture"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(clothing.data ?? []).slice(0, 4).map((c) => (
              <ClothingCard key={c.id} item={c} governorateName={govMap.get(c.governorate_id)} />
            ))}
          </div>
        </section>

        {/* الفعاليات القادمة */}
        <section className="mb-16">
          <SectionHeading
            title="فعاليات ومهرجانات قادمة"
            subtitle="مواسم ثقافية وتراثية في مختلف المحافظات"
            icon={<CalendarDays className="h-6 w-6" />}
            moreTo="/events"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(events.data ?? []).slice(0, 4).map((e) => (
              <EventCard key={e.id} event={e} governorateName={govMap.get(e.governorate_id)} />
            ))}
          </div>
        </section>

        {/* المرشدون */}
        <section>
          <SectionHeading
            title="مرشدون سياحيون"
            subtitle="اختر مرشداً معتمداً لمحافظتك ولغتك"
            icon={<Users className="h-6 w-6" />}
            moreTo="/guides"
          />
          <div className="grid gap-6 md:grid-cols-2">
            {(guides.data ?? []).slice(0, 4).map((g) => (
              <GuideCard key={g.id} guide={g} governorateName={govMap.get(g.governorate_id)} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}