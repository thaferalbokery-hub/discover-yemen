import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Heart, MapPin, Plus, Star } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import MapLocation from '@/components/MapLocation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DestinationCard, ReviewCard } from '@/components/cards/ContentCards';
import {
  useApprovedReviews,
  useContentInvalidator,
  useDestinations,
  useGovernorates,
  useMyFavorites,
  useMyTrips,
} from '@/hooks/useContentData';
import { api, DESTINATION_TYPES, type Review } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

/** صفحة قائمة الوجهات مع تصفية شاملة */
export function DestinationsPage() {
  const { data: destinations, isLoading } = useDestinations();
  const { data: governorates } = useGovernorates();
  const { data: reviews } = useApprovedReviews();

  const [term, setTerm] = useState('');
  const [gov, setGov] = useState('all');
  const [type, setType] = useState('all');
  const [minRating, setMinRating] = useState('all');

  const govMap = useMemo(() => {
    const map = new Map<number, string>();
    (governorates ?? []).forEach((g) => map.set(g.id, g.name));
    return map;
  }, [governorates]);

  const ratingByDestination = useMemo(() => {
    const acc = new Map<number, { sum: number; count: number }>();
    (reviews ?? []).forEach((r) => {
      const cur = acc.get(r.destination_id) ?? { sum: 0, count: 0 };
      acc.set(r.destination_id, { sum: cur.sum + r.rating, count: cur.count + 1 });
    });
    const avg = new Map<number, number>();
    acc.forEach((v, k) => avg.set(k, v.sum / v.count));
    return avg;
  }, [reviews]);

  const filtered = (destinations ?? []).filter((d) => {
    const q = term.trim();
    const matchTerm = q.length === 0 || d.name.includes(q) || (d.description ?? '').includes(q);
    const matchGov = gov === 'all' || d.governorate_id === Number(gov);
    const matchType = type === 'all' || d.destination_type === type;
    const avg = ratingByDestination.get(d.id) ?? 0;
    const matchRating = minRating === 'all' || avg >= Number(minRating);
    return matchTerm && matchGov && matchType && matchRating;
  });

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">الوجهات السياحية</h1>
        <p className="mt-2 text-muted-foreground">تصفية حسب المحافظة والنوع ومتوسط التقييم</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="ابحث عن وجهة..."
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
              {DESTINATION_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={minRating} onValueChange={setMinRating}>
            <SelectTrigger>
              <SelectValue placeholder="كل التقييمات" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل التقييمات</SelectItem>
              <SelectItem value="3">٣ نجوم وأكثر</SelectItem>
              <SelectItem value="4">٤ نجوم وأكثر</SelectItem>
              <SelectItem value="5">٥ نجوم</SelectItem>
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
            {filtered.map((d) => (
              <DestinationCard
                key={d.id}
                destination={d}
                governorateName={govMap.get(d.governorate_id)}
              />
            ))}
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <p className="mt-10 rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground">
            لا توجد وجهات مطابقة للتصفية الحالية.
          </p>
        )}
      </main>
      <Footer />
    </div>
  );
}

