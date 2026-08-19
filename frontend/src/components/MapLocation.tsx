import { MapPin, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = {
  name: string;
  latitude?: number;
  longitude?: number;
};

/** خريطة الموقع باستخدام الإحداثيات المخزّنة في قاعدة البيانات */
export default function MapLocation({ name, latitude, longitude }: Props) {
  if (latitude === undefined || longitude === undefined || latitude === null || longitude === null) {
    return (
      <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
        لا توجد إحداثيات مسجّلة لهذا الموقع في قاعدة البيانات.
      </div>
    );
  }

  const delta = 0.05;
  const bbox = `${longitude - delta},${latitude - delta},${longitude + delta},${latitude + delta}`;
  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude},${longitude}`;
  const externalUrl = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=12/${latitude}/${longitude}`;

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <iframe
        title={`خريطة ${name}`}
        src={embedUrl}
        className="h-72 w-full border-0"
        loading="lazy"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card p-3">
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 text-accent" />
          الإحداثيات: {latitude.toFixed(4)} , {longitude.toFixed(4)}
        </p>
        <Button asChild size="sm" variant="secondary">
          <a href={externalUrl} target="_blank" rel="noreferrer">
            فتح الخريطة
            <ExternalLink className="mr-1 h-3.5 w-3.5" />
          </a>
        </Button>
      </div>
    </div>
  );
}