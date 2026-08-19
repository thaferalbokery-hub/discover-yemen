import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, ShieldAlert, Check, EyeOff } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import {
  api,
  DESTINATION_TYPES,
  EVENT_TYPES,
  FOOD_CATEGORIES,
  MARKET_TYPES,
  CLOTHING_CATEGORIES,
} from '@/lib/api';
import {
  useAllReviews,
  useClothing,
  useContentInvalidator,
  useDestinations,
  useEvents,
  useFoods,
  useGovernorates,
  useGuides,
  useHistoricalSites,
  useMarkets,
  useMuseums,
} from '@/hooks/useContentData';

type FieldDef = {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'governorate';
  options?: string[];
  required?: boolean;
};

type EntityDef = { entity: string; label: string; titleKey: string; fields: FieldDef[] };

const GOV_FIELD: FieldDef = {
  key: 'governorate_id',
  label: 'المحافظة',
  type: 'governorate',
  required: true,
};

const ENTITY_DEFS: Record<string, EntityDef> = {
  destinations: {
    entity: 'destinations',
    label: 'الوجهات',
    titleKey: 'name',
    fields: [
      { key: 'name', label: 'الاسم', type: 'text', required: true },
      { key: 'description', label: 'الوصف', type: 'textarea', required: true },
      GOV_FIELD,
      { key: 'destination_type', label: 'النوع', type: 'select', options: DESTINATION_TYPES },
      { key: 'main_image', label: 'رابط الصورة', type: 'text' },
      { key: 'latitude', label: 'خط العرض', type: 'number' },
      { key: 'longitude', label: 'خط الطول', type: 'number' },
    ],
  },
  historical_sites: {
    entity: 'historical_sites',
    label: 'المواقع التاريخية',
    titleKey: 'name',
    fields: [
      { key: 'name', label: 'الاسم', type: 'text', required: true },
      { key: 'description', label: 'الوصف', type: 'textarea', required: true },
      GOV_FIELD,
      { key: 'period', label: 'الحقبة', type: 'text' },
      { key: 'location', label: 'الموقع', type: 'text' },
      { key: 'image', label: 'رابط الصورة', type: 'text' },
    ],
  },
  museums: {
    entity: 'museums',
    label: 'المتاحف',
    titleKey: 'name',
    fields: [
      { key: 'name', label: 'الاسم', type: 'text', required: true },
      { key: 'description', label: 'الوصف', type: 'textarea', required: true },
      GOV_FIELD,
      { key: 'address', label: 'العنوان', type: 'text' },
      { key: 'opening_hours', label: 'ساعات العمل', type: 'text' },
      { key: 'phone', label: 'الهاتف', type: 'text' },
      { key: 'image', label: 'رابط الصورة', type: 'text' },
    ],
  },
  markets: {
    entity: 'markets',
    label: 'الأسواق',
    titleKey: 'name',
    fields: [
      { key: 'name', label: 'الاسم', type: 'text', required: true },
      { key: 'description', label: 'الوصف', type: 'textarea', required: true },
      GOV_FIELD,
      { key: 'market_type', label: 'نوع السوق', type: 'select', options: MARKET_TYPES },
      { key: 'location', label: 'الموقع', type: 'text' },
      { key: 'image', label: 'رابط الصورة', type: 'text' },
    ],
  },
  foods: {
    entity: 'foods',
    label: 'الأكلات',
    titleKey: 'name',
    fields: [
      { key: 'name', label: 'الاسم', type: 'text', required: true },
      { key: 'description', label: 'الوصف', type: 'textarea', required: true },
      GOV_FIELD,
      { key: 'category', label: 'التصنيف', type: 'select', options: FOOD_CATEGORIES },
      { key: 'cultural_info', label: 'معلومة ثقافية', type: 'textarea' },
      { key: 'image', label: 'رابط الصورة', type: 'text' },
    ],
  },
  clothing: {
    entity: 'clothing',
    label: 'الملابس',
    titleKey: 'name',
    fields: [
      { key: 'name', label: 'الاسم', type: 'text', required: true },
      { key: 'description', label: 'الوصف', type: 'textarea', required: true },
      GOV_FIELD,
      { key: 'gender_category', label: 'الفئة', type: 'select', options: CLOTHING_CATEGORIES },
      { key: 'cultural_significance', label: 'الدلالة الثقافية', type: 'textarea' },
      { key: 'image', label: 'رابط الصورة', type: 'text' },
    ],
  },
  events: {
    entity: 'events',
    label: 'الفعاليات',
    titleKey: 'name',
    fields: [
      { key: 'name', label: 'الاسم', type: 'text', required: true },
      { key: 'description', label: 'الوصف', type: 'textarea', required: true },
      GOV_FIELD,
      { key: 'event_type', label: 'النوع', type: 'select', options: EVENT_TYPES },
      { key: 'start_date', label: 'تاريخ البداية', type: 'date' },
      { key: 'end_date', label: 'تاريخ النهاية', type: 'date' },
      { key: 'location', label: 'المكان', type: 'text' },
      { key: 'image', label: 'رابط الصورة', type: 'text' },
    ],
  },
  guides: {
    entity: 'guides',
    label: 'المرشدون',
    titleKey: 'name',
    fields: [
      { key: 'name', label: 'الاسم', type: 'text', required: true },
      { key: 'biography', label: 'نبذة', type: 'textarea', required: true },
      GOV_FIELD,
      { key: 'languages', label: 'اللغات', type: 'text' },
      { key: 'experience_years', label: 'سنوات الخبرة', type: 'number' },
      { key: 'phone', label: 'الهاتف', type: 'text' },
      { key: 'profile_image', label: 'رابط الصورة', type: 'text' },
    ],
  },
};

