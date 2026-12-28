// Hooks
import { useState, useEffect } from "react";
import { usePageTitle } from "@/hooks/usePageTitle";

// Redux
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";

// Axios
import API from "@/api/axios";

// React Router
import { Navigate, useSearchParams } from "react-router";

// Components
import { ProfileInfo } from "./ProfileInfo";
import { OrderHistory } from "./OrderHistory";
import { ProfileSidebar } from "./ProfileSidebar";
import { AccountSettings } from "./AccountSettings";

// Utils
import { PROFILE_TABS } from "./profileTabs";

// Types
import type { Order } from "@/types";

export const ProfilePage = () => {
  usePageTitle("Profil");

  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab =
    PROFILE_TABS.find(({ id }) => id === searchParams.get("tab"))?.id ??
    "profile";

  const [orders, setOrders] = useState<Order[]>(); // missing until they load

  const [hasFailed, setHasFailed] = useState(false);

  const [attempt, setAttempt] = useState(1);

  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const { data } = await API.get<Order[]>("/orders/myorders");
        setOrders(data);
      } catch (error) {
        console.error("Sifarişlər yüklənərkən xəta:", (error as Error).message);
        setHasFailed(true);
      }
    };

    if (user) fetchMyOrders();
  }, [user, attempt]);

  const retryOrders = () => {
    setHasFailed(false);
    setAttempt(attempt + 1);
  };

  const markCancelled = (orderId: string) =>
    setOrders((current) =>
      current?.map((order): Order =>
        order._id === orderId ? { ...order, status: "cancelled" } : order,
      ),
    );

  if (!user) return <Navigate to="/auth" replace />;

  return (
    <div className="py-4 md:py-12">
      <h1 className="sr-only">Profil</h1>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-4 lg:gap-8">
        <ProfileSidebar
          user={user}
          activeTab={activeTab}
          onSelect={(tab) =>
            setSearchParams({ tab }, { state: { keepScroll: true } })
          }
        />

        <div className="flex-1 min-w-0 space-y-6">
          {activeTab === "profile" && (
            <ProfileInfo user={user} orders={orders} />
          )}
          {activeTab === "orders" && (
            <OrderHistory
              orders={orders}
              hasFailed={hasFailed}
              onRetry={retryOrders}
              onCancelled={markCancelled}
            />
          )}
          {activeTab === "settings" && <AccountSettings user={user} />}
        </div>
      </div>
    </div>
  );
};
