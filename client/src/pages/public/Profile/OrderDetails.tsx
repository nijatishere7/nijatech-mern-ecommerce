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
  children?: ReactNode; // on the other side of the button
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
    <div className="mt-1">
      <div className="flex items-center justify-between gap-4">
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
        {children}
      </div>

      {isOpen && (
        <div id={id} className="mt-2 space-y-4 text-sm">
          <ul className="space-y-3">
            {order.orderItems.map((item) => (
              <li key={item._id} className="flex items-center gap-3">
                <div className="size-12 overflow-hidden shrink-0">
                  <ProductImage
                    src={item.image}
                    alt=""
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.product}`}
                    className="block py-1 font-semibold text-ink hover:text-primary transition-colors"
                  >
                    {item.name}
                  </Link>
                  <p className="text-muted">
                    {item.qty} x {formatPrice(item.price)} AZN
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <dl className="space-y-1">
            {recipient.map(({ label, value }) => (
              <div key={label} className="flex gap-2">
                <dt className="text-muted">{label}:</dt>
                <dd className="min-w-0 wrap-break-word font-medium text-ink">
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
