// React Router
import { Link } from "react-router";

// Icons
import { Phone } from "lucide-react";

export const Header = () => {
  return (
    <div className="bg-slate-900 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-[13px]">
        <div className="flex items-center">
          <a
            href="tel:+994708928645"
            className="flex items-center gap-2 py-2.5 text-white hover:text-blue-400 transition-colors"
          >
            <Phone size={14} />
            <span className="font-medium">+994 70 892 86 45</span>
          </a>

          <span className="w-px h-3 bg-gray-600 mx-4 hidden sm:block"></span>

          <p className="text-gray-400 hidden sm:block">
            Hər gün: 09:00 - 21:00
          </p>
        </div>

        <Link
          to="/faq"
          className="text-gray-400 hover:text-white transition-colors hidden md:block"
        >
          Yardım
        </Link>
      </div>
    </div>
  );
};
