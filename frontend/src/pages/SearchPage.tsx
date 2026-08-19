import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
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
import { useAllContent } from '@/hooks/useContentData';

const CATEGORIES = [
  { key: 'all', label: 'كل المحتوى' },
  { key: 'governorates', label: 'المحافظات' },
  { key: 'destinations', label: 'الوجهات' },
  { key: 'historicalSites', label: 'المواقع التاريخية' },
  { key: 'museums', label: 'المتاحف' },
  { key: 'markets', label: 'الأسواق' },
  { key: 'foods', label: 'الأكلات' },
  { key: 'clothing', label: 'الملابس' },
  { key: 'events', label: 'الفعاليات' },
  { key: 'guides', label: 'المرشدون' },
];

/** صفحة البحث الشامل في كل جداول المحتوى */
export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get('q') ?? '';
  const [term, setTerm] = useState(initialQuery);
  const [applied, setApplied] = useState(initialQuery);
  const [category, setCategory] = useState('all');
  const [gov, setGov] = useState('all');

  const { data, isLoading } = useAllContent();

  useEffect(() => {
    setTerm(initialQuery);
    setApplied(initialQuery);
  }, [initialQuery]);

  const govMap = useMemo(() => {
    const map = new Map<number, string>();
    (data?.governorates ?? []).forEach((g) => map.set(g.id, g.name));
    return map;
  }, [data]);

  const q = applied.trim();

  const matches = (text: string | undefined) =>
    q.length === 0 || (text ?? '').includes(q);

  const matchGov = (governorateId?: number) =>
    gov === 'all' || governorateId === Number(gov);

  const results = useMemo(() => {
    if (!data) {
      return {
        governorates: [],
        destinations: [],
        historicalSites: [],
        museums: [],
        markets: [],
        foods: [],
        clothing: [],
        events: [],
        guides: [],
      };
    }
    return {
      governorates: data.governorates.filter(
        (g) => (matches(g.name) || matches(g.description)) && (gov === 'all' || g.id === Number(gov)),
      ),
      destinations: data.destinations.filter(
        (d) => (matches(d.name) || matches(d.description)) && matchGov(d.governorate_id),
      ),
      historicalSites: data.historicalSites.filter(
        (s) => (matches(s.name) || matches(s.description)) && matchGov(s.governorate_id),
      ),
      museums: data.museums.filter(
        (m) => (matches(m.name) || matches(m.description)) && matchGov(m.governorate_id),
      ),
      markets: data.markets.filter(
        (m) => (matches(m.name) || matches(m.description)) && matchGov(m.governorate_id),
      ),
      foods: data.foods.filter(
        (f) => (matches(f.name) || matches(f.description)) && matchGov(f.governorate_id),
      ),
      clothing: data.clothing.filter(
        (c) => (matches(c.name) || matches(c.description)) && matchGov(c.governorate_id),
      ),
      events: data.events.filter(
        (e) => (matches(e.name) || matches(e.description)) && matchGov(e.governorate_id),
      ),
      guides: data.guides.filter(
        (g) => (matches(g.name) || matches(g.biography)) && matchGov(g.governorate_id),
      ),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, q, gov]);

  const total = Object.values(results).reduce((sum, arr) => sum + arr.length, 0);

  const show = (key: string) => category === 'all' || category === key;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setApplied(term);
    setParams(term.trim().length > 0 ? { q: term.trim() } : {});
  };

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">البحث الشامل</h1>
        <p className="mt-2 text-muted-foreground">ابحث في كل محتوى المنصة: المحافظات والوجهات والثقافة والفعاليات والمرشدين</p>

        <form onSubmit={submit} className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="اكتب كلمة البحث..."
            className="lg:col-span-2"
          />
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger>
              <SelectValue placeholder="كل المحتوى" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.key} value={c.key}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Select value={gov} onValueChange={setGov}>
              <SelectTrigger>
                <SelectValue placeholder="كل المحافظات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل المحافظات</SelectItem>
                {(data?.governorates ?? []).map((g) => (
                  <SelectItem key={g.id} value={String(g.id)}>
                    {g.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="submit" size="icon" aria-label="بحث">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </form>

        {isLoading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/3] w-full" />
            ))}
          </div>
        ) : (
          <>
            <p className="mt-8 text-sm font-semibold text-muted-foreground">
              إجمالي النتائج: {total}
            </p>

            {show('governorates') && results.governorates.length > 0 && (
              <ResultSection title="المحافظات">
                {results.governorates.map((g) => (
                  <GovernorateCard
                    key={g.id}
                    governorate={g}
                    destinationsCount={
                      (data?.destinations ?? []).filter((d) => d.governorate_id === g.id).length
                    }
                  />
                ))}
              </ResultSection>
            )}

            {show('destinations') && results.destinations.length > 0 && (
              <ResultSection title="الوجهات السياحية">
                {results.destinations.map((d) => (
                  <DestinationCard
                    key={d.id}
                    destination={d}
                    governorateName={govMap.get(d.governorate_id)}
                  />
                ))}
              </ResultSection>
            )}

            {show('historicalSites') && results.historicalSites.length > 0 && (
              <ResultSection title="المواقع التاريخية">
                {results.historicalSites.map((s) => (
                  <HistoricalSiteCard
                    key={s.id}
                    site={s}
                    governorateName={govMap.get(s.governorate_id)}
                  />
                ))}
              </ResultSection>
            )}

            {show('museums') && results.museums.length > 0 && (
              <ResultSection title="المتاحف">
                {results.museums.map((m) => (
                  <MuseumCard key={m.id} museum={m} governorateName={govMap.get(m.governorate_id)} />
                ))}
              </ResultSection>
            )}

            {show('markets') && results.markets.length > 0 && (
              <ResultSection title="الأسواق الشعبية">
                {results.markets.map((m) => (
                  <MarketCard key={m.id} market={m} governorateName={govMap.get(m.governorate_id)} />
                ))}
              </ResultSection>
            )}

            {show('foods') && results.foods.length > 0 && (
              <ResultSection title="الأكلات اليمنية">
                {results.foods.map((f) => (
                  <FoodCard key={f.id} food={f} governorateName={govMap.get(f.governorate_id)} />
                ))}
              </ResultSection>
            )}

            {show('clothing') && results.clothing.length > 0 && (
              <ResultSection title="الملابس التقليدية">
                {results.clothing.map((c) => (
                  <ClothingCard key={c.id} item={c} governorateName={govMap.get(c.governorate_id)} />
                ))}
              </ResultSection>
            )}

            {show('events') && results.events.length > 0 && (
              <ResultSection title="الفعاليات">
                {results.events.map((e) => (
                  <EventCard key={e.id} event={e} governorateName={govMap.get(e.governorate_id)} />
                ))}
              </ResultSection>
            )}

            {show('guides') && results.guides.length > 0 && (
              <section className="mt-10">
                <h2 className="mb-4 text-xl font-extrabold text-primary">المرشدون السياحيون</h2>
                <div className="grid gap-6 md:grid-cols-2">
                  {results.guides.map((g) => (
                    <GuideCard key={g.id} guide={g} governorateName={govMap.get(g.governorate_id)} />
                  ))}
                </div>
              </section>
            )}

            {total === 0 && (
              <p className="mt-10 rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
                لا توجد نتائج مطابقة. جرّب كلمة بحث أخرى أو أزل التصفية.
              </p>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

function ResultSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-extrabold text-primary">{title}</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
    </section>
  );
}