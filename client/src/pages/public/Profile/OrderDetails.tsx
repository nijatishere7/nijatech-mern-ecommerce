// Hooks
import { useId, useState, type ReactNode } from "react";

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

type OrderDetailsProps = {
  order: Order;
  children?: ReactNode; // beside the button
};

export const OrderDetails = ({ order, children }: OrderDetailsProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const id = useId();

  const recipient = [
    { label: "Alıcı", value: order.recipientName },
    { label: "Telefon", value: order.phone },
    { label: "Ünvan", value: order.address },
  ].filter(({ value }) => value);

  return (
    <>
      <div className="max-sm:col-span-full flex flex-wrap sm:flex-col items-center sm:items-end justify-between gap-x-3 gap-y-1">
        <p className="text-xl sm:text-2xl font-semibold tracking-tighter text-ink whitespace-nowrap">
          {formatPrice(order.totalPrice)} AZN
        </p>
        <div className="ml-auto flex items-center">
          {children}
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls={id}
            className="min-h-11 px-4 flex items-center gap-1.5 bg-page rounded-xl text-sm font-semibold text-ink hover:text-primary transition-colors"
          >
            Təfərrüatlar
            <ChevronDown
              size={16}
              className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      {isOpen && (
        <div id={id} className="col-span-full border-t border-line">
          <ul className="divide-y divide-line">
            {order.orderItems.map((item) => (
              <li key={item._id} className="py-2 flex items-center gap-3">
                <div className="size-11 shrink-0">
                  <ProductImage
                    src={item.image}
                    alt=""
                    className="w-full h-full object-contain"
                  />
                </div>
                <Link
                  to={`/product/${item.product}`}
                  className="flex-1 min-w-0 min-h-11 flex items-center font-semibold text-ink hover:text-primary transition-colors"
                >
                  {item.name}
                </Link>
                <p className="text-sm text-muted whitespace-nowrap">
                  {item.qty} x {formatPrice(item.price)} AZN
                </p>
              </li>
            ))}
          </ul>

          <dl className="pt-3.5 border-t border-line grid sm:grid-cols-3 gap-x-5 gap-y-2.5 text-sm">
            {recipient.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-muted">{label}</dt>
                <dd className="wrap-break-word font-semibold text-ink">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </>
  );
};
