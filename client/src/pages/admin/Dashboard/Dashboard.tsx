// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// Components
import {
  CatalogOverview,
  QuickStats,
  SalesPerformance,
  Transactions,
} from "./components";

export const Dashboard = () => {
  usePageTitle("İdarə paneli");

  return (
    <>
      <div className="flex flex-col gap-4">
        <h1 className="text-xl font-bold tracking-wide md:sr-only">İdarə paneli</h1>
        <QuickStats />
        <div className="grid lg:grid-cols-12 gap-4 empty:hidden">
          <SalesPerformance />
          <CatalogOverview />
        </div>
        <Transactions />
      </div>
    </>
  );
}
