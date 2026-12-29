// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import type { ReactNode } from "react";

// Icons
import {
  Truck,
  CreditCard,
  ShieldCheck,
  Clock,
  BadgeCheck,
} from "lucide-react";

// Utils
import { DELIVERY_TIME, FREE_SHIPPING_OVER, SHIPPING_FEE } from "@/utils";

type InfoCard = {
  icon: ReactNode;
  title: string;
  description: string;
  badge?: string;
};

export const DeliveryPayment = () => {
  usePageTitle("Çatdırılma və ödəniş");

  const deliveryOptions: InfoCard[] = [
    {
      icon: <Clock size={24} />,
      title: "Sürətli Çatdırılma",
      description: `Çatdırılma müddəti: ${DELIVERY_TIME}.`,
    },
    {
      icon: <Truck size={24} />,
      title: "Çatdırılma Qiyməti",
      description:
        `${FREE_SHIPPING_OVER} AZN-dən yuxarı sifarişlər pulsuz çatdırılır. Digər sifarişlər üçün çatdırılma ${SHIPPING_FEE} AZN təşkil edir.`,
    },
  ];

  const paymentMethods: InfoCard[] = [
    {
      icon: <CreditCard size={24} />,
      title: "Onlayn Ödəniş",
      badge: "Tezliklə",
      description:
        "Onlayn kart ödənişi hələ aktiv deyil. Hazırda yalnız sifarişi təhvil alanda nağd və ya kartla ödəyə bilərsiniz.",
    },
    {
      icon: <BadgeCheck size={24} />,
      title: "Qapıda Ödəniş",
      description:
        "Sifarişinizi təhvil alan zaman nağd və ya terminal vasitəsilə kartla ödəniş etmək mümkündür.",
    },
    {
      icon: <ShieldCheck size={24} />,
      title: "Təhlükəsizlik",
      description:
        "Saytda kart məlumatlarınız istənilmir və saxlanılmır. Ödəniş yalnız sifarişi təhvil alanda edilir.",
    },
  ];

  const sections = [
    { title: "Çatdırılma Şərtləri", columns: "md:grid-cols-2", items: deliveryOptions },
    { title: "Ödəniş Üsulları", columns: "md:grid-cols-3", items: paymentMethods },
  ];

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tighter leading-none text-ink">Çatdırılma və Ödəniş</h1>

        {sections.map(({ title, columns, items }) => (
          <section key={title} className="mt-10">
            <h2 className="mb-4 text-2xl lg:text-3xl font-medium tracking-tighter text-ink">{title}</h2>
            <div className={`grid grid-cols-1 ${columns} gap-4 sm:gap-6`}>
              {items.map((item) => (
                <div
                  key={item.title}
                  className="p-5 sm:p-6 bg-white rounded-2xl"
                >
                  <div className="flex items-center gap-3 mb-3">
                    {item.icon}
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    {item.badge && (
                      <span className="ml-auto bg-amber-100 text-amber-800 text-xs font-semibold px-3 py-1 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-muted leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
