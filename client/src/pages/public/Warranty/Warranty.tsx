// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// Icons
import {
  ShieldCheck,
  FileText,
  Check,
  X,
  Clock,
} from "lucide-react";

export const Warranty = () => {
  usePageTitle("Zəmanət şərtləri");

  const warrantySteps = [
    {
      icon: <Clock size={24} />,
      title: "Zəmanət Müddəti",
      description:
        "Bütün texnoloji məhsullarımıza istehsalçı tərəfindən 12 aydan 24 aya qədər rəsmi zəmanət verilir.",
    },
    {
      icon: <FileText size={24} />,
      title: "Zəmanət Talonu",
      description:
        "Məhsul çatdırılan zaman sizə rəsmi zəmanət talonu və elektron qaimə təqdim olunur. Bu sənədləri qoruyub saxlamalısınız.",
    },
    {
      icon: <ShieldCheck size={24} />,
      title: "Rəsmi Servis",
      description:
        "Təmir və texniki baxış yalnız rəsmi servis mərkəzlərində, orijinal ehtiyat hissələri ilə həyata keçirilir.",
    },
  ];

  const coverage = [
    {
      title: "Zəmanət Nələri Əhatə Edir?",
      icon: <Check className="mt-0.5 shrink-0 text-green-700" size={20} />,
      items: [
        "İstehsal qüsurları və zavod defektləri",
        "Məhsulun daxili hissələrində yaranan texniki nasazlıqlar",
        "Proqram təminatı ilə bağlı olan (istehsalçı qaynaqlı) xətalar",
        "Zəmanət müddəti ərzində pulsuz diaqnostika",
      ],
    },
    {
      title: "Hansı Hallarda Keçərsizdir?",
      icon: <X className="mt-0.5 shrink-0 text-red-600" size={20} />,
      items: [
        "Mexaniki zədələr (düşmə, qırılma, əzilmə)",
        "Məhsulun daxilinə maye tökülməsi",
        "Rəsmi olmayan servisdə müdaxilə edilməsi",
        "Gərginlik dəyişməsi nəticəsində yaranan yanmalar",
      ],
    },
  ];

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tighter leading-none text-ink">Zəmanət Şərtləri</h1>
        <p className="mt-3 text-muted max-w-2xl">
          Biz satdığımız hər bir məhsulun keyfiyyətinə cavabdehik.
          Alış-verişinizdən sonra da yanınızdayıq.
        </p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {warrantySteps.map((step) => (
            <div
              key={step.title}
              className="p-5 sm:p-6 bg-white rounded-2xl"
            >
              <div className="flex items-center gap-3 mb-3">
                {step.icon}
                <h2 className="text-lg font-semibold">{step.title}</h2>
              </div>
              <p className="text-muted leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 sm:mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {coverage.map(({ title, icon, items }) => (
            <div
              key={title}
              className="p-5 sm:p-6 bg-white rounded-2xl"
            >
              <h2 className="text-lg font-semibold mb-4">{title}</h2>
              <ul className="space-y-3 text-muted">
                {items.map((text) => (
                  <li key={text} className="flex items-start gap-3">
                    {icon}
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-4 sm:mt-6 p-5 sm:p-6 bg-tint rounded-2xl">
          <h2 className="text-lg font-semibold">14 Gün İçində İadə</h2>
          <p className="mt-1">
            Məhsulun qablaşdırması pozulmadığı halda, fikrinizi dəyişsəniz 14
            gün ərzində qaytara bilərsiniz.
          </p>
        </div>
      </div>
    </div>
  );
};