type Row = Record<string, unknown> & { id: number; governorate_id?: number };

/** لوحة تحكم المحتوى مع صلاحيات على مستوى الصف */
export default function AdminPanel() {
  const { status, isAdmin, isManager, managedGovernorateId, login } = useAuth();
  const invalidate = useContentInvalidator();

  const { data: governorates } = useGovernorates();
  const destinations = useDestinations();
  const sites = useHistoricalSites();
  const museums = useMuseums();
  const markets = useMarkets();
  const foods = useFoods();
  const clothing = useClothing();
  const events = useEvents();
  const guides = useGuides();
  const reviews = useAllReviews();

  const [dialogEntity, setDialogEntity] = useState<string | null>(null);
  const [editingRow, setEditingRow] = useState<Row | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const dataMap = useMemo<Record<string, Row[]>>(
    () => ({
      destinations: (destinations.data ?? []) as unknown as Row[],
      historical_sites: (sites.data ?? []) as unknown as Row[],
      museums: (museums.data ?? []) as unknown as Row[],
      markets: (markets.data ?? []) as unknown as Row[],
      foods: (foods.data ?? []) as unknown as Row[],
      clothing: (clothing.data ?? []) as unknown as Row[],
      events: (events.data ?? []) as unknown as Row[],
      guides: (guides.data ?? []) as unknown as Row[],
    }),
    [
      destinations.data,
      sites.data,
      museums.data,
      markets.data,
      foods.data,
      clothing.data,
      events.data,
      guides.data,
    ],
  );

  const govMap = useMemo(() => {
    const map = new Map<number, string>();
    (governorates ?? []).forEach((g) => map.set(g.id, g.name));
    return map;
  }, [governorates]);

  const visibleRows = (entity: string): Row[] => {
    const rows = dataMap[entity] ?? [];
    if (isAdmin) return rows;
    if (isManager && managedGovernorateId !== null) {
      return rows.filter((r) => r.governorate_id === managedGovernorateId);
    }
    return [];
  };

  const canEditRow = (row: Row) => {
    if (isAdmin) return true;
    return isManager && managedGovernorateId !== null && row.governorate_id === managedGovernorateId;
  };

  const openCreate = (entity: string) => {
    const initial: Record<string, string> = {};
    ENTITY_DEFS[entity].fields.forEach((f) => {
      initial[f.key] =
        f.type === 'governorate' && isManager && managedGovernorateId !== null
          ? String(managedGovernorateId)
          : '';
    });
    setForm(initial);
    setEditingRow(null);
    setDialogEntity(entity);
  };

  const openEdit = (entity: string, row: Row) => {
    if (!canEditRow(row)) {
      toast.error('لا تملك صلاحية تعديل محتوى محافظة أخرى');
      return;
    }
    const initial: Record<string, string> = {};
    ENTITY_DEFS[entity].fields.forEach((f) => {
      const value = row[f.key];
      initial[f.key] = value === null || value === undefined ? '' : String(value);
    });
    setForm(initial);
    setEditingRow(row);
    setDialogEntity(entity);
  };

  const submit = async () => {
    if (!dialogEntity) return;
    const def = ENTITY_DEFS[dialogEntity];

    for (const field of def.fields) {
      if (field.required && (form[field.key] ?? '').trim().length === 0) {
        toast.error(`الحقل «${field.label}» مطلوب`);
        return;
      }
    }

    if (
      isManager &&
      managedGovernorateId !== null &&
      Number(form.governorate_id) !== managedGovernorateId
    ) {
      toast.error('يمكنك إضافة أو تعديل محتوى محافظتك فقط');
      return;
    }

    const payload: Record<string, unknown> = { is_active: true };
    def.fields.forEach((f) => {
      const raw = (form[f.key] ?? '').trim();
      if (raw.length === 0) return;
      payload[f.key] = f.type === 'number' || f.type === 'governorate' ? Number(raw) : raw;
    });

    setBusy(true);
    try {
      if (editingRow) {
        await api.updateItem(def.entity, editingRow.id, payload);
        toast.success('تم تحديث العنصر');
      } else {
        await api.createItem(def.entity, payload);
        toast.success('تمت إضافة العنصر');
      }
      invalidate([def.entity, 'all-content']);
      setDialogEntity(null);
      setEditingRow(null);
    } catch {
      toast.error('تعذّر تنفيذ العملية');
    } finally {
      setBusy(false);
    }
  };

  const removeRow = async (entity: string, row: Row) => {
    if (!canEditRow(row)) {
      toast.error('لا تملك صلاحية حذف محتوى محافظة أخرى');
      return;
    }
    setBusy(true);
    try {
      await api.deleteItem(entity, row.id);
      invalidate([entity, 'all-content']);
      toast.success('تم حذف العنصر');
    } catch {
      toast.error('تعذّر الحذف');
    } finally {
      setBusy(false);
    }
  };

  const setReviewStatus = async (id: number, newStatus: string) => {
    setBusy(true);
    try {
      await api.updateItem('reviews', id, { status: newStatus });
      invalidate(['reviews']);
      toast.success('تم تحديث حالة التقييم');
    } catch {
      toast.error('تعذّر تحديث التقييم');
    } finally {
      setBusy(false);
    }
  };

  const removeReview = async (id: number) => {
    setBusy(true);
    try {
      await api.deleteItem('reviews', id);
      invalidate(['reviews']);
      toast.success('تم حذف التقييم');
    } catch {
      toast.error('تعذّر حذف التقييم');
    } finally {
      setBusy(false);
    }
  };

  if (status === 'loading') {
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

  if (status === 'anonymous') {
    return (
      <div className="min-h-screen bg-background" dir="rtl">
        <Header />
        <div className="mx-auto max-w-screen-md px-4 py-24 text-center">
          <ShieldAlert className="mx-auto h-12 w-12 text-accent" />
          <h1 className="mt-4 text-2xl font-extrabold text-primary">لوحة التحكم</h1>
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
          <p className="mt-2 text-muted-foreground">
            هذه الصفحة مخصصة لمسؤول النظام ومديري المحافظات. دورك الحالي: سائح.
          </p>
        </div>
        <Footer />
      </div>
    );
  }

  const reviewsScope = (reviews.data ?? []).filter((r) => {
    if (isAdmin) return true;
    if (isManager && managedGovernorateId !== null) {
      const dest = (destinations.data ?? []).find((d) => d.id === r.destination_id);
      return dest?.governorate_id === managedGovernorateId;
    }
    return false;
  });

  const entityKeys = Object.keys(ENTITY_DEFS);
  const activeDef = dialogEntity ? ENTITY_DEFS[dialogEntity] : null;

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">لوحة التحكم</h1>
        <p className="mt-2 text-muted-foreground">
          {isAdmin
            ? 'مسؤول النظام — صلاحية كاملة على كل المحتوى'
            : `مدير محافظة ${managedGovernorateId !== null ? (govMap.get(managedGovernorateId) ?? '') : ''} — صلاحية على محافظتك فقط`}
        </p>

        <Tabs defaultValue="destinations" className="mt-8">
          <TabsList className="flex h-auto flex-wrap justify-start gap-1">
            {entityKeys.map((key) => (
              <TabsTrigger key={key} value={key} className="text-xs sm:text-sm">
                {ENTITY_DEFS[key].label}
              </TabsTrigger>
            ))}
            <TabsTrigger value="reviews" className="text-xs sm:text-sm">
              التقييمات ({reviewsScope.length})
            </TabsTrigger>
          </TabsList>

          {entityKeys.map((key) => {
            const def = ENTITY_DEFS[key];
            const rows = visibleRows(key);
            return (
              <TabsContent key={key} value={key} className="mt-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-extrabold text-primary">
                    {def.label} ({rows.length})
                  </h2>
                  <Button size="sm" onClick={() => openCreate(key)}>
                    <Plus className="ml-1 h-4 w-4" />
                    إضافة جديد
                  </Button>
                </div>

                <div className="space-y-3">
                  {rows.map((row) => (
                    <div
                      key={row.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-primary">{String(row[def.titleKey] ?? '')}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {govMap.get(Number(row.governorate_id)) ?? 'بدون محافظة'} · رقم #{row.id}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={busy}
                          onClick={() => openEdit(key, row)}
                        >
                          <Pencil className="ml-1 h-4 w-4" />
                          تعديل
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={busy}
                          onClick={() => removeRow(key, row)}
                        >
                          <Trash2 className="ml-1 h-4 w-4" />
                          حذف
                        </Button>
                      </div>
                    </div>
                  ))}
                  {rows.length === 0 && (
                    <p className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                      لا توجد عناصر في نطاق صلاحيتك لهذا القسم.
                    </p>
                  )}
                </div>
              </TabsContent>
            );
          })}

          <TabsContent value="reviews" className="mt-6">
            <h2 className="mb-4 text-xl font-extrabold text-primary">مراجعة التقييمات</h2>
            <div className="space-y-3">
              {reviewsScope.map((r) => (
                <div key={r.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-primary">
                        {r.user_name || 'زائر'} · {r.rating} / 5
                      </p>
                      <p className="text-xs text-muted-foreground">عن: {r.destination_name}</p>
                    </div>
                    <Badge
                      variant={r.status === 'approved' ? 'default' : 'secondary'}
                      className={r.status === 'approved' ? 'bg-accent text-accent-foreground' : ''}
                    >
                      {r.status === 'approved'
                        ? 'معتمد'
                        : r.status === 'hidden'
                          ? 'مخفي'
                          : 'قيد المراجعة'}
                    </Badge>
                  </div>
                  {r.comment && <p className="mt-2 text-sm leading-relaxed">{r.comment}</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() => setReviewStatus(r.id, 'approved')}
                    >
                      <Check className="ml-1 h-4 w-4" />
                      اعتماد
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() => setReviewStatus(r.id, 'hidden')}
                    >
                      <EyeOff className="ml-1 h-4 w-4" />
                      إخفاء
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={busy}
                      onClick={() => removeReview(r.id)}
                    >
                      <Trash2 className="ml-1 h-4 w-4" />
                      حذف
                    </Button>
                  </div>
                </div>
              ))}
              {reviewsScope.length === 0 && (
                <p className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                  لا توجد تقييمات في نطاق صلاحيتك.
                </p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog
        open={dialogEntity !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDialogEntity(null);
            setEditingRow(null);
          }
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>
              {editingRow ? 'تعديل' : 'إضافة'} — {activeDef?.label}
            </DialogTitle>
          </DialogHeader>

          {activeDef && (
            <div className="space-y-3">
              {activeDef.fields.map((field) => (
                <div key={field.key}>
                  <label className="text-sm font-semibold">
                    {field.label}
                    {field.required && <span className="text-destructive"> *</span>}
                  </label>

                  {field.type === 'textarea' && (
                    <Textarea
                      value={form[field.key] ?? ''}
                      onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                      rows={3}
                      className="mt-1"
                    />
                  )}

                  {(field.type === 'text' || field.type === 'number' || field.type === 'date') && (
                    <Input
                      type={field.type === 'text' ? 'text' : field.type}
                      value={form[field.key] ?? ''}
                      onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                      className="mt-1"
                    />
                  )}

                  {field.type === 'select' && (
                    <Select
                      value={form[field.key] ?? ''}
                      onValueChange={(v) => setForm({ ...form, [field.key]: v })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="اختر" />
                      </SelectTrigger>
                      <SelectContent>
                        {(field.options ?? []).map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}

                  {field.type === 'governorate' && (
                    <Select
                      value={form[field.key] ?? ''}
                      onValueChange={(v) => setForm({ ...form, [field.key]: v })}
                      disabled={isManager}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="اختر المحافظة" />
                      </SelectTrigger>
                      <SelectContent>
                        {(governorates ?? [])
                          .filter((g) =>
                            isManager && managedGovernorateId !== null
                              ? g.id === managedGovernorateId
                              : true,
                          )
                          .map((g) => (
                            <SelectItem key={g.id} value={String(g.id)}>
                              {g.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              ))}

              <Button onClick={submit} disabled={busy} className="w-full">
                {editingRow ? 'حفظ التعديلات' : 'إضافة العنصر'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}