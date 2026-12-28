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
      <div className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
              Brendlər
            </h2>
            <p className="text-gray-600">Dünya brendləri ilə tanış olun</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-6">
            {BRANDS.map(({ brand, name, slogan }) => (
              <Link
                key={brand}
                to={`/products?brand=${brand}`}
                className="group relative bg-linear-to-br from-gray-50 to-white rounded-2xl p-8 border-2 border-gray-200 hover:border-primary
                hover:shadow-2xl transition-all duration-500 cursor-pointer overflow-hidden"
              >
                <div
                  className="absolute inset-0 bg-linear-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100
                  transition-opacity duration-300"
                ></div>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div
                    className="absolute top-0 left-0 w-full h-full bg-linear-to-r from-transparent via-white/30 
                    to-transparent -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"
                  ></div>
                </div>
                <div className="relative flex flex-col items-center justify-center text-center min-h-30">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-primary transition-colors tracking-wider">
                    {name}
                  </h3>
                  <p className="text-xs text-gray-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    {slogan}
                  </p>
                  <div
                    className="absolute top-2 right-2 w-3 h-3 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100
                    transition-opacity duration-200"
                  ></div>
                  <div
                    className="absolute bottom-2 left-2 w-2 h-2 bg-purple-500 rounded-full opacity-0 group-hover:opacity-100
                    transition-opacity duration-200"
                  ></div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link
              to="/brands"
              className="inline-block bg-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-dark hover:shadow-xl transition-all"
            >
              Bütün Brendlər
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
