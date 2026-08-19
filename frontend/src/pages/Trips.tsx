import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Plus, Trash2, Map as MapIcon } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { api, type TripItem } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useContentInvalidator, useMyTrips, useTripItems } from '@/hooks/useContentData';

/** صفحة «رحلتي»: إنشاء رحلات وإدارة عناصرها فعلياً في قاعدة البيانات */
export default function TripsPage() {
  const { status, login } = useAuth();
  const invalidate = useContentInvalidator();
  const { data: trips, isLoading } = useMyTrips();

  const [activeTripId, setActiveTripId] = useState<number | null>(null);
  const { data: items } = useTripItems(activeTripId ?? undefined);

  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (activeTripId === null && (trips ?? []).length > 0) {
      setActiveTripId((trips ?? [])[0].id);
    }
  }, [trips, activeTripId]);

  const createTrip = async () => {
    if (name.trim().length < 2) {
      toast.error('اكتب اسماً للرحلة');
      return;
    }
    setBusy(true);
    try {
      await api.createItem('trips', {
        name: name.trim(),
        start_date: startDate || null,
        end_date: endDate || null,
        notes: notes.trim(),
        status: 'مخططة',
      });
      setName('');
      setStartDate('');
      setEndDate('');
      setNotes('');
      invalidate(['trips']);
      toast.success('تم إنشاء الرحلة');
    } catch {
      toast.error('تعذّر إنشاء الرحلة');
    } finally {
      setBusy(false);
    }
  };

  const deleteTrip = async (id: number) => {
    setBusy(true);
    try {
      const tripItems = await api.queryMine<TripItem>('trip_items', { query: { trip_id: id } });
      await Promise.all(tripItems.map((it) => api.deleteItem('trip_items', it.id)));
      await api.deleteItem('trips', id);
      if (activeTripId === id) setActiveTripId(null);
      invalidate(['trips', 'trip_items']);
      toast.success('تم حذف الرحلة');
    } catch {
      toast.error('تعذّر حذف الرحلة');
    } finally {
      setBusy(false);
    }
  };

  const removeItem = async (itemId: number) => {
    setBusy(true);
    try {
      await api.deleteItem('trip_items', itemId);
      invalidate(['trip_items']);
      toast.success('تم حذف الوجهة من الرحلة');
    } catch {
      toast.error('تعذّر حذف الوجهة');
    } finally {
      setBusy(false);
    }
  };

  const moveItem = async (index: number, direction: -1 | 1) => {
    const list = [...(items ?? [])];
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    setBusy(true);
    try {
      const a = list[index];
      const b = list[target];
      await api.updateItem('trip_items', a.id, { order_index: target + 1 });
      await api.updateItem('trip_items', b.id, { order_index: index + 1 });
      invalidate(['trip_items']);
    } catch {
      toast.error('تعذّر إعادة الترتيب');
    } finally {
      setBusy(false);
    }
  };

  if (status === 'anonymous') {
    return (
      <div className="min-h-screen bg-background" dir="rtl">
        <Header />
        <div className="mx-auto max-w-screen-md px-4 py-24 text-center">
          <h1 className="text-2xl font-extrabold text-primary">رحلتي</h1>
          <p className="mt-3 text-muted-foreground">
            سجّل الدخول لإنشاء رحلاتك وإضافة الوجهات السياحية إليها.
          </p>
          <Button onClick={login} className="mt-6">
            تسجيل الدخول
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">رحلتي</h1>
        <p className="mt-2 text-muted-foreground">خطّط رحلاتك ورتّب وجهاتك حسب الأولوية</p>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* إنشاء رحلة */}
          <div className="rounded-lg border border-border bg-card p-5">
            <h2 className="font-bold text-primary">إنشاء رحلة جديدة</h2>
            <div className="mt-4 space-y-3">
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم الرحلة" />
              <div>
                <label className="text-xs text-muted-foreground">تاريخ البداية</label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">تاريخ النهاية</label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ملاحظات (اختياري)"
                rows={3}
              />
              <Button onClick={createTrip} disabled={busy} className="w-full">
                <Plus className="ml-1 h-4 w-4" />
                إنشاء الرحلة
              </Button>
            </div>
          </div>

          {/* قائمة الرحلات وعناصرها */}
          <div className="lg:col-span-2">
            {isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : (trips ?? []).length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-12 text-center">
                <MapIcon className="mx-auto h-10 w-10 text-accent" />
                <p className="mt-3 text-muted-foreground">
                  لا توجد رحلات بعد. أنشئ رحلة ثم أضف إليها الوجهات من{' '}
                  <Link to="/destinations" className="font-bold text-primary hover:text-accent">
                    صفحة الوجهات
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  {(trips ?? []).map((t) => (
                    <Button
                      key={t.id}
                      size="sm"
                      variant={activeTripId === t.id ? 'default' : 'secondary'}
                      onClick={() => setActiveTripId(t.id)}
                    >
                      {t.name}
                    </Button>
                  ))}
                </div>

                {activeTripId !== null && (
                  <div className="mt-6 rounded-lg border border-border bg-card p-5">
                    {(() => {
                      const trip = (trips ?? []).find((t) => t.id === activeTripId);
                      if (!trip) return null;
                      return (
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h2 className="text-lg font-extrabold text-primary">{trip.name}</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {trip.start_date || 'بدون تاريخ'} — {trip.end_date || 'بدون تاريخ'}
                            </p>
                            {trip.notes && (
                              <p className="mt-2 text-sm text-muted-foreground">{trip.notes}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary">{(items ?? []).length} وجهة</Badge>
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={busy}
                              onClick={() => deleteTrip(trip.id)}
                            >
                              <Trash2 className="ml-1 h-4 w-4" />
                              حذف الرحلة
                            </Button>
                          </div>
                        </div>
                      );
                    })()}

                    <div className="mt-6 space-y-3">
                      {(items ?? []).map((item, index) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 rounded-lg border border-border p-3"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                            {index + 1}
                          </span>
                          {item.destination_image && (
                            <img
                              src={item.destination_image}
                              alt={item.destination_name ?? ''}
                              className="h-14 w-20 shrink-0 rounded object-cover"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-bold text-primary">
                              {item.destination_name}
                            </p>
                            <Link
                              to={`/destinations/${item.destination_id}`}
                              className="text-xs text-muted-foreground hover:text-accent"
                            >
                              عرض تفاصيل الوجهة
                            </Link>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <Button
                              size="icon"
                              variant="secondary"
                              disabled={busy || index === 0}
                              onClick={() => moveItem(index, -1)}
                              aria-label="تحريك للأعلى"
                            >
                              <ArrowUp className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="secondary"
                              disabled={busy || index === (items ?? []).length - 1}
                              onClick={() => moveItem(index, 1)}
                              aria-label="تحريك للأسفل"
                            >
                              <ArrowDown className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="destructive"
                              disabled={busy}
                              onClick={() => removeItem(item.id)}
                              aria-label="حذف"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}

                      {(items ?? []).length === 0 && (
                        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                          لا توجد وجهات في هذه الرحلة. أضف وجهات من{' '}
                          <Link to="/destinations" className="font-bold text-primary hover:text-accent">
                            صفحة الوجهات
                          </Link>
                          .
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}