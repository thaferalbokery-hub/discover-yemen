import { useMemo, useState } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EventCard, GuideCard } from '@/components/cards/ContentCards';
import { useEvents, useGovernorates, useGuides } from '@/hooks/useContentData';
import { EVENT_TYPES } from '@/lib/api';

/** صفحة الفعاليات مع تصفية بالنوع والمحافظة والفترة الزمنية */
export function EventsPage() {
  const { data: governorates } = useGovernorates();
  const { data: events, isLoading } = useEvents();

  const [term, setTerm] = useState('');
  const [gov, setGov] = useState('all');
  const [type, setType] = useState('all');
  const [period, setPeriod] = useState('upcoming');

  const govMap = useMemo(() => {
    const map = new Map<number, string>();
    (governorates ?? []).forEach((g) => map.set(g.id, g.name));
    return map;
  }, [governorates]);

  const today = new Date().toISOString().slice(0, 10);

  const filtered = (events ?? []).filter((e) => {
    const q = term.trim();
    const matchTerm = q.length === 0 || e.name.includes(q) || (e.description ?? '').includes(q);
    const matchGov = gov === 'all' || e.governorate_id === Number(gov);
    const matchType = type === 'all' || e.event_type === type;
    const isPast = Boolean(e.end_date) && (e.end_date as string) < today;
    const matchPeriod =
      period === 'all' ? true : period === 'past' ? isPast : !isPast;
    return matchTerm && matchGov && matchType && matchPeriod;
  });

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">الفعاليات والمهرجانات</h1>
        <p className="mt-2 text-muted-foreground">مهرجانات ومعارض وأنشطة ثقافية في محافظات اليمن</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="ابحث عن فعالية..."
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
          <Select value={type} onValueChange={setType}>
            <SelectTrigger>
              <SelectValue placeholder="كل الأنواع" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الأنواع</SelectItem>
              {EVENT_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger>
              <SelectValue placeholder="الفترة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="upcoming">القادمة والجارية</SelectItem>
              <SelectItem value="past">المنتهية</SelectItem>
              <SelectItem value="all">كل الفترات</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <p className="mt-6 text-sm text-muted-foreground">النتائج: {filtered.length}</p>

        {isLoading ? (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/3] w-full" />
            ))}
          </div>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((e) => (
              <EventCard key={e.id} event={e} governorateName={govMap.get(e.governorate_id)} />
            ))}
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <p className="mt-10 rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground">
            لا توجد فعاليات مطابقة للتصفية الحالية.
          </p>
        )}
      </main>
      <Footer />
    </div>
  );
}

/** صفحة المرشدين السياحيين مع تصفية بالمحافظة واللغة والتوفر */
export function GuidesPage() {
  const { data: governorates } = useGovernorates();
  const { data: guides, isLoading } = useGuides();

  const [term, setTerm] = useState('');
  const [gov, setGov] = useState('all');
  const [language, setLanguage] = useState('all');
  const [availability, setAvailability] = useState('all');

  const govMap = useMemo(() => {
    const map = new Map<number, string>();
    (governorates ?? []).forEach((g) => map.set(g.id, g.name));
    return map;
  }, [governorates]);

  const languages = useMemo(() => {
    const set = new Set<string>();
    (guides ?? []).forEach((g) => {
      (g.languages ?? '')
        .split('،')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .forEach((s) => set.add(s));
    });
    return Array.from(set);
  }, [guides]);

  const filtered = (guides ?? []).filter((g) => {
    const q = term.trim();
    const matchTerm = q.length === 0 || g.name.includes(q) || (g.biography ?? '').includes(q);
    const matchGov = gov === 'all' || g.governorate_id === Number(gov);
    const matchLang = language === 'all' || (g.languages ?? '').includes(language);
    const matchAvailability =
      availability === 'all' ||
      (availability === 'available' ? Boolean(g.is_available) : !g.is_available);
    return matchTerm && matchGov && matchLang && matchAvailability;
  });

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">المرشدون السياحيون</h1>
        <p className="mt-2 text-muted-foreground">
          مرشدون معتمدون بلغات متعددة وخبرات ميدانية في محافظات اليمن
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="ابحث باسم المرشد..."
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
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger>
              <SelectValue placeholder="كل اللغات" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل اللغات</SelectItem>
              {languages.map((l) => (
                <SelectItem key={l} value={l}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={availability} onValueChange={setAvailability}>
            <SelectTrigger>
              <SelectValue placeholder="حالة التوفر" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              <SelectItem value="available">متاح الآن</SelectItem>
              <SelectItem value="unavailable">غير متاح</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <p className="mt-6 text-sm text-muted-foreground">النتائج: {filtered.length}</p>

        {isLoading ? (
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-36 w-full" />
            ))}
          </div>
        ) : (
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            {filtered.map((g) => (
              <GuideCard key={g.id} guide={g} governorateName={govMap.get(g.governorate_id)} />
            ))}
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <p className="mt-10 rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground">
            لا يوجد مرشدون مطابقون للتصفية الحالية.
          </p>
        )}
      </main>
      <Footer />
    </div>
  );
}