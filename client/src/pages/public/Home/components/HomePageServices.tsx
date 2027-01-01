// Utils
import { FREE_SHIPPING_OVER, SHIPPING_FEE } from "@/utils";

// Phones show only the titles, without the words that don't fit in one line.
const SERVICES = [
  {
    title: `Çatdırılma ${SHIPPING_FEE} AZN`,
    text: `${FREE_SHIPPING_OVER} AZN-dən yuxarı pulsuz`,
  },
  {
    title: (
      <>
        12–24 ay <span className="max-md:hidden">rəsmi </span>zəmanət
      </>
    ),
    text: "Talon məhsulla birlikdə verilir",
  },
  {
    title: (
      <>
        14 gün <span className="max-md:hidden">ərzində </span>qaytarma
      </>
    ),
    text: "Qablaşdırma zədələnməyibsə",
  },
  { title: "Çatdırılanda ödəniş", text: "Onlayn kart: tezliklə" },
];

export const HomePageServices = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-6 md:pt-5 md:pb-10">
      <ul
        aria-label="Xidmətlər"
        className="rooms grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4"
      >
        {SERVICES.map(({ title, text }) => (
          <li
            key={text}
            className="px-3 py-2.5 md:px-5.5 md:py-5 max-md:text-center rounded-2xl bg-(--wall) text-ink text-sm sm:text-base"
          >
            <p className="font-semibold">{title}</p>
            <p className="max-md:hidden">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};
