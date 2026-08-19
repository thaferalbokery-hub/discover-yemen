import { createClient } from '@metagptx/web-sdk';

export const client = createClient();

export type Governorate = {
  id: number;
  name: string;
  description: string;
  region?: string;
  cover_image?: string;
  latitude?: number;
  longitude?: number;
  is_active?: boolean;
};

export type Destination = {
  id: number;
  name: string;
  description: string;
  governorate_id: number;
  destination_type?: string;
  latitude?: number;
  longitude?: number;
  main_image?: string;
  gallery?: string;
  is_featured?: boolean;
  is_active?: boolean;
};

export type HistoricalSite = {
  id: number;
  name: string;
  description: string;
  governorate_id: number;
  period?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  image?: string;
  is_active?: boolean;
};

export type Museum = {
  id: number;
  name: string;
  description: string;
  governorate_id: number;
  address?: string;
  image?: string;
  opening_hours?: string;
  phone?: string;
  email?: string;
  latitude?: number;
  longitude?: number;
  is_active?: boolean;
};

export type Market = {
  id: number;
  name: string;
  description: string;
  governorate_id: number;
  market_type?: string;
  location?: string;
  image?: string;
  latitude?: number;
  longitude?: number;
  is_active?: boolean;
};

export type Food = {
  id: number;
  name: string;
  description: string;
  governorate_id: number;
  category?: string;
  cultural_info?: string;
  image?: string;
  is_active?: boolean;
};

export type Clothing = {
  id: number;
  name: string;
  description: string;
  governorate_id: number;
  gender_category?: string;
  cultural_significance?: string;
  image?: string;
  is_active?: boolean;
};

export type EventItem = {
  id: number;
  name: string;
  description: string;
  governorate_id: number;
  event_type?: string;
  start_date?: string;
  end_date?: string;
  location?: string;
  image?: string;
  is_active?: boolean;
};

export type Guide = {
  id: number;
  name: string;
  biography: string;
  governorate_id: number;
  languages?: string;
  experience_years?: number;
  phone?: string;
  email?: string;
  profile_image?: string;
  rating?: number;
  is_available?: boolean;
  is_active?: boolean;
};

export type Advertisement = {
  id: number;
  title: string;
  description: string;
  image?: string;
  governorate_id?: number;
  start_date?: string;
  end_date?: string;
  is_active?: boolean;
};

export type AppRole = {
  id: number;
  user_email: string;
  role: 'Admin' | 'GovernorateManager' | 'Tourist';
  governorate_id?: number;
  is_active?: boolean;
};

export type UserProfile = {
  id: number;
  user_id?: string;
  full_name: string;
  phone?: string;
  city?: string;
  gender?: string;
  bio?: string;
  avatar?: string;
};

export type Trip = {
  id: number;
  user_id?: string;
  name: string;
  start_date?: string;
  end_date?: string;
  notes?: string;
  status?: string;
};

export type TripItem = {
  id: number;
  trip_id: number;
  destination_id: number;
  destination_name?: string;
  destination_image?: string;
  visit_date?: string;
  notes?: string;
  order_index?: number;
};

export type Favorite = {
  id: number;
  item_type: string;
  item_id: number;
  item_name?: string;
  item_image?: string;
  governorate_id?: number;
};

export type Review = {
  id: number;
  user_id?: string;
  user_name?: string;
  destination_id: number;
  destination_name?: string;
  rating: number;
  comment?: string;
  status?: string;
  created_at?: string;
};

type QueryArgs = {
  query?: Record<string, unknown>;
  sort?: string;
  limit?: number;
  skip?: number;
  fields?: string[];
};

/** استعلام على بيانات عامة (المحتوى السياحي) */
async function queryPublic<T>(entity: string, args: QueryArgs = {}): Promise<T[]> {
  const response = await (client.entities as Record<string, any>)[entity].query({
    query: args.query ?? {},
    sort: args.sort,
    limit: args.limit ?? 200,
    skip: args.skip ?? 0,
    fields: args.fields,
  });
  return (response?.data?.items ?? []) as T[];
}

/** استعلام على بيانات المستخدم الحالي فقط (تصفية على مستوى الصف من الخادم) */
async function queryMine<T>(entity: string, args: QueryArgs = {}): Promise<T[]> {
  const response = await (client.entities as Record<string, any>)[entity].query({
    query: args.query ?? {},
    sort: args.sort,
    limit: args.limit ?? 200,
    skip: args.skip ?? 0,
    fields: args.fields,
  });
  return (response?.data?.items ?? []) as T[];
}

/** استعلام على بيانات كل المستخدمين لجدول خاص (مستخدم للتقييمات المعتمدة والتقارير) */
async function queryAll<T>(entity: string, args: QueryArgs = {}): Promise<T[]> {
  const response = await (client.entities as Record<string, any>)[entity].queryAll({
    query: args.query ?? {},
    sort: args.sort,
    limit: args.limit ?? 500,
    skip: args.skip ?? 0,
    fields: args.fields,
  });
  return (response?.data?.items ?? []) as T[];
}

async function createItem<T>(entity: string, data: Record<string, unknown>): Promise<T> {
  const response = await (client.entities as Record<string, any>)[entity].create({ data });
  return response?.data as T;
}

async function updateItem<T>(
  entity: string,
  id: number | string,
  data: Record<string, unknown>,
): Promise<T> {
  const response = await (client.entities as Record<string, any>)[entity].update({
    id: String(id),
    data,
  });
  return response?.data as T;
}

async function deleteItem(entity: string, id: number | string): Promise<void> {
  await (client.entities as Record<string, any>)[entity].delete({ id: String(id) });
}

export const api = {
  queryPublic,
  queryMine,
  queryAll,
  createItem,
  updateItem,
  deleteItem,
};

/** أنواع الوجهات المستخدمة في التصفية والنماذج */
export const DESTINATION_TYPES = [
  'تاريخية',
  'طبيعية',
  'ثقافية',
  'أثرية',
  'تراثية',
  'مغامرات',
  'عائلية',
];

export const FOOD_CATEGORIES = ['أطباق رئيسية', 'أكلات شعبية', 'حلويات', 'مشروبات', 'خبز'];

export const EVENT_TYPES = ['ثقافية', 'تراثية', 'مهرجان', 'معرض', 'سياحية', 'تقليدية'];

export const MARKET_TYPES = ['سوق شعبي', 'سوق حرف', 'سوق توابل', 'سوق أسبوعي', 'سوق سمك'];

export const CLOTHING_CATEGORIES = ['رجالي', 'نسائي', 'أطفال', 'مشترك'];

export const FAVORITE_TYPES: Record<string, string> = {
  destination: 'وجهة سياحية',
  historical_site: 'موقع تاريخي',
  museum: 'متحف',
  market: 'سوق شعبي',
  food: 'أكلة يمنية',
};