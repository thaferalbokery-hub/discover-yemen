import { Link } from 'react-router-dom';
import { MapPin, Star, CalendarDays, Clock, Languages, Phone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type {
  Advertisement,
  Clothing,
  Destination,
  EventItem,
  Food,
  Governorate,
  Guide,
  HistoricalSite,
  Market,
  Museum,
  Review,
} from '@/lib/api';

const FALLBACK_IMAGE =
  'https://mgx-backend-cdn.metadl.com/generate/images/1505287/2026-08-19/uy6el2qcakcq/hero-yemen-shibam-sunset.png';

function CardImage({ src, alt, ratio = 'aspect-[4/3]' }: { src?: string; alt: string; ratio?: string }) {
  return (
    <div className={`${ratio} w-full overflow-hidden bg-secondary`}>
      <img
        src={src && src.length > 0 ? src : FALLBACK_IMAGE}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
      />
    </div>
  );
}

/** بطاقة محافظة */
export function GovernorateCard({
  governorate,
  destinationsCount,
}: {
  governorate: Governorate;
  destinationsCount: number;
}) {
  return (
    <Card className="card-hover overflow-hidden border-border">
      <CardImage src={governorate.cover_image} alt={governorate.name} />
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-extrabold text-primary">{governorate.name}</h3>
          {governorate.region && <Badge variant="secondary">{governorate.region}</Badge>}
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{governorate.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm font-semibold text-accent">{destinationsCount} وجهة سياحية</span>
          <Button asChild size="sm">
            <Link to={`/governorates/${governorate.id}`}>عرض التفاصيل</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

/** بطاقة وجهة سياحية */
export function DestinationCard({
  destination,
  governorateName,
}: {
  destination: Destination;
  governorateName?: string;
}) {
  return (
    <Card className="card-hover overflow-hidden border-border">
      <div className="relative">
        <CardImage src={destination.main_image} alt={destination.name} />
        {destination.destination_type && (
          <Badge className="absolute right-3 top-3 bg-accent text-accent-foreground">
            {destination.destination_type}
          </Badge>
        )}
      </div>
      <CardContent className="p-5">
        <h3 className="text-lg font-extrabold text-primary">{destination.name}</h3>
        {governorateName && (
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 text-accent" />
            {governorateName}
          </p>
        )}
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{destination.description}</p>
        <Button asChild size="sm" variant="secondary" className="mt-4 w-full">
          <Link to={`/destinations/${destination.id}`}>التفاصيل</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

/** بطاقة موقع تاريخي */
export function HistoricalSiteCard({
  site,
  governorateName,
}: {
  site: HistoricalSite;
  governorateName?: string;
}) {
  return (
    <Card className="card-hover overflow-hidden border-border">
      <CardImage src={site.image} alt={site.name} />
      <CardContent className="p-5">
        <h3 className="text-base font-extrabold text-primary">{site.name}</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {site.period && <Badge variant="outline">{site.period}</Badge>}
          {governorateName && <Badge variant="secondary">{governorateName}</Badge>}
        </div>
        <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{site.description}</p>
        {site.location && (
          <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 text-accent" />
            {site.location}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

/** بطاقة متحف */
export function MuseumCard({
  museum,
  governorateName,
}: {
  museum: Museum;
  governorateName?: string;
}) {
  return (
    <Card className="card-hover overflow-hidden border-border">
      <CardImage src={museum.image} alt={museum.name} />
      <CardContent className="p-5">
        <h3 className="text-base font-extrabold text-primary">{museum.name}</h3>
        {governorateName && <Badge variant="secondary" className="mt-2">{governorateName}</Badge>}
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{museum.description}</p>
        <div className="mt-3 space-y-1 text-xs text-muted-foreground">
          {museum.opening_hours && (
            <p className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-accent" />
              {museum.opening_hours}
            </p>
          )}
          {museum.phone && (
            <p className="flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 text-accent" />
              {museum.phone}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/** بطاقة سوق شعبي */
export function MarketCard({
  market,
  governorateName,
}: {
  market: Market;
  governorateName?: string;
}) {
  return (
    <Card className="card-hover overflow-hidden border-border">
      <CardImage src={market.image} alt={market.name} />
      <CardContent className="p-5">
        <h3 className="text-base font-extrabold text-primary">{market.name}</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {market.market_type && <Badge variant="outline">{market.market_type}</Badge>}
          {governorateName && <Badge variant="secondary">{governorateName}</Badge>}
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{market.description}</p>
      </CardContent>
    </Card>
  );
}

/** بطاقة أكلة يمنية */
export function FoodCard({ food, governorateName }: { food: Food; governorateName?: string }) {
  return (
    <Card className="card-hover overflow-hidden border-border">
      <CardImage src={food.image} alt={food.name} />
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-extrabold text-primary">{food.name}</h3>
          {food.category && <Badge className="bg-accent text-accent-foreground">{food.category}</Badge>}
        </div>
        {governorateName && (
          <p className="mt-1 text-xs text-muted-foreground">تشتهر بها: {governorateName}</p>
        )}
        <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{food.description}</p>
        {food.cultural_info && (
          <p className="mt-3 rounded-md bg-secondary p-3 text-xs leading-relaxed text-secondary-foreground">
            {food.cultural_info}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

/** بطاقة زي تقليدي */
export function ClothingCard({
  item,
  governorateName,
}: {
  item: Clothing;
  governorateName?: string;
}) {
  return (
    <Card className="card-hover overflow-hidden border-border">
      <CardImage src={item.image} alt={item.name} ratio="aspect-[3/4]" />
      <CardContent className="p-5">
        <h3 className="text-base font-extrabold text-primary">{item.name}</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {item.gender_category && <Badge variant="outline">{item.gender_category}</Badge>}
          {governorateName && <Badge variant="secondary">{governorateName}</Badge>}
        </div>
        <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{item.description}</p>
        {item.cultural_significance && (
          <p className="mt-3 rounded-md bg-secondary p-3 text-xs leading-relaxed text-secondary-foreground">
            {item.cultural_significance}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

/** بطاقة فعالية */
export function EventCard({
  event,
  governorateName,
}: {
  event: EventItem;
  governorateName?: string;
}) {
  return (
    <Card className="card-hover overflow-hidden border-border">
      <CardImage src={event.image} alt={event.name} />
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-extrabold text-primary">{event.name}</h3>
          {event.event_type && <Badge variant="outline">{event.event_type}</Badge>}
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{event.description}</p>
        <div className="mt-3 space-y-1 text-xs text-muted-foreground">
          <p className="flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5 text-accent" />
            {event.start_date} — {event.end_date}
          </p>
          <p className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-accent" />
            {event.location || governorateName}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

/** بطاقة مرشد سياحي */
export function GuideCard({ guide, governorateName }: { guide: Guide; governorateName?: string }) {
  return (
    <Card className="card-hover overflow-hidden border-border">
      <CardContent className="flex gap-4 p-5">
        <img
          src={guide.profile_image && guide.profile_image.length > 0 ? guide.profile_image : FALLBACK_IMAGE}
          alt={guide.name}
          loading="lazy"
          className="h-20 w-20 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-extrabold text-primary">{guide.name}</h3>
            {guide.is_available ? (
              <Badge className="bg-accent text-accent-foreground">متاح</Badge>
            ) : (
              <Badge variant="secondary">غير متاح حالياً</Badge>
            )}
          </div>
          <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-accent text-accent" />
              {(guide.rating ?? 0).toFixed(1)}
            </span>
            <span>· {guide.experience_years ?? 0} سنوات خبرة</span>
            {governorateName && <span>· {governorateName}</span>}
          </p>
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{guide.biography}</p>
          <div className="mt-2 space-y-1 text-xs text-muted-foreground">
            {guide.languages && (
              <p className="flex items-center gap-1">
                <Languages className="h-3.5 w-3.5 text-accent" />
                {guide.languages}
              </p>
            )}
            {guide.phone && (
              <p className="flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-accent" />
                {guide.phone}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/** بطاقة إعلان */
export function AdvertisementCard({ ad }: { ad: Advertisement }) {
  return (
    <Card className="card-hover overflow-hidden border-accent/40">
      <CardImage src={ad.image} alt={ad.title} ratio="aspect-[16/9]" />
      <CardContent className="p-5">
        <Badge className="bg-accent text-accent-foreground">إعلان سياحي</Badge>
        <h3 className="mt-2 text-base font-extrabold text-primary">{ad.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{ad.description}</p>
        <p className="mt-3 text-xs text-muted-foreground">
          ساري حتى: {ad.end_date || 'غير محدد'}
        </p>
      </CardContent>
    </Card>
  );
}

/** بطاقة تقييم */
export function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-primary">{review.user_name || 'زائر'}</span>
        <span className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              className={`h-4 w-4 ${
                n <= review.rating ? 'fill-accent text-accent' : 'text-muted-foreground/40'
              }`}
            />
          ))}
        </span>
      </div>
      {review.destination_name && (
        <p className="mt-1 text-xs text-muted-foreground">عن: {review.destination_name}</p>
      )}
      {review.comment && <p className="mt-2 text-sm leading-relaxed">{review.comment}</p>}
    </div>
  );
}

/** بطاقة إحصائية للوحات التحكم */
export function StatisticsCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number | string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        {icon && <span className="text-accent">{icon}</span>}
      </div>
      <p className="mt-2 text-2xl font-extrabold text-primary tabular-nums">{value}</p>
    </div>
  );
}