import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { MapPin, Landmark, Building2, Store, Star, ShieldAlert } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StatisticsCard } from '@/components/cards/ContentCards';
import { useAllContent, useAllReviews } from '@/hooks/useContentData';
import { useAuth } from '@/hooks/useAuth';

const COLORS = ['#2E2A6E', '#C86A4B', '#4FA6A0', '#D9C4A0', '#7A6FB0', '#8C5A3C', '#3E8E88'];

/** صفحة التقارير والإحصاءات المبنية على بيانات قاعدة البيانات الفعلية */
export default function ReportsPage() {
  const { status, isAdmin, isManager, managedGovernorateId, login } = useAuth();
  const { data, isLoading } = useAllContent();
  const { data: reviews } = useAllReviews();

  const scoped = useMemo(() => {
    if (!data) return null;
    const inScope = <T extends { governorate_id?: number }>(rows: T[]) => {
      if (isAdmin) return rows;
      if (isManager && managedGovernorateId !== null) {
        return rows.filter((r) => r.governorate_id === managedGovernorateId);
      }
      return [];
    };
    return {
      governorates: isAdmin
        ? data.governorates
        : data.governorates.filter((g) => g.id === managedGovernorateId),
      destinations: inScope(data.destinations),
      historicalSites: inScope(data.historicalSites),
      museums: inScope(data.museums),
      markets: inScope(data.markets),
      foods: inScope(data.foods),
      clothing: inScope(data.clothing),
      events: inScope(data.events),
      guides: inScope(data.guides),
    };
  }, [data, isAdmin, isManager, managedGovernorateId]);

  const destinationsByGov = useMemo(() => {
    if (!scoped || !data) return [];
    const map = new Map<number, number>();
    scoped.destinations.forEach((d) => map.set(d.governorate_id, (map.get(d.governorate_id) ?? 0) + 1));
    return Array.from(map.entries())
      .map(([govId, count]) => ({
        name: data.governorates.find((g) => g.id === govId)?.name ?? `#${govId}`,
        عدد: count,
      }))
      .sort((a, b) => b.عدد - a.عدد)
      .slice(0, 10);
  }, [scoped, data]);

  const destinationsByType = useMemo(() => {
    if (!scoped) return [];
    const map = new Map<string, number>();
    scoped.destinations.forEach((d) => {
      const key = d.destination_type ?? 'غير محدد';
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [scoped]);

  const contentDistribution = useMemo(() => {
    if (!scoped) return [];
    return [
      { name: 'وجهات', عدد: scoped.destinations.length },
      { name: 'مواقع تاريخية', عدد: scoped.historicalSites.length },
      { name: 'متاحف', عدد: scoped.museums.length },
      { name: 'أسواق', عدد: scoped.markets.length },
      { name: 'أكلات', عدد: scoped.foods.length },
      { name: 'ملابس', عدد: scoped.clothing.length },
      { name: 'فعاليات', عدد: scoped.events.length },
      { name: 'مرشدون', عدد: scoped.guides.length },
    ];
  }, [scoped]);

  const reviewsScope = useMemo(() => {
    if (!reviews || !scoped) return [];
    if (isAdmin) return reviews;
    const ids = new Set(scoped.destinations.map((d) => d.id));
    return reviews.filter((r) => ids.has(r.destination_id));
  }, [reviews, scoped, isAdmin]);

  const avgRating =
    reviewsScope.length > 0
      ? reviewsScope.reduce((s, r) => s + r.rating, 0) / reviewsScope.length
      : 0;

  const topRated = useMemo(() => {
    if (!scoped) return [];
    const acc = new Map<number, { sum: number; count: number }>();
    reviewsScope
      .filter((r) => r.status === 'approved')
      .forEach((r) => {
        const cur = acc.get(r.destination_id) ?? { sum: 0, count: 0 };
        acc.set(r.destination_id, { sum: cur.sum + r.rating, count: cur.count + 1 });
      });
    return Array.from(acc.entries())
      .map(([destId, v]) => ({
        name: scoped.destinations.find((d) => d.id === destId)?.name ?? `#${destId}`,
        average: v.sum / v.count,
        count: v.count,
      }))
      .sort((a, b) => b.average - a.average)
      .slice(0, 5);
  }, [reviewsScope, scoped]);

  if (status === 'anonymous') {
    return (
      <div className="min-h-screen bg-background" dir="rtl">
        <Header />
        <div className="mx-auto max-w-screen-md px-4 py-24 text-center">
          <ShieldAlert className="mx-auto h-12 w-12 text-accent" />
          <h1 className="mt-4 text-2xl font-extrabold text-primary">التقارير والإحصاءات</h1>
          <p className="mt-2 text-muted-foreground">سجّل الدخول بحساب مسؤول أو مدير محافظة.</p>
          <Button onClick={login} className="mt-6">
            تسجيل الدخول
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  if (!isAdmin && !isManager) {
    return (
      <div className="min-h-screen bg-background" dir="rtl">
        <Header />
        <div className="mx-auto max-w-screen-md px-4 py-24 text-center">
          <ShieldAlert className="mx-auto h-12 w-12 text-destructive" />
          <h1 className="mt-4 text-2xl font-extrabold text-primary">لا تملك صلاحية الوصول</h1>
          <p className="mt-2 text-muted-foreground">التقارير متاحة للمسؤول ومديري المحافظات فقط.</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">التقارير والإحصاءات</h1>
        <p className="mt-2 text-muted-foreground">
          {isAdmin ? 'إحصاءات كل المحافظات' : 'إحصاءات محافظتك فقط'}
        </p>

        {isLoading || !scoped ? (
          <Skeleton className="mt-8 h-96 w-full" />
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <StatisticsCard
                label="المحافظات"
                value={scoped.governorates.length}
                icon={<MapPin className="h-5 w-5" />}
              />
              <StatisticsCard
                label="الوجهات"
                value={scoped.destinations.length}
                icon={<MapPin className="h-5 w-5" />}
              />
              <StatisticsCard
                label="المواقع التاريخية"
                value={scoped.historicalSites.length}
                icon={<Landmark className="h-5 w-5" />}
              />
              <StatisticsCard
                label="المتاحف والأسواق"
                value={scoped.museums.length + scoped.markets.length}
                icon={<Building2 className="h-5 w-5" />}
              />
              <StatisticsCard
                label="متوسط التقييم"
                value={avgRating > 0 ? avgRating.toFixed(2) : '—'}
                icon={<Star className="h-5 w-5" />}
              />
            </div>

            <section className="mt-10 grid gap-8 lg:grid-cols-2">
              <div className="rounded-lg border border-border bg-card p-5">
                <h2 className="mb-4 text-lg font-extrabold text-primary">
                  توزيع الوجهات حسب المحافظة
                </h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={destinationsByGov}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-25} height={60} textAnchor="end" />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="عدد" fill="#2E2A6E" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-card p-5">
                <h2 className="mb-4 text-lg font-extrabold text-primary">
                  توزيع الوجهات حسب النوع
                </h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={destinationsByType}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={90}
                        label
                      >
                        {destinationsByType.map((entry, i) => (
                          <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Legend />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            <section className="mt-8 rounded-lg border border-border bg-card p-5">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-primary">
                <Store className="h-5 w-5 text-accent" />
                توزيع المحتوى حسب النوع
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={contentDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} height={55} textAnchor="end" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="عدد" fill="#C86A4B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="mt-8 grid gap-8 lg:grid-cols-2">
              <div className="rounded-lg border border-border bg-card p-5">
                <h2 className="mb-4 text-lg font-extrabold text-primary">أعلى الوجهات تقييماً</h2>
                <div className="space-y-3">
                  {topRated.map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-3 rounded-md border border-border p-3"
                    >
                      <span className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                          {index + 1}
                        </span>
                        <span className="font-semibold">{item.name}</span>
                      </span>
                      <span className="flex items-center gap-1 text-sm tabular-nums text-muted-foreground">
                        <Star className="h-4 w-4 fill-accent text-accent" />
                        {item.average.toFixed(1)} ({item.count})
                      </span>
                    </div>
                  ))}
                  {topRated.length === 0 && (
                    <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                      لا توجد تقييمات معتمدة بعد.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-border bg-card p-5">
                <h2 className="mb-4 text-lg font-extrabold text-primary">حالة التقييمات</h2>
                <div className="space-y-3">
                  {[
                    { key: 'approved', label: 'معتمدة' },
                    { key: 'pending', label: 'قيد المراجعة' },
                    { key: 'hidden', label: 'مخفية' },
                  ].map((s) => {
                    const count = reviewsScope.filter(
                      (r) => (r.status ?? 'pending') === s.key,
                    ).length;
                    const percent =
                      reviewsScope.length > 0
                        ? Math.round((count / reviewsScope.length) * 100)
                        : 0;
                    return (
                      <div key={s.key}>
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-semibold">{s.label}</span>
                          <span className="tabular-nums text-muted-foreground">
                            {count} ({percent}%)
                          </span>
                        </div>
                        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-accent"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  <p className="pt-2 text-sm text-muted-foreground">
                    إجمالي التقييمات في نطاقك: {reviewsScope.length}
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}