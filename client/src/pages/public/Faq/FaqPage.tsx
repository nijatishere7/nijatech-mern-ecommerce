// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useState } from "react";

// Components
import { Breadcrumb } from "@/components/shared";

// Icons
import { ChevronDown, Mail, Phone } from "lucide-react";

// Utils
import {
  CONTACT_EMAIL,
  DELIVERY_TIME,
  FREE_SHIPPING_OVER,
  SHIPPING_FEE,
} from "@/utils";

const faqData = [
  {
    id: 1,
    question: "Məhsullara zəmanət verilirmi?",
    answer:
      "Bəli, Nijatech-dən alınan bütün rəsmi məhsullara 12 aydan 24 aya qədər istehsalçı zəmanəti verilir. Zəmanət talonu məhsulla birlikdə təqdim olunur.",
  },
  {
    id: 2,
    question: "Çatdırılma neçə gün çəkir?",
    answer: `${DELIVERY_TIME}. ${FREE_SHIPPING_OVER} AZN-dən yuxarı sifarişlər pulsuz çatdırılır, digərləri üçün çatdırılma ${SHIPPING_FEE} AZN-dir.`,
  },
  {
    id: 3,
    question: "Sifarişi necə qaytara bilərəm?",
    answer:
      "İstehlakçı hüquqlarının müdafiəsi haqqında qanuna əsasən, məhsul zədələnməyibsə və qablaşdırması pozulmayıbsa, 14 gün ərzində qaytarıla və ya dəyişdirilə bilər.",
  },
  {
    id: 4,
    question: "Kreditlə satış mümkündür?",
    answer:
      "Tezliklə. Kreditlə satış hələ aktiv deyil. Hazırda yalnız sifarişi təhvil alanda nağd və ya kartla ödəyə bilərsiniz.",
  },
];

export const FaqPage = () => {
  usePageTitle("Tez-tez verilən suallar");

  const [openId, setOpenId] = useState<number | null>(null);

  const toggleFaq = (id: number) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="min-h-screen">
      <Breadcrumb categoryName="Tez-tez verilən suallar" />

      <div className="max-w-3xl mx-auto px-4 pt-6 lg:pt-10 pb-12">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tighter leading-none text-ink text-balance mb-6 lg:mb-8">
          Sizə necə kömək edə bilərik?
        </h1>

        <div className="space-y-3">
          {faqData.map((faq) => (
            <div
              key={faq.id}
              className="bg-white rounded-2xl overflow-hidden"
            >
              <button
                onClick={() => toggleFaq(faq.id)}
                aria-expanded={openId === faq.id}
                className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-page transition-colors"
              >
                <span className="font-semibold">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`shrink-0 text-muted transition-transform duration-300 ${openId === faq.id ? "rotate-180" : ""}`}
                  size={20}
                />
              </button>

              <div
                inert={openId !== faq.id}
                className={`px-6 overflow-hidden transition-all duration-300 ease-in-out ${
                  openId === faq.id
                    ? "max-h-96 py-5 border-t border-line"
                    : "max-h-0"
                }`}
              >
                <p className="text-muted leading-relaxed">{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 bg-tint rounded-panel p-5 sm:p-8 text-center">
          <h2 className="text-2xl font-medium tracking-tighter">Hələ də sualınız var?</h2>
          <p className="mt-1 mb-6">
            Dəstək komandamız sizə kömək etməyə hazırdır.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a href="tel:+994708928645" className="btn-secondary">
              <Phone className="shrink-0" size={20} />
              +994 70 892 86 45
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="btn-secondary min-w-0"
            >
              <Mail className="shrink-0" size={20} />
              <span className="min-w-0 break-all">{CONTACT_EMAIL}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
