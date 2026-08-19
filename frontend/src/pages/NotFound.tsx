import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';

/** صفحة الخطأ 404 */
export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="mx-auto max-w-screen-md px-4 py-24 text-center">
        <Compass className="mx-auto h-16 w-16 text-accent" />
        <h1 className="mt-6 text-4xl font-extrabold text-primary">٤٠٤</h1>
        <h2 className="mt-2 text-xl font-bold text-foreground">الصفحة غير موجودة</h2>
        <p className="mt-3 text-muted-foreground">
          يبدو أنك ضللت الطريق. عد إلى الرئيسية أو تابع استكشاف محافظات اليمن.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link to="/">الصفحة الرئيسية</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to="/governorates">المحافظات</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to="/destinations">الوجهات السياحية</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}