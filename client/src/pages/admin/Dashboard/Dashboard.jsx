// Components
import { QuickStats, SalesPerformance, Transactions } from "./components";

export const Dashboard = () => {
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
