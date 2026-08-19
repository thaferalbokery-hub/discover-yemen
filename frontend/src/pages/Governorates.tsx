import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import MapLocation from '@/components/MapLocation';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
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
  useClothing,
  useDestinations,
  useEvents,
  useFoods,
  useGovernorates,
  useGuides,
  useHistoricalSites,
  useMarkets,
  useMuseums,
} from '@/hooks/useContentData';

/** صفحة قائمة المحافظات مع بحث وتصفية بالمنطقة */
export function GovernoratesPage() {
  const { data: governorates, isLoading } = useGovernorates();
  const { data: destinations } = useDestinations();
  const [term, setTerm] = useState('');
  const [region, setRegion] = useState('all');

  const regions = useMemo(() => {
    const set = new Set<string>();
    (governorates ?? []).forEach((g) => {
      if (g.region) set.add(g.region);
    });
    return Array.from(set);
  }, [governorates]);

  const counts = useMemo(() => {
    const map = new Map<number, number>();
    (destinations ?? []).forEach((d) => map.set(d.governorate_id, (map.get(d.governorate_id) ?? 0) + 1));
    return map;
  }, [destinations]);

  const filtered = (governorates ?? []).filter((g) => {
    const matchTerm =
      term.trim().length === 0 ||
      g.name.includes(term.trim()) ||
      (g.description ?? '').includes(term.trim());
    const matchRegion = region === 'all' || g.region === region;
    return matchTerm && matchRegion;
  });

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">محافظات اليمن</h1>
        <p className="mt-2 text-muted-foreground">
          {(governorates ?? []).length} محافظة — اختر محافظة لاستكشاف وجهاتها وثقافتها
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="ابحث باسم المحافظة..."
            className="w-full sm:w-72"
          />
          <Select value={region} onValueChange={setRegion}>
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue placeholder="كل المناطق" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل المناطق</SelectItem>
              {regions.map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/3] w-full" />
            ))}
          </div>
        ) : (
          <>
            <p className="mt-6 text-sm text-muted-foreground">النتائج: {filtered.length}</p>
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((g) => (
                <GovernorateCard
                  key={g.id}
                  governorate={g}
                  destinationsCount={counts.get(g.id) ?? 0}
                />
              ))}
            </div>
            {filtered.length === 0 && (
              <p className="mt-10 rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground">
                لا توجد نتائج مطابقة لبحثك.
              </p>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

/** صفحة تفاصيل المحافظة مع كل المحتوى المرتبط بها */
export function GovernorateDetailPage() {
  const { id } = useParams();
  const govId = Number(id);

  const { data: governorates, isLoading } = useGovernorates();
  const governorate = (governorates ?? []).find((g) => g.id === govId);

  const query = { governorate_id: govId };
  const destinations = useDestinations(query);
  const sites = useHistoricalSites(query);
  const museums = useMuseums(query);
  const markets = useMarkets(query);
  const foods = useFoods(query);
  const clothing = useClothing(query);
  const events = useEvents(query);
  const guides = useGuides(query);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background" dir="rtl">
        <Header />
        <div className="mx-auto max-w-screen-xl px-4 py-10">
          <Skeleton className="h-64 w-full" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!governorate) {
    return (
      <div className="min-h-screen bg-background" dir="rtl">
        <Header />
        <div className="mx-auto max-w-screen-md px-4 py-24 text-center">
          <h1 className="text-2xl font-extrabold text-primary">المحافظة غير موجودة</h1>
          <p className="mt-2 text-muted-foreground">تعذّر العثور على هذه المحافظة في قاعدة البيانات.</p>
          <Button asChild className="mt-6">
            <Link to="/governorates">عودة إلى المحافظات</Link>
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const tabs = [
    { key: 'destinations', label: `الوجهات (${(destinations.data ?? []).length})` },
    { key: 'sites', label: `المواقع التاريخية (${(sites.data ?? []).length})` },
    { key: 'museums', label: `المتاحف (${(museums.data ?? []).length})` },
    { key: 'markets', label: `الأسواق (${(markets.data ?? []).length})` },
    { key: 'foods', label: `الأكلات (${(foods.data ?? []).length})` },
    { key: 'clothing', label: `الملابس (${(clothing.data ?? []).length})` },
    { key: 'events', label: `الفعاليات (${(events.data ?? []).length})` },
    { key: 'guides', label: `المرشدون (${(guides.data ?? []).length})` },
  ];

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />

      <section className="relative">
        <img
          src={
            governorate.cover_image ||
            'https://mgx-backend-cdn.metadl.com/generate/images/1505287/2026-08-19/uy6el2qcakcq/hero-yemen-shibam-sunset.png'
          }
          alt={governorate.name}
          className="h-80 w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/95 to-primary/30" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-screen-xl px-4 pb-8 sm:px-6 lg:px-8">
            <Link
              to="/governorates"
              className="mb-3 inline-flex items-center gap-1 text-sm text-primary-foreground/80 hover:text-accent"
            >
              <ArrowRight className="h-4 w-4" />
              كل المحافظات
            </Link>
            <h1 className="text-3xl font-extrabold text-primary-foreground sm:text-4xl">
              {governorate.name}
            </h1>
            {governorate.region && (
              <Badge className="mt-3 bg-accent text-accent-foreground">{governorate.region}</Badge>
            )}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="text-xl font-extrabold text-primary">نبذة عن المحافظة</h2>
            <p className="mt-3 leading-relaxed text-foreground">{governorate.description}</p>
          </div>
          <div>
            <h2 className="mb-3 flex items-center gap-2 text-xl font-extrabold text-primary">
              <MapPin className="h-5 w-5 text-accent" />
              الموقع على الخريطة
            </h2>
            <MapLocation
              name={governorate.name}
              latitude={governorate.latitude}
              longitude={governorate.longitude}
            />
          </div>
        </div>

        <div className="mt-12">
          <Tabs defaultValue="destinations">
            <TabsList className="flex h-auto flex-wrap justify-start gap-1">
              {tabs.map((t) => (
                <TabsTrigger key={t.key} value={t.key} className="text-xs sm:text-sm">
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="destinations" className="mt-6">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(destinations.data ?? []).map((d) => (
                  <DestinationCard key={d.id} destination={d} governorateName={governorate.name} />
                ))}
              </div>
              {(destinations.data ?? []).length === 0 && <EmptyNote />}
            </TabsContent>

            <TabsContent value="sites" className="mt-6">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(sites.data ?? []).map((s) => (
                  <HistoricalSiteCard key={s.id} site={s} governorateName={governorate.name} />
                ))}
              </div>
              {(sites.data ?? []).length === 0 && <EmptyNote />}
            </TabsContent>

            <TabsContent value="museums" className="mt-6">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(museums.data ?? []).map((m) => (
                  <MuseumCard key={m.id} museum={m} governorateName={governorate.name} />
                ))}
              </div>
              {(museums.data ?? []).length === 0 && <EmptyNote />}
            </TabsContent>

            <TabsContent value="markets" className="mt-6">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(markets.data ?? []).map((m) => (
                  <MarketCard key={m.id} market={m} governorateName={governorate.name} />
                ))}
              </div>
              {(markets.data ?? []).length === 0 && <EmptyNote />}
            </TabsContent>

            <TabsContent value="foods" className="mt-6">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(foods.data ?? []).map((f) => (
                  <FoodCard key={f.id} food={f} governorateName={governorate.name} />
                ))}
              </div>
              {(foods.data ?? []).length === 0 && <EmptyNote />}
            </TabsContent>

            <TabsContent value="clothing" className="mt-6">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(clothing.data ?? []).map((c) => (
                  <ClothingCard key={c.id} item={c} governorateName={governorate.name} />
                ))}
              </div>
              {(clothing.data ?? []).length === 0 && <EmptyNote />}
            </TabsContent>

            <TabsContent value="events" className="mt-6">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(events.data ?? []).map((e) => (
                  <EventCard key={e.id} event={e} governorateName={governorate.name} />
                ))}
              </div>
              {(events.data ?? []).length === 0 && <EmptyNote />}
            </TabsContent>

            <TabsContent value="guides" className="mt-6">
              <div className="grid gap-6 md:grid-cols-2">
                {(guides.data ?? []).map((g) => (
                  <GuideCard key={g.id} guide={g} governorateName={governorate.name} />
                ))}
              </div>
              {(guides.data ?? []).length === 0 && <EmptyNote />}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function EmptyNote() {
  return (
    <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
      لا يوجد محتوى مسجّل في هذا القسم لهذه المحافظة حتى الآن.
    </p>
  );
}