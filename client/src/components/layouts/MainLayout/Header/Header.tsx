// React Router
import { Link } from "react-router";

// Icons
import { Phone } from "lucide-react";

export const Header = () => {
  return (
    <div className="bg-tint border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-[13px]">
        <div className="flex items-center">
          <a
            href="tel:+994708928645"
            className="flex items-center gap-2 py-2.5 text-ink hover:text-primary transition-colors"
          >
            <Phone size={14} />
            <span className="font-medium">+994 70 892 86 45</span>
          </a>

          <span className="w-px h-3 bg-muted/40 mx-4 hidden sm:block"></span>

          <p className="text-muted hidden sm:block">
            Hər gün: 09:00 - 21:00
          </p>
        </div>

        <Link
          to="/faq"
          className="text-muted hover:text-primary transition-colors hidden md:block"
        >
          Yardım
        </Link>
      </div>
    </div>
  );
};
