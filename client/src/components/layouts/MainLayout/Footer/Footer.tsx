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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4 md:pt-10 md:pb-6 lg:pt-8 lg:pb-4">
        {/* On phones the contacts stand below the support links, beside the shop. */}
        <div className="grid grid-cols-[auto_1fr] md:grid-cols-3 lg:grid-cols-[1fr_auto_auto_auto] gap-x-8 gap-y-3 md:gap-6 lg:gap-x-16 mb-3 md:mb-6 lg:mb-4">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <div className="flex items-center mb-1 md:mb-3">
              <span className="text-2xl md:text-3xl font-bold text-ink tracking-tight">
                Nijatech
              </span>
              <span className="text-2xl md:text-3xl font-bold text-green-600">.</span>
            </div>
            <p className="lg:max-w-md text-sm leading-snug md:leading-relaxed">
              Kompüter texnikası və aksesuarları üzrə ixtisaslaşmış mağaza. Ən
              son texnologiyaları və yüksək performansı sizin üçün əlçatan
              edirik.
            </p>
          </div>

          <div className="max-md:row-span-2">
            <h3 className="text-ink font-bold text-sm mb-1">
              Mağaza
            </h3>
            <ul className="text-sm">
              {shopLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="inline-block py-1.5 md:py-2.5 lg:py-1 hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/products?discount=true"
                  className="inline-block py-1.5 md:py-2.5 lg:py-1 hover:text-primary transition-colors"
                >
                  Endirimlər
                </Link>
              </li>
              <li>
                <Link
                  to="/brands"
                  className="inline-block py-1.5 md:py-2.5 lg:py-1 hover:text-primary transition-colors"
                >
                  Brendlər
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
                  className="inline-block py-1.5 md:py-2.5 lg:py-1 hover:text-primary transition-colors"
                >
                  Tez-tez verilən suallar
                </Link>
              </li>
              <li>
                <Link
                  to="/delivery-payment"
                  className="inline-block py-1.5 md:py-2.5 lg:py-1 hover:text-primary transition-colors"
                >
                  Çatdırılma və Ödəniş
                </Link>
              </li>
              <li>
                <Link
                  to="/warranty"
                  className="inline-block py-1.5 md:py-2.5 lg:py-1 hover:text-primary transition-colors"
                >
                  Zəmanət şərtləri
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-ink font-bold text-sm mb-1">
              Əlaqə
            </h3>
            <ul className="text-sm">
              <li className="flex items-center gap-3 py-1.5 md:py-2.5 lg:py-1">
                <Globe size={18} className="text-primary shrink-0" />
                <span>Onlayn mağaza · Azərbaycan</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-primary shrink-0" />
                <a
                  href="tel:+994708928645"
                  className="py-1.5 md:py-2.5 lg:py-1 hover:text-primary transition-colors"
                >
                  +994 70 892 86 45
                </a>
              </li>
              <li className="flex items-center gap-3 py-1.5 md:py-2.5 lg:py-1">
                <Clock size={18} className="text-primary shrink-0" />
                <span>Hər gün: 09:00 - 21:00</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-primary shrink-0" />
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="min-w-0 py-1.5 md:py-2.5 lg:py-1 hover:text-primary transition-colors wrap-break-word"
                >
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-3 md:pt-4 lg:pt-3 border-t border-ink/10 flex justify-between items-center gap-4">
          <p className="text-xs">
            © 2026 Nijatech. Bütün hüquqlar qorunur. Hazırladı:{" "}
            <span className="text-ink">Nicat Allahverdiyev</span>
          </p>
          <div className="shrink-0 flex items-center gap-2 md:gap-4">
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
