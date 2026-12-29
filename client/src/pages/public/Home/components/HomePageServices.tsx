// Utils
import { FREE_SHIPPING_OVER, SHIPPING_FEE } from "@/utils";

const SERVICES = [
  {
    title: `Çatdırılma ${SHIPPING_FEE} AZN`,
    text: `${FREE_SHIPPING_OVER} AZN-dən yuxarı pulsuz`,
  },
  {
    title: "12–24 ay rəsmi zəmanət",
    text: "Talon məhsulla birlikdə verilir",
  },
  { title: "14 gün ərzində qaytarma", text: "Qablaşdırma zədələnməyibsə" },
  { title: "Çatdırılanda ödəniş", text: "Onlayn kart: tezliklə" },
];

export const HomePageServices = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-10">
      <ul
        aria-label="Xidmətlər"
        className="rooms grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4"
      >
        {SERVICES.map(({ title, text }) => (
          <li
            key={title}
            className="p-3.5 sm:px-5.5 sm:py-5 rounded-2xl bg-(--wall) text-ink text-sm sm:text-base"
          >
            <p className="font-semibold">{title}</p>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};
