import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, Map as MapIcon, Star, User } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { ReviewCard, StatisticsCard } from '@/components/cards/ContentCards';
import { api, FAVORITE_TYPES } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import {
  useContentInvalidator,
  useMyFavorites,
  useMyProfile,
  useMyReviews,
  useMyTrips,
} from '@/hooks/useContentData';

function LoginGate({ title }: { title: string }) {
  const { login } = useAuth();
  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <div className="mx-auto max-w-screen-md px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold text-primary">{title}</h1>
        <p className="mt-3 text-muted-foreground">سجّل الدخول للوصول إلى هذه الصفحة.</p>
        <Button onClick={login} className="mt-6">
          تسجيل الدخول
        </Button>
      </div>
      <Footer />
    </div>
  );
}

/** صفحة المفضلة */
export function FavoritesPage() {
  const { status } = useAuth();
  const invalidate = useContentInvalidator();
  const { data: favorites, isLoading } = useMyFavorites();
  const [busy, setBusy] = useState(false);

  const remove = async (id: number) => {
    setBusy(true);
    try {
      await api.deleteItem('favorites', id);
      invalidate(['favorites']);
      toast.success('تم الحذف من المفضلة');
    } catch {
      toast.error('تعذّر الحذف');
    } finally {
      setBusy(false);
    }
  };

  if (status === 'anonymous') return <LoginGate title="المفضلة" />;

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">المفضلة</h1>
        <p className="mt-2 text-muted-foreground">العناصر التي أضفتها إلى قائمتك المفضلة</p>

        {isLoading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/3] w-full" />
            ))}
          </div>
        ) : (favorites ?? []).length === 0 ? (
          <div className="mt-10 rounded-lg border border-dashed border-border p-12 text-center">
            <Heart className="mx-auto h-10 w-10 text-accent" />
            <p className="mt-3 text-muted-foreground">
              لا توجد عناصر في المفضلة. تصفّح{' '}
              <Link to="/destinations" className="font-bold text-primary hover:text-accent">
                الوجهات السياحية
              </Link>{' '}
              وأضف ما يعجبك.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(favorites ?? []).map((f) => (
              <div key={f.id} className="overflow-hidden rounded-lg border border-border bg-card">
                {f.item_image && (
                  <img
                    src={f.item_image}
                    alt={f.item_name ?? ''}
                    className="aspect-[4/3] w-full object-cover"
                  />
                )}
                <div className="p-4">
                  <Badge variant="secondary">
                    {FAVORITE_TYPES[f.item_type] ?? f.item_type}
                  </Badge>
                  <h3 className="mt-2 font-extrabold text-primary">{f.item_name}</h3>
                  <div className="mt-3 flex gap-2">
                    {f.item_type === 'destination' && (
                      <Button asChild size="sm" variant="secondary" className="flex-1">
                        <Link to={`/destinations/${f.item_id}`}>التفاصيل</Link>
                      </Button>
                    )}
                    <Button
                      size="icon"
                      variant="destructive"
                      disabled={busy}
                      onClick={() => remove(f.id)}
                      aria-label="حذف"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

/** لوحة المستخدم: ملخّص النشاط */
export function UserDashboardPage() {
  const { status, user, role } = useAuth();
  const { data: trips } = useMyTrips();
  const { data: favorites } = useMyFavorites();
  const { data: reviews } = useMyReviews();

  if (status === 'anonymous') return <LoginGate title="لوحة المستخدم" />;

  const roleLabel =
    role === 'Admin' ? 'مسؤول النظام' : role === 'GovernorateManager' ? 'مدير محافظة' : 'سائح';

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">لوحة المستخدم</h1>
        <p className="mt-2 text-muted-foreground">
          مرحباً {(user?.name as string) || (user?.email as string) || 'زائر'} — دورك: {roleLabel}
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <StatisticsCard label="رحلاتي" value={(trips ?? []).length} icon={<MapIcon className="h-5 w-5" />} />
          <StatisticsCard label="المفضلة" value={(favorites ?? []).length} icon={<Heart className="h-5 w-5" />} />
          <StatisticsCard label="تقييماتي" value={(reviews ?? []).length} icon={<Star className="h-5 w-5" />} />
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <section>
            <h2 className="text-xl font-extrabold text-primary">أحدث رحلاتي</h2>
            <div className="mt-4 space-y-3">
              {(trips ?? []).slice(0, 4).map((t) => (
                <div key={t.id} className="rounded-lg border border-border bg-card p-4">
                  <p className="font-bold text-primary">{t.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t.start_date || 'بدون تاريخ'} — {t.end_date || 'بدون تاريخ'} · {t.status}
                  </p>
                </div>
              ))}
              {(trips ?? []).length === 0 && (
                <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  لا توجد رحلات بعد.{' '}
                  <Link to="/trips" className="font-bold text-primary hover:text-accent">
                    أنشئ رحلتك الأولى
                  </Link>
                </p>
              )}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-primary">تقييماتي</h2>
            <div className="mt-4 space-y-3">
              {(reviews ?? []).slice(0, 4).map((r) => (
                <div key={r.id}>
                  <ReviewCard review={r} />
                  <p className="mt-1 text-xs text-muted-foreground">
                    الحالة:{' '}
                    {r.status === 'approved'
                      ? 'معتمد'
                      : r.status === 'hidden'
                        ? 'مخفي'
                        : 'قيد المراجعة'}
                  </p>
                </div>
              ))}
              {(reviews ?? []).length === 0 && (
                <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  لم تكتب أي تقييم بعد.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

/** صفحة الملف الشخصي: إنشاء/تحديث فعلي في قاعدة البيانات */
export function ProfilePage() {
  const { status, user } = useAuth();
  const invalidate = useContentInvalidator();
  const { data: profile, isLoading } = useMyProfile();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [gender, setGender] = useState('');
  const [bio, setBio] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name ?? '');
      setPhone(profile.phone ?? '');
      setCity(profile.city ?? '');
      setGender(profile.gender ?? '');
      setBio(profile.bio ?? '');
    } else if (user) {
      setFullName((user.name as string) ?? '');
    }
  }, [profile, user]);

  const save = async () => {
    if (fullName.trim().length < 2) {
      toast.error('اكتب الاسم الكامل');
      return;
    }
    setBusy(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        gender: gender.trim(),
        bio: bio.trim(),
      };
      if (profile) {
        await api.updateItem('user_profiles', profile.id, payload);
      } else {
        await api.createItem('user_profiles', payload);
      }
      invalidate(['user_profiles']);
      toast.success('تم حفظ الملف الشخصي');
    } catch {
      toast.error('تعذّر حفظ الملف الشخصي');
    } finally {
      setBusy(false);
    }
  };

  if (status === 'anonymous') return <LoginGate title="الملف الشخصي" />;

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-md px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="flex items-center gap-2 text-3xl font-extrabold text-primary">
          <User className="h-7 w-7 text-accent" />
          الملف الشخصي
        </h1>
        <p className="mt-2 text-muted-foreground">
          البريد المسجّل: {(user?.email as string) || 'غير متوفر'}
        </p>

        {isLoading ? (
          <Skeleton className="mt-8 h-64 w-full" />
        ) : (
          <div className="mt-8 space-y-4 rounded-lg border border-border bg-card p-6">
            <div>
              <label className="text-sm font-semibold">الاسم الكامل</label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold">رقم الهاتف</label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-semibold">المدينة</label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} className="mt-1" />
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold">الجنس</label>
              <Input
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                placeholder="ذكر / أنثى"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-semibold">نبذة عنك</label>
              <Textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} className="mt-1" />
            </div>
            <Button onClick={save} disabled={busy} className="w-full">
              حفظ التغييرات
            </Button>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}