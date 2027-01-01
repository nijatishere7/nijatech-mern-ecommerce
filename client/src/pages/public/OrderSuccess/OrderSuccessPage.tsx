// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useEffect } from "react";

// React Router
import { Link, useLocation, useNavigate } from "react-router";

// Confetti
import confetti from "canvas-confetti";

// Icons
import {
  CheckCircle2,
  Package,
  ArrowRight,
  ShoppingBag,
  ClipboardList,
} from "lucide-react";

// Utils
import { CONTACT_EMAIL, DELIVERY_TIME, formatOrderCode } from "@/utils";

export const OrderSuccessPage = () => {
  usePageTitle("Sifariş qəbul edildi");

  const location = useLocation();
  const navigate = useNavigate();

  const realOrderId = location.state?.orderId;

  useEffect(() => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = {
      startVelocity: 30,
      spread: 360,
      ticks: 60,
      zIndex: 0,
      disableForReducedMotion: true,
    };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    if (!realOrderId) navigate("/");

    const interval = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);

    return () => clearInterval(interval);
  }, [realOrderId, navigate]);

  return (
    <div className="sm:min-h-screen flex items-center justify-center pt-3 pb-8 sm:py-12 px-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-panel overflow-hidden">
          <div className="p-5 sm:p-8 md:p-12 text-center">
            <div className="mb-4 sm:mb-8 flex justify-center">
              <div className="bg-green-50 w-14 h-14 sm:w-20 sm:h-20 rounded-full flex items-center justify-center">
                <CheckCircle2 size={40} className="max-sm:size-7 text-green-700" />
              </div>
            </div>

            <h1 className="text-2xl sm:text-4xl font-medium tracking-tighter leading-tight text-ink mb-2 sm:mb-4">
              Sifarişiniz Tamamlandı!
            </h1>
            <p className="text-muted sm:text-lg mb-5 sm:mb-8 max-w-md max-sm:text-balance mx-auto">
              Təşəkkür edirik! Sifarişiniz uğurla qəbul edildi və hazırda emal
              olunur.
            </p>

            <div className="bg-page rounded-2xl p-4 sm:p-6 mb-5 sm:mb-8 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-3 sm:gap-4">
              <div className="text-left space-y-1">
                <p className="text-sm text-muted">
                  Sifariş Nömrəsi
                </p>
                <p className="text-[15px] sm:text-lg font-semibold text-ink">
                  {realOrderId ? formatOrderCode(realOrderId) : "#NT-YÜKLƏNİR"}
                </p>
              </div>
              <div className="text-left md:text-right space-y-1">
                <p className="text-sm text-muted">
                  Təxmini Çatdırılma
                </p>
                <p className="text-[15px] sm:text-lg font-semibold text-ink max-sm:text-balance">
                  {DELIVERY_TIME}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-4">
              <button
                onClick={() => navigate("/profile?tab=orders")}
                className="btn-secondary flex-1"
              >
                <ClipboardList size={20} className="text-primary" />
                <span>Sifarişlərim</span>
              </button>
              <Link
                to="/products"
                className="btn-primary flex-1 group"
              >
                <ShoppingBag size={20} />
                <span>Alış-verişə davam</span>
                <ArrowRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
            </div>
          </div>

          <div className="p-4 sm:p-6 border-t border-line flex flex-col md:flex-row items-center justify-center gap-4 text-sm text-muted">
            <div className="flex items-center gap-2">
              <Package size={16} className="text-primary" />
              <span className="max-sm:text-xs max-sm:text-balance">Sifariş statusunu profilinizdən izləyə bilərsiniz.</span>
            </div>
          </div>
        </div>

        <p className="text-center mt-5 sm:mt-8 text-muted text-sm max-sm:text-balance">
          Sualınız var?{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-primary font-semibold max-sm:whitespace-nowrap hover:underline"
          >
            Dəstək komandası
          </a>{" "}
          ilə əlaqə saxlayın.
        </p>
      </div>
    </div>
  );
};
