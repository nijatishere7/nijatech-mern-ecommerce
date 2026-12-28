// Hooks
import { useId, useState } from "react";

// React Router
import { Link } from "react-router";

// Icons
import { ChevronDown } from "lucide-react";

// Utils
import { formatPrice } from "@/utils";

// Components
import { ProductImage } from "@/components/shared";

// Types
import type { Order } from "@/types";

export const OrderDetails = ({ order }: { order: Order }) => {
  const [isOpen, setIsOpen] = useState(false);
  const id = useId();

  const recipient = [
    { label: "Alıcı", value: order.recipientName },
    { label: "Telefon", value: order.phone },
    { label: "Ünvan", value: order.address },
  ].filter(({ value }) => value);

  return (
    <div className="mt-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={id}
        className="min-h-11 flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        Təfərrüatlar
        <ChevronDown
          size={16}
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div id={id} className="mt-2 space-y-4 text-sm">
          <ul className="space-y-3">
            {order.orderItems.map((item) => (
              <li key={item._id} className="flex items-center gap-3">
                <div className="size-12 bg-slate-50 rounded-xl overflow-hidden shrink-0">
                  <ProductImage
                    src={item.image}
                    alt=""
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.product}`}
                    className="block py-1 font-semibold text-slate-900 hover:text-primary transition-colors"
                  >
                    {item.name}
                  </Link>
                  <p className="text-gray-500">
                    {item.qty} x {formatPrice(item.price)} AZN
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <dl className="space-y-1">
            {recipient.map(({ label, value }) => (
              <div key={label} className="flex gap-2">
                <dt className="text-gray-500">{label}:</dt>
                <dd className="min-w-0 wrap-break-word font-medium text-slate-900">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
};
