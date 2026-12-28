// React Router
import { Link } from "react-router";

const BRANDS = [
  { brand: "acer", name: "ACER", slogan: "Explore Beyond Limits" },
  { brand: "asus", name: "ASUS", slogan: "In Search of Incredible" },
  { brand: "hp", name: "HP", slogan: "Keep Reinventing" },
  { brand: "msi", name: "MSI", slogan: "True Gaming" },
  { brand: "dell", name: "DELL", slogan: "Technology that Empowers" },
  { brand: "lenovo", name: "LENOVO", slogan: "Exceed Your Vision" },
  { brand: "logitech", name: "LOGİTECH", slogan: "For Creators" },
  { brand: "rampage", name: "RAMPAGE", slogan: "Gaming Gear" },
];

export const HomePageBrands = () => {
  return (
    <>
      <div className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
              Brendlər
            </h2>
            <p className="text-gray-600">Dünya brendləri ilə tanış olun</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6">
            {BRANDS.map(({ brand, name, slogan }) => (
              <Link
                key={brand}
                to={`/products?brand=${brand}`}
                className="group flex flex-col items-center justify-center min-h-32 p-4 text-center bg-white rounded-2xl border border-gray-200 hover:border-primary transition-colors"
              >
                <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2 group-hover:text-primary transition-colors">
                  {name}
                </h3>
                <p className="text-xs text-gray-500 font-medium">{slogan}</p>
              </Link>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link
              to="/brands"
              className="btn-primary"
            >
              Bütün Brendlər
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
