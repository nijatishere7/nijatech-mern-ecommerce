// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useState } from "react";

// Redux
import { useGetNotificationsQuery } from "@/redux/services/adminApi";

// Icons
import {
  Bell,
  Clock,
  ArrowRight,
  ShoppingCart,
  User as UserIcon,
} from "lucide-react";

// React Router
import { Link } from "react-router";

// Components
import { ErrorMessage, Loading, Pagination } from "@/components/shared";

// Utils
import { describeNotification } from "@/utils";

export const NotificationsPage = () => {
  usePageTitle("Bildirişlər");

  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useGetNotificationsQuery(page);

  const notifications = (data?.notifications ?? []).map((notification) => ({
    ...notification,
    ...describeNotification(notification),
  }));

  if (isLoading) return <Loading />;

  if (isError)
    return (
      <ErrorMessage
        text="Bildirişləri yükləmək mümkün olmadı."
        onRetry={refetch}
      />
    );

  return (
    <div className="md:p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Bell className="text-primary" /> Bildirişlər
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Sistemdə baş verən ən son yeniliklər və fəaliyyətlər.
          </p>
        </div>
        <span className="whitespace-nowrap text-xs font-bold bg-blue-50 text-primary px-3 py-1.5 rounded-full">
          Cəmi {data?.total ?? 0} bildiriş
        </span>
      </div>

      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.map((n) => (
            <Link
              key={n._id}
              to={n.link}
              className="group bg-white border border-gray-100 p-4 rounded-xl shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer flex items-center justify-between"
            >
              <div className="min-w-0 flex items-center gap-4">
                <div
                  className={`size-12 rounded-full shrink-0 flex items-center justify-center ${
                    n.type === "order"
                      ? "bg-orange-100 text-orange-600"
                      : "bg-purple-100 text-purple-600"
                  }`}
                >
                  {n.type === "order" ? (
                    <ShoppingCart size={20} />
                  ) : (
                    <UserIcon size={20} />
                  )}
                </div>
                <div className="min-w-0 wrap-break-word">
                  <h3 className="font-bold text-slate-700 group-hover:text-primary transition-colors">
                    {n.title}
                  </h3>
                  <p className="text-sm text-slate-500 mt-0.5">{n.desc}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500 tracking-wider">
                      <Clock size={12} /> {n.time}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-slate-300 group-hover:text-primary transition-colors">
                <ArrowRight size={20} />
              </div>
            </Link>
          ))
        ) : (
          <div className="text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
            <div className="size-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
              <Bell className="text-slate-300" size={30} />
            </div>
            <p className="text-slate-500 font-medium">
              Hələ ki, heç bir bildiriş yoxdur.
            </p>
          </div>
        )}
      </div>
      <Pagination page={data?.page} pages={data?.pages} onChange={setPage} />
    </div>
  );
};
