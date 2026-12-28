// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// Icons
import {
  Truck,
  CreditCard,
  ShieldCheck,
  Clock,
  MapPin,
  BadgeCheck,
} from "lucide-react";

// Utils
import { DELIVERY_TIME, FREE_SHIPPING_OVER, SHIPPING_FEE } from "@/utils";

export const DeliveryPayment = () => {
  usePageTitle("Çatdırılma və ödəniş");

  const deliveryOptions = [
    {
      icon: <Clock className="text-primary" size={32} />,
      title: "Sürətli Çatdırılma",
      description: `Çatdırılma müddəti: ${DELIVERY_TIME}.`,
    },
    {
      icon: <Truck className="text-primary" size={32} />,
      title: "Çatdırılma Qiyməti",
      description:
        `${FREE_SHIPPING_OVER} AZN-dən yuxarı sifarişlər pulsuz çatdırılır. Digər sifarişlər üçün çatdırılma ${SHIPPING_FEE} AZN təşkil edir.`,
    },
    {
      icon: <MapPin className="text-primary" size={32} />,
      title: "Təhvil Məntəqələri",
      description:
        "Sifarişinizi sizə yaxın olan mağazalarımızdan və ya təhvil məntəqələrindən özünüz də götürə bilərsiniz.",
    },
  ];

  const paymentMethods = [
    {
      icon: <CreditCard className="text-gray-500" size={32} />,
      title: "Onlayn Ödəniş",
      badge: "Tezliklə",
      description:
        "Onlayn kart ödənişi hələ aktiv deyil. Hazırda yalnız sifarişi təhvil alanda nağd və ya kartla ödəyə bilərsiniz.",
    },
    {
      icon: <BadgeCheck className="text-green-600" size={32} />,
      title: "Qapıda Ödəniş",
      description:
        "Sifarişinizi təhvil alan zaman nağd və ya terminal vasitəsilə kartla ödəniş etmək mümkündür.",
    },
    {
      icon: <ShieldCheck className="text-green-600" size={32} />,
      title: "Təhlükəsizlik",
      description:
        "Saytda kart məlumatlarınız istənilmir və saxlanılmır. Ödəniş yalnız sifarişi təhvil alanda edilir.",
    },
  ];

  return (
    <div className="bg-white min-h-screen">
      <div className="bg-slate-900 py-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Çatdırılma və Ödəniş
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Sifarişlərinizin sürətli və təhlükəsiz çatdırılması üçün bütün
            şərtləri sadələşdirdik.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16 space-y-20">
        <section>
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-1 bg-primary rounded-full"></div>
            <h2 className="text-3xl font-bold text-slate-900">
              Çatdırılma Şərtləri
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {deliveryOptions.map((item, index) => (
              <div
                key={index}
                className="p-8 bg-slate-50 rounded-4xl border border-slate-100 hover:border-blue-200 transition-all group"
              >
                <div className="mb-6 p-4 bg-white w-fit rounded-2xl shadow-sm group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-1 bg-green-600 rounded-full"></div>
            <h2 className="text-3xl font-bold text-slate-900">
              Ödəniş Üsulları
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {paymentMethods.map((item, index) => (
              <div
                key={index}
                className="p-8 bg-slate-50 rounded-4xl border border-slate-100 hover:border-green-200 transition-all group"
              >
                <div className="mb-6 p-4 bg-white w-fit rounded-2xl shadow-sm group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  {item.title}
                </h3>
                {item.badge && (
                  <span className="inline-block mb-3 bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full">
                    {item.badge}
                  </span>
                )}
                <p className="text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
