// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// Components
import {
  HomePageHero,
  HomePageCategories,
  HomePageBrands,
  HomePageProducts,
  HomePageDesk,
  HomePageServices,
} from "./components";

export const HomePage = () => {
  usePageTitle();

  return (
    <>
      <h1 className="sr-only">
        Nijatech – kompüter texnikası və aksesuarları
      </h1>
      <HomePageHero />
      <HomePageCategories />
      <HomePageProducts />
      <HomePageDesk />
      <HomePageBrands />
      <HomePageServices />
    </>
  );
};
