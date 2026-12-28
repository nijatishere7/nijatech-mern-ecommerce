// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// Components
import { QuickStats, SalesPerformance, Transactions } from "./components";

export const Dashboard = () => {
  usePageTitle("İdarə paneli");

  return (
    <>
      <div className="flex flex-col gap-4">
        <QuickStats />
        <SalesPerformance />
        <Transactions />
      </div>
    </>
  );
}
