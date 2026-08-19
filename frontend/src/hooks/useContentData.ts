import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  api,
  type Advertisement,
  type Clothing,
  type Destination,
  type EventItem,
  type Food,
  type Governorate,
  type Guide,
  type HistoricalSite,
  type Market,
  type Museum,
  type Review,
  type Trip,
  type TripItem,
  type Favorite,
  type UserProfile,
} from '@/lib/api';

const STALE = 60 * 1000;

/** المحافظات النشطة */
export function useGovernorates() {
  return useQuery({
    queryKey: ['governorates'],
    staleTime: STALE,
    queryFn: () =>
      api.queryPublic<Governorate>('governorates', {
        query: { is_active: true },
        sort: 'id',
      }),
  });
}

/** خريطة معرف المحافظة إلى اسمها */
export function useGovernorateMap() {
  const { data } = useGovernorates();
  const map = new Map<number, Governorate>();
  (data ?? []).forEach((g) => map.set(g.id, g));
  return map;
}

type ContentEntity =
  | 'destinations'
  | 'historical_sites'
  | 'museums'
  | 'markets'
  | 'foods'
  | 'clothing'
  | 'events'
  | 'advertisements'
  | 'guides';

/** استعلام عام لأي جدول محتوى، مع دعم تصفية إضافية */
function useContent<T>(entity: ContentEntity, extraQuery: Record<string, unknown> = {}, sort = 'id') {
  return useQuery({
    queryKey: [entity, extraQuery],
    staleTime: STALE,
    queryFn: () =>
      api.queryPublic<T>(entity, {
        query: { is_active: true, ...extraQuery },
        sort,
      }),
  });
}

export const useDestinations = (q: Record<string, unknown> = {}) =>
  useContent<Destination>('destinations', q);
export const useHistoricalSites = (q: Record<string, unknown> = {}) =>
  useContent<HistoricalSite>('historical_sites', q);
export const useMuseums = (q: Record<string, unknown> = {}) => useContent<Museum>('museums', q);
export const useMarkets = (q: Record<string, unknown> = {}) => useContent<Market>('markets', q);
export const useFoods = (q: Record<string, unknown> = {}) => useContent<Food>('foods', q);
export const useClothing = (q: Record<string, unknown> = {}) => useContent<Clothing>('clothing', q);
export const useEvents = (q: Record<string, unknown> = {}) =>
  useContent<EventItem>('events', q, 'start_date');
export const useGuides = (q: Record<string, unknown> = {}) => useContent<Guide>('guides', q);

/** الإعلانات النشطة ضمن الفترة الزمنية الحالية */
export function useActiveAdvertisements() {
  return useQuery({
    queryKey: ['advertisements', 'active'],
    staleTime: STALE,
    queryFn: async () => {
      const items = await api.queryPublic<Advertisement>('advertisements', {
        query: { is_active: true },
        sort: 'id',
      });
      const today = new Date().toISOString().slice(0, 10);
      return items.filter((ad) => {
        const startOk = !ad.start_date || ad.start_date <= today;
        const endOk = !ad.end_date || ad.end_date >= today;
        return startOk && endOk;
      });
    },
  });
}

/** الفعاليات القادمة أو الجارية */
export function useUpcomingEvents() {
  return useQuery({
    queryKey: ['events', 'upcoming'],
    staleTime: STALE,
    queryFn: async () => {
      const items = await api.queryPublic<EventItem>('events', {
        query: { is_active: true },
        sort: 'start_date',
      });
      const today = new Date().toISOString().slice(0, 10);
      return items.filter((e) => !e.end_date || e.end_date >= today);
    },
  });
}

/** كل الجداول العامة مجتمعة (للبحث الشامل والتقارير) */
export function useAllContent() {
  return useQuery({
    queryKey: ['all-content'],
    staleTime: STALE,
    queryFn: async () => {
      const [
        governorates,
        destinations,
        historicalSites,
        museums,
        markets,
        foods,
        clothing,
        events,
        guides,
        advertisements,
      ] = await Promise.all([
        api.queryPublic<Governorate>('governorates', { sort: 'id' }),
        api.queryPublic<Destination>('destinations', { sort: 'id' }),
        api.queryPublic<HistoricalSite>('historical_sites', { sort: 'id' }),
        api.queryPublic<Museum>('museums', { sort: 'id' }),
        api.queryPublic<Market>('markets', { sort: 'id' }),
        api.queryPublic<Food>('foods', { sort: 'id' }),
        api.queryPublic<Clothing>('clothing', { sort: 'id' }),
        api.queryPublic<EventItem>('events', { sort: 'id' }),
        api.queryPublic<Guide>('guides', { sort: 'id' }),
        api.queryPublic<Advertisement>('advertisements', { sort: 'id' }),
      ]);
      return {
        governorates,
        destinations,
        historicalSites,
        museums,
        markets,
        foods,
        clothing,
        events,
        guides,
        advertisements,
      };
    },
  });
}

/** التقييمات المعتمدة لوجهة محددة */
export function useApprovedReviews(destinationId?: number) {
  return useQuery({
    queryKey: ['reviews', 'approved', destinationId ?? 'all'],
    staleTime: 15 * 1000,
    queryFn: () =>
      api.queryAll<Review>('reviews', {
        query: destinationId
          ? { destination_id: destinationId, status: 'approved' }
          : { status: 'approved' },
        sort: '-id',
      }),
  });
}

/** كل التقييمات (للمسؤول ومدير المحافظة) */
export function useAllReviews() {
  return useQuery({
    queryKey: ['reviews', 'all'],
    staleTime: 15 * 1000,
    queryFn: () => api.queryAll<Review>('reviews', { sort: '-id' }),
  });
}

/** تقييمات المستخدم الحالي */
export function useMyReviews() {
  return useQuery({
    queryKey: ['reviews', 'mine'],
    staleTime: 15 * 1000,
    queryFn: () => api.queryMine<Review>('reviews', { sort: '-id' }),
  });
}

/** رحلات المستخدم الحالي */
export function useMyTrips() {
  return useQuery({
    queryKey: ['trips', 'mine'],
    staleTime: 10 * 1000,
    queryFn: () => api.queryMine<Trip>('trips', { sort: '-id' }),
  });
}

/** عناصر رحلة محددة */
export function useTripItems(tripId?: number) {
  return useQuery({
    queryKey: ['trip_items', tripId ?? 0],
    enabled: Boolean(tripId),
    staleTime: 5 * 1000,
    queryFn: () =>
      api.queryMine<TripItem>('trip_items', {
        query: { trip_id: tripId },
        sort: 'order_index',
      }),
  });
}

/** مفضلة المستخدم الحالي */
export function useMyFavorites() {
  return useQuery({
    queryKey: ['favorites', 'mine'],
    staleTime: 5 * 1000,
    queryFn: () => api.queryMine<Favorite>('favorites', { sort: '-id' }),
  });
}

/** الملف الشخصي للمستخدم الحالي */
export function useMyProfile() {
  return useQuery({
    queryKey: ['user_profiles', 'mine'],
    staleTime: 10 * 1000,
    queryFn: async () => {
      const rows = await api.queryMine<UserProfile>('user_profiles', { limit: 1 });
      return rows.length > 0 ? rows[0] : null;
    },
  });
}

/** أدوات تحديث الكاش بعد عمليات الكتابة */
export function useContentInvalidator() {
  const queryClient = useQueryClient();
  return (keys: string[]) => {
    keys.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
  };
}