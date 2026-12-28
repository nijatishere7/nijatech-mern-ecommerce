// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useState } from "react";

// Icons
import { HelpCircle, ChevronDown, ChevronUp } from "lucide-react";

export const HelpCenterPage = () => {
  usePageTitle("Yardım Mərkəzi");

  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    {
      question: "Sistemdə məlumatlar necə yenilənir?",
      answer:
        "Bütün dəyişikliklər dərhal bazada yadda saxlanılır. Profil bölməsində etdiyiniz dəyişikliklər isə avtomatik olaraq sessiyanıza tətbiq edilir.",
    },
    {
      question: "Təhlükəsizlik qaydaları nələrdir?",
      answer:
        "Şifrənizi mütəmadi olaraq dəyişməyiniz və hesabınızı digər şəxslərlə paylaşmamağınız tövsiyə olunur.",
    },
    {
      question: "Xəta ilə qarşılaşsam nə etməliyəm?",
      answer:
        "Əgər sistemdə gözlənilməz bir xəta baş verərsə, səhifəni yeniləyin. Problem davam edərsə, saytın texniki dəstəyinə müraciət edin.",
    },
  ];

  return (
    <div className="max-w-4xl mt-20 mx-auto space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">
          Sizə necə kömək edə bilərik?
        </h2>

        <p className="text-slate-600 text-sm">Sistemlə bağlı suallar</p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4 text-slate-800 font-bold text-sm uppercase tracking-wider">
          <HelpCircle size={18} className="text-primary" />
          Tez-tez Verilən Suallar
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm"
            >
              <button
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                aria-expanded={openFaq === index}
                className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
              >
                <span className="text-sm font-semibold text-slate-700">
                  {faq.question}
                </span>

                {openFaq === index ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
              </button>

              {openFaq === index && (
                <div className="px-4 pb-4 text-sm text-slate-500 leading-relaxed border-t border-slate-50 pt-3 bg-slate-50/30">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
