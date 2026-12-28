// Hooks
import { useState, useEffect } from "react";
import { usePageTitle } from "@/hooks/usePageTitle";

// Redux
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";

// Axios
import API from "@/api/axios";

// React Router
import { Navigate, useLocation } from "react-router";

// Components
import { ProfileInfo } from "./ProfileInfo";
import { OrderHistory } from "./OrderHistory";
import { ProfileSidebar } from "./ProfileSidebar";
import { AccountSettings } from "./AccountSettings";

// Types
import type { Order } from "@/types";

export const ProfilePage = () => {
  usePageTitle("Profil");

  const [activeTab, setActiveTab] = useState("profile");

  const [orders, setOrders] = useState<Order[]>([]);

  const [loadingOrders, setLoadingOrders] = useState(true);

  const location = useLocation();

  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location]);

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const { data } = await API.get<Order[]>("/orders/myorders");
        setOrders(data);
      } catch (error) {
        console.error("Sifarişlər yüklənərkən xəta:", (error as Error).message);
      } finally {
        setLoadingOrders(false);
      }
    };

    if (user) fetchMyOrders();
  }, [user]);

  const markCancelled = (orderId: string) =>
    setOrders((current) =>
      current.map((order): Order =>
        order._id === orderId ? { ...order, status: "cancelled" } : order,
      ),
    );

  if (!user) return <Navigate to="/auth" replace />;

  return (
    <div className="bg-[#f8faff] py-12 md:py-20">
      <div className="max-w-7xl mx-auto px-4 flex flex-col lg:flex-row gap-8">
        <ProfileSidebar
          user={user}
          activeTab={activeTab}
          onSelect={setActiveTab}
        />

        <div className="flex-1 min-w-0 space-y-6">
          {activeTab === "profile" && (
            <ProfileInfo user={user} orders={orders} />
          )}
          {activeTab === "orders" && (
            <OrderHistory
              orders={orders}
              isLoading={loadingOrders}
              onCancelled={markCancelled}
            />
          )}
          {activeTab === "settings" && <AccountSettings user={user} />}
        </div>
      </div>
    </div>
  );
};
