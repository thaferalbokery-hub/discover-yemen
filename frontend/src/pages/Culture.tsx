import { useMemo, useState } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Input } from '@/components/ui/input';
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
  FoodCard,
  HistoricalSiteCard,
  MarketCard,
  MuseumCard,
} from '@/components/cards/ContentCards';
import {
  useClothing,
  useFoods,
  useGovernorates,
  useHistoricalSites,
  useMarkets,
  useMuseums,
} from '@/hooks/useContentData';
import {
  CLOTHING_CATEGORIES,
  FOOD_CATEGORIES,
  MARKET_TYPES,
} from '@/lib/api';

/** صفحة الثقافة اليمنية: مواقع تاريخية، متاحف، أسواق، أكلات، ملابس */
export default function CulturePage() {
  const { data: governorates } = useGovernorates();
  const sites = useHistoricalSites();
  const museums = useMuseums();
  const markets = useMarkets();
  const foods = useFoods();
  const clothing = useClothing();

  const [term, setTerm] = useState('');
  const [gov, setGov] = useState('all');
  const [foodCategory, setFoodCategory] = useState('all');
  const [marketType, setMarketType] = useState('all');
  const [clothingCategory, setClothingCategory] = useState('all');

  const govMap = useMemo(() => {
    const map = new Map<number, string>();
    (governorates ?? []).forEach((g) => map.set(g.id, g.name));
    return map;
  }, [governorates]);

  const matchBase = (name: string, description?: string, governorateId?: number) => {
    const q = term.trim();
    const matchTerm = q.length === 0 || name.includes(q) || (description ?? '').includes(q);
    const matchGov = gov === 'all' || governorateId === Number(gov);
    return matchTerm && matchGov;
  };

  const filteredSites = (sites.data ?? []).filter((s) =>
    matchBase(s.name, s.description, s.governorate_id),
  );
  const filteredMuseums = (museums.data ?? []).filter((m) =>
    matchBase(m.name, m.description, m.governorate_id),
  );
  const filteredMarkets = (markets.data ?? []).filter(
    (m) =>
      matchBase(m.name, m.description, m.governorate_id) &&
      (marketType === 'all' || m.market_type === marketType),
  );
  const filteredFoods = (foods.data ?? []).filter(
    (f) =>
      matchBase(f.name, f.description, f.governorate_id) &&
      (foodCategory === 'all' || f.category === foodCategory),
  );
  const filteredClothing = (clothing.data ?? []).filter(
    (c) =>
      matchBase(c.name, c.description, c.governorate_id) &&
      (clothingCategory === 'all' || c.gender_category === clothingCategory),
  );

  const loading =
    sites.isLoading || museums.isLoading || markets.isLoading || foods.isLoading || clothing.isLoading;

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">الثقافة اليمنية</h1>
        <p className="mt-2 text-muted-foreground">
          المواقع التاريخية والمتاحف والأسواق الشعبية والأكلات والملابس التقليدية
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="ابحث في المحتوى الثقافي..."
          />
          <Select value={gov} onValueChange={setGov}>
            <SelectTrigger>
              <SelectValue placeholder="كل المحافظات" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل المحافظات</SelectItem>
              {(governorates ?? []).map((g) => (
                <SelectItem key={g.id} value={String(g.id)}>
                  {g.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue="sites" className="mt-8">
          <TabsList className="flex h-auto flex-wrap justify-start gap-1">
            <TabsTrigger value="sites">المواقع التاريخية ({filteredSites.length})</TabsTrigger>
            <TabsTrigger value="museums">المتاحف ({filteredMuseums.length})</TabsTrigger>
            <TabsTrigger value="markets">الأسواق ({filteredMarkets.length})</TabsTrigger>
            <TabsTrigger value="foods">الأكلات ({filteredFoods.length})</TabsTrigger>
            <TabsTrigger value="clothing">الملابس ({filteredClothing.length})</TabsTrigger>
          </TabsList>

          {loading ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[4/3] w-full" />
              ))}
            </div>
          ) : (
            <>
              <TabsContent value="sites" className="mt-6">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredSites.map((s) => (
                    <HistoricalSiteCard
                      key={s.id}
                      site={s}
                      governorateName={govMap.get(s.governorate_id)}
                    />
                  ))}
                </div>
                {filteredSites.length === 0 && <EmptyState />}
              </TabsContent>

              <TabsContent value="museums" className="mt-6">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredMuseums.map((m) => (
                    <MuseumCard
                      key={m.id}
                      museum={m}
                      governorateName={govMap.get(m.governorate_id)}
                    />
                  ))}
                </div>
                {filteredMuseums.length === 0 && <EmptyState />}
              </TabsContent>

              <TabsContent value="markets" className="mt-6">
                <Select value={marketType} onValueChange={setMarketType}>
                  <SelectTrigger className="mb-5 w-full sm:w-64">
                    <SelectValue placeholder="كل أنواع الأسواق" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">كل أنواع الأسواق</SelectItem>
                    {MARKET_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredMarkets.map((m) => (
                    <MarketCard
                      key={m.id}
                      market={m}
                      governorateName={govMap.get(m.governorate_id)}
                    />
                  ))}
                </div>
                {filteredMarkets.length === 0 && <EmptyState />}
              </TabsContent>

              <TabsContent value="foods" className="mt-6">
                <Select value={foodCategory} onValueChange={setFoodCategory}>
                  <SelectTrigger className="mb-5 w-full sm:w-64">
                    <SelectValue placeholder="كل التصنيفات" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">كل التصنيفات</SelectItem>
                    {FOOD_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredFoods.map((f) => (
                    <FoodCard key={f.id} food={f} governorateName={govMap.get(f.governorate_id)} />
                  ))}
                </div>
                {filteredFoods.length === 0 && <EmptyState />}
              </TabsContent>

              <TabsContent value="clothing" className="mt-6">
                <Select value={clothingCategory} onValueChange={setClothingCategory}>
                  <SelectTrigger className="mb-5 w-full sm:w-64">
                    <SelectValue placeholder="كل الفئات" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">كل الفئات</SelectItem>
                    {CLOTHING_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredClothing.map((c) => (
                    <ClothingCard
                      key={c.id}
                      item={c}
                      governorateName={govMap.get(c.governorate_id)}
                    />
                  ))}
                </div>
                {filteredClothing.length === 0 && <EmptyState />}
              </TabsContent>
            </>
          )}
        </Tabs>
      </main>
      <Footer />
    </div>
  );
}

function EmptyState() {
  return (
    <p className="rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground">
      لا توجد نتائج مطابقة للتصفية الحالية.
    </p>
  );
}