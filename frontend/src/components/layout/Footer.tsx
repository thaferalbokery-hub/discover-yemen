import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-screen-xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <img
              src="https://mgx-backend-cdn.metadl.com/generate/images/1505287/2026-08-19/uy6evvicakcq/logo-discover-yemen.png"
              alt="شعار اكتشف اليمن"
              className="h-11 w-11 object-contain"
            />
            <span className="text-xl font-extrabold">اكتشف اليمن</span>
          </div>
          <p className="mt-4 max-w-md leading-relaxed text-primary-foreground/80">
            منصة معلوماتية للتعريف بالسياحة والثقافة في اليمن: المحافظات، الوجهات السياحية، المواقع
            التاريخية، المتاحف، الأسواق الشعبية، الأكلات، الملابس التقليدية، الفعاليات والمرشدون.
          </p>
        </div>

        <div>
          <h3 className="text-base font-bold">أقسام الموقع</h3>
          <ul className="mt-4 space-y-2 text-sm text-primary-foreground/80">
            <li>
              <Link to="/governorates" className="hover:text-accent">
                المحافظات
              </Link>
            </li>
            <li>
              <Link to="/destinations" className="hover:text-accent">
                الوجهات السياحية
              </Link>
            </li>
            <li>
              <Link to="/culture" className="hover:text-accent">
                الثقافة اليمنية
              </Link>
            </li>
            <li>
              <Link to="/events" className="hover:text-accent">
                الفعاليات
              </Link>
            </li>
            <li>
              <Link to="/guides" className="hover:text-accent">
                المرشدون السياحيون
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-base font-bold">تواصل معنا</h3>
          <ul className="mt-4 space-y-3 text-sm text-primary-foreground/80">
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-accent" />
              صنعاء - الجمهورية اليمنية
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-accent" />
              info@discoveryemen.ye
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-accent" />
              +967 1 234 567
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-primary-foreground/15 py-4 text-center text-sm text-primary-foreground/70">
        مشروع «اكتشف اليمن» — نظام معلومات سياحي وثقافي · جميع الحقوق محفوظة ٢٠٢٦
      </div>
    </footer>
  );
}