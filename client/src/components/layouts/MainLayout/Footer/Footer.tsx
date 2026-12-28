// Icons
import { Globe, Mail, Phone } from "lucide-react";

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
    <footer className="bg-[#0f172a] text-gray-300 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 mb-8">
          <div className="col-span-1 sm:col-span-2 md:col-span-1">
            <div className="flex items-center mb-6">
              <span className="text-3xl font-bold text-white tracking-tight">
                Nijatech
              </span>
              <span className="text-3xl font-bold text-green-500">.</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Kompüter texnikası və aksesuarları üzrə ixtisaslaşmış mağaza. Ən
              son texnologiyaları və yüksək performansı sizin üçün əlçatan
              edirik.
            </p>
          </div>

          <div>
            <h3 className="text-white font-bold uppercase tracking-wider text-sm mb-3">
              Mağaza
            </h3>
            <ul className="text-sm">
              {shopLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="inline-block py-2.5 text-gray-400 hover:text-blue-400 transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/products?discount=true"
                  className="inline-block py-2.5 text-red-400 hover:text-red-500 font-medium"
                >
                  Endirimlər
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold uppercase tracking-wider text-sm mb-3">
              Dəstək
            </h3>
            <ul className="text-sm">
              <li>
                <Link
                  to="/faq"
                  className="inline-block py-2.5 text-gray-400 hover:text-blue-400 transition-colors"
                >
                  Tez-tez verilən suallar
                </Link>
              </li>
              <li>
                <Link
                  to="/delivery-payment"
                  className="inline-block py-2.5 text-gray-400 hover:text-blue-400 transition-colors"
                >
                  Çatdırılma və Ödəniş
                </Link>
              </li>
              <li>
                <Link
                  to="/warranty"
                  className="inline-block py-2.5 text-gray-400 hover:text-blue-400 transition-colors"
                >
                  Zəmanət şərtləri
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold uppercase tracking-wider text-sm mb-3">
              Əlaqə
            </h3>
            <ul className="text-sm">
              <li className="flex items-start gap-3 py-2.5">
                <Globe size={18} className="text-blue-500 shrink-0" />
                <span className="text-gray-400 text-xs">
                  Onlayn mağaza · Azərbaycan
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-blue-500 shrink-0" />
                <a
                  href="tel:+994708928645"
                  className="py-2.5 text-gray-400 hover:text-white"
                >
                  +994 70 892 86 45
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-blue-500 shrink-0" />
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="py-2.5 text-gray-400 hover:text-white break-all"
                >
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-4 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-gray-400">
            © 2026 Nijatech. Bütün hüquqlar qorunur. Hazırladı:{" "}
            <span className="text-gray-300">Nicat Allahverdiyev</span>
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
