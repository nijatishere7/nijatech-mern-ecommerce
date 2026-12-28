// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// Components
import {
  HomePageHero,
  HomePageCategories,
  HomePageBrands,
  HomePageProducts,
} from "./components";

export const HomePage = () => {
  usePageTitle();

  return (
    <>
      <HomePageHero />
      <HomePageCategories />
      <HomePageBrands />
      <HomePageProducts />
    </>
  );
};
