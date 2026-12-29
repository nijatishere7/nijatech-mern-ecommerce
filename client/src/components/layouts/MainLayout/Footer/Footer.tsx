// Icons
import { Clock, Globe, Mail, Phone } from "lucide-react";

// React Router
import { Link } from "react-router";

// Utils
import { CATEGORY_LABELS, CONTACT_EMAIL } from "@/utils";

export const Footer = () => {
  const shopLinks = ["Laptops", "Monitors", "Keyboards", "Mouses"].map(
    (category) => ({
      name: CATEGORY_LABELS[category],
      path: `/products?category=${category}`,
    }),
  );

  return (
    <footer className="bg-footer text-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-6 lg:gap-x-12 mb-6">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <div className="flex items-center mb-3">
              <span className="text-3xl font-bold text-ink tracking-tight">
                Nijatech
              </span>
              <span className="text-3xl font-bold text-green-600">.</span>
            </div>
            <p className="text-sm leading-relaxed">
              Kompüter texnikası və aksesuarları üzrə ixtisaslaşmış mağaza. Ən
              son texnologiyaları və yüksək performansı sizin üçün əlçatan
              edirik.
            </p>
          </div>

          <div>
            <h3 className="text-ink font-bold text-sm mb-1">
              Mağaza
            </h3>
            <ul className="text-sm">
              {shopLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="inline-block py-2.5 hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/products?discount=true"
                  className="inline-block py-2.5 hover:text-primary transition-colors"
                >
                  Endirimlər
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-ink font-bold text-sm mb-1">
              Dəstək
            </h3>
            <ul className="text-sm">
              <li>
                <Link
                  to="/faq"
                  className="inline-block py-2.5 hover:text-primary transition-colors"
                >
                  Tez-tez verilən suallar
                </Link>
              </li>
              <li>
                <Link
                  to="/delivery-payment"
                  className="inline-block py-2.5 hover:text-primary transition-colors"
                >
                  Çatdırılma və Ödəniş
                </Link>
              </li>
              <li>
                <Link
                  to="/warranty"
                  className="inline-block py-2.5 hover:text-primary transition-colors"
                >
                  Zəmanət şərtləri
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <h3 className="text-ink font-bold text-sm mb-1">
              Əlaqə
            </h3>
            <ul className="text-sm">
              <li className="flex items-center gap-3 py-2.5">
                <Globe size={18} className="text-primary shrink-0" />
                <span>Onlayn mağaza · Azərbaycan</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-primary shrink-0" />
                <a
                  href="tel:+994708928645"
                  className="py-2.5 hover:text-primary transition-colors"
                >
                  +994 70 892 86 45
                </a>
              </li>
              <li className="flex items-center gap-3 py-2.5">
                <Clock size={18} className="text-primary shrink-0" />
                <span>Hər gün: 09:00 - 21:00</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-primary shrink-0" />
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="py-2.5 hover:text-primary transition-colors break-all"
                >
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-4 border-t border-ink/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs">
            © 2026 Nijatech. Bütün hüquqlar qorunur. Hazırladı:{" "}
            <span className="text-ink">Nicat Allahverdiyev</span>
          </p>
          <div className="flex items-center gap-4">
            <img
              src="/images/visa-logo-png-transparent.png"
              alt="Visa"
              loading="lazy"
              className="h-8 px-2 py-1 bg-white rounded-lg object-contain"
            />
            <img
              src="/images/Mastercard-logo.svg.png"
              alt="Mastercard"
              loading="lazy"
              className="h-8 px-2 py-1 bg-white rounded-lg object-contain"
            />
          </div>
        </div>
      </div>
    </footer>
  );
};