/** صفحة تفاصيل الوجهة: معرض صور، خريطة، مفضلة، إضافة لرحلة، تقييمات */
export function DestinationDetailPage() {
  const { id } = useParams();
  const destId = Number(id);
  const { status, user, login } = useAuth();
  const invalidate = useContentInvalidator();

  const { data: destinations, isLoading } = useDestinations();
  const { data: governorates } = useGovernorates();
  const { data: reviews } = useApprovedReviews(destId);
  const { data: favorites } = useMyFavorites();
  const { data: trips } = useMyTrips();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [selectedTrip, setSelectedTrip] = useState('');
  const [busy, setBusy] = useState(false);

  const destination = (destinations ?? []).find((d) => d.id === destId);
  const governorate = (governorates ?? []).find((g) => g.id === destination?.governorate_id);
  const favorite = (favorites ?? []).find(
    (f) => f.item_type === 'destination' && f.item_id === destId,
  );

  const avgRating =
    (reviews ?? []).length > 0
      ? (reviews ?? []).reduce((s, r) => s + r.rating, 0) / (reviews ?? []).length
      : 0;

  const gallery = useMemo(() => {
    if (!destination) return [];
    const list = (destination.gallery ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (list.length === 0 && destination.main_image) return [destination.main_image];
    return list;
  }, [destination]);

  const toggleFavorite = async () => {
    if (status !== 'authenticated') {
      login();
      return;
    }
    if (!destination) return;
    setBusy(true);
    try {
      if (favorite) {
        await api.deleteItem('favorites', favorite.id);
        toast.success('تم الحذف من المفضلة');
      } else {
        await api.createItem('favorites', {
          item_type: 'destination',
          item_id: destination.id,
          item_name: destination.name,
          item_image: destination.main_image ?? '',
          governorate_id: destination.governorate_id,
        });
        toast.success('تمت الإضافة إلى المفضلة');
      }
      invalidate(['favorites']);
    } catch {
      toast.error('تعذّر تحديث المفضلة');
    } finally {
      setBusy(false);
    }
  };

  const addToTrip = async () => {
    if (status !== 'authenticated') {
      login();
      return;
    }
    if (!destination || selectedTrip.length === 0) {
      toast.error('اختر رحلة أولاً');
      return;
    }
    setBusy(true);
    try {
      const items = await api.queryMine<{ id: number; order_index?: number }>('trip_items', {
        query: { trip_id: Number(selectedTrip) },
      });
      await api.createItem('trip_items', {
        trip_id: Number(selectedTrip),
        destination_id: destination.id,
        destination_name: destination.name,
        destination_image: destination.main_image ?? '',
        order_index: items.length + 1,
      });
      invalidate(['trip_items', 'trips']);
      toast.success('تمت إضافة الوجهة إلى رحلتك');
    } catch {
      toast.error('تعذّر إضافة الوجهة للرحلة');
    } finally {
      setBusy(false);
    }
  };

  const submitReview = async () => {
    if (status !== 'authenticated') {
      login();
      return;
    }
    if (!destination) return;
    if (comment.trim().length < 3) {
      toast.error('اكتب تعليقاً لا يقل عن ٣ أحرف');
      return;
    }
    setBusy(true);
    try {
      await api.createItem<Review>('reviews', {
        destination_id: destination.id,
        destination_name: destination.name,
        user_name: (user?.name as string) || (user?.email as string) || 'زائر',
        rating,
        comment: comment.trim(),
        status: 'pending',
      });
      setComment('');
      setRating(5);
      invalidate(['reviews']);
      toast.success('تم إرسال تقييمك، وسيظهر بعد اعتماده من الإدارة');
    } catch {
      toast.error('تعذّر إرسال التقييم');
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background" dir="rtl">
        <Header />
        <div className="mx-auto max-w-screen-xl px-4 py-10">
          <Skeleton className="h-72 w-full" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="min-h-screen bg-background" dir="rtl">
        <Header />
        <div className="mx-auto max-w-screen-md px-4 py-24 text-center">
          <h1 className="text-2xl font-extrabold text-primary">الوجهة غير موجودة</h1>
          <Button asChild className="mt-6">
            <Link to="/destinations">عودة إلى الوجهات</Link>
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/destinations"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowRight className="h-4 w-4" />
          كل الوجهات
        </Link>

        <div className="mt-4 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <img
              src={gallery[0]}
              alt={destination.name}
              className="aspect-[16/9] w-full rounded-xl object-cover"
            />
            {gallery.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {gallery.slice(1, 5).map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`${destination.name} ${i + 2}`}
                    className="aspect-square w-full rounded-lg object-cover"
                  />
                ))}
              </div>
            )}

            <h1 className="mt-6 text-3xl font-extrabold text-primary">{destination.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {destination.destination_type && (
                <Badge className="bg-accent text-accent-foreground">
                  {destination.destination_type}
                </Badge>
              )}
              {governorate && (
                <Link
                  to={`/governorates/${governorate.id}`}
                  className="flex items-center gap-1 text-sm font-semibold text-primary hover:text-accent"
                >
                  <MapPin className="h-4 w-4 text-accent" />
                  {governorate.name}
                </Link>
              )}
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="h-4 w-4 fill-accent text-accent" />
                {avgRating > 0 ? avgRating.toFixed(1) : 'لا تقييمات بعد'} ({(reviews ?? []).length})
              </span>
            </div>

            <p className="mt-5 leading-relaxed text-foreground">{destination.description}</p>

            {/* التقييمات */}
            <section className="mt-10">
              <h2 className="text-xl font-extrabold text-primary">تقييمات الزوار</h2>
              <div className="mt-4 space-y-3">
                {(reviews ?? []).map((r) => (
                  <ReviewCard key={r.id} review={r} />
                ))}
                {(reviews ?? []).length === 0 && (
                  <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    لا توجد تقييمات معتمدة لهذه الوجهة بعد. كن أول من يقيّمها.
                  </p>
                )}
              </div>

              <div className="mt-6 rounded-lg border border-border bg-card p-5">
                <h3 className="font-bold text-primary">أضف تقييمك</h3>
                {status !== 'authenticated' ? (
                  <div className="mt-3">
                    <p className="text-sm text-muted-foreground">
                      يجب تسجيل الدخول لإضافة تقييم.
                    </p>
                    <Button onClick={login} className="mt-3">
                      تسجيل الدخول
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="mt-3 flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRating(n)}
                          aria-label={`${n} نجوم`}
                        >
                          <Star
                            className={`h-6 w-6 ${
                              n <= rating ? 'fill-accent text-accent' : 'text-muted-foreground/40'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <Textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="شاركنا تجربتك في هذه الوجهة..."
                      className="mt-3"
                      rows={3}
                    />
                    <Button onClick={submitReview} disabled={busy} className="mt-3">
                      إرسال التقييم
                    </Button>
                  </>
                )}
              </div>
            </section>
          </div>

          {/* الشريط الجانبي */}
          <aside className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-5">
              <h3 className="font-bold text-primary">أدوات الزائر</h3>
              <Button
                onClick={toggleFavorite}
                disabled={busy}
                variant={favorite ? 'default' : 'secondary'}
                className="mt-3 w-full"
              >
                <Heart className={`ml-1 h-4 w-4 ${favorite ? 'fill-current' : ''}`} />
                {favorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
              </Button>

              <div className="mt-4">
                <label className="text-sm font-semibold text-foreground">إضافة إلى رحلة</label>
                {status !== 'authenticated' ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    سجّل الدخول لإنشاء رحلة وإضافة الوجهات إليها.
                  </p>
                ) : (trips ?? []).length === 0 ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    لا توجد رحلات بعد،{' '}
                    <Link to="/trips" className="font-bold text-primary hover:text-accent">
                      أنشئ رحلة جديدة
                    </Link>
                    .
                  </p>
                ) : (
                  <div className="mt-2 space-y-2">
                    <Select value={selectedTrip} onValueChange={setSelectedTrip}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر رحلة" />
                      </SelectTrigger>
                      <SelectContent>
                        {(trips ?? []).map((t) => (
                          <SelectItem key={t.id} value={String(t.id)}>
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button onClick={addToTrip} disabled={busy} className="w-full">
                      <Plus className="ml-1 h-4 w-4" />
                      إضافة للرحلة
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="mb-3 font-bold text-primary">الموقع على الخريطة</h3>
              <MapLocation
                name={destination.name}
                latitude={destination.latitude}
                longitude={destination.longitude}
              />
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}