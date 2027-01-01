// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useListFilters } from "@/hooks/useListFilters";

// React Router
import { useSearchParams } from "react-router";

// Redux
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import {
  useSearchUsersQuery,
  useDeleteUserMutation,
  useUpdateUserRoleMutation,
} from "@/redux/services/userApi";

// Toast
import toast from "react-hot-toast";

// Icons
import {
  Users,
  ShieldCheck,
  User as UserIcon,
  Trash2,
  Search,
  Mail,
  ShieldAlert,
} from "lucide-react";

// Components
import { StatCard } from "../StatCard";
import { EmptyList } from "../EmptyList";
import { PhoneText } from "../PhoneText";
import { ErrorMessage, Loading, Pagination } from "@/components/shared";

// Utils
import { ROLE_LABELS, formatDate, getErrorMessage } from "@/utils";
import { confirmAction } from "@/utils/confirm";

// Types
import type { User } from "@/types";

export const UsersPage = () => {
  usePageTitle("İstifadəçilər");

  const [searchParams] = useSearchParams();

  const {
    filters,
    searchText,
    hasFilters,
    setFilter,
    setSearch,
    setPage,
    reset,
  } = useListFilters(searchParams.get("search") ?? "");

  const { data, isLoading, isError, refetch } = useSearchUsersQuery(filters);

  const counts = data?.counts;

  const [deleteUser] = useDeleteUserMutation();

  const [updateRole] = useUpdateUserRoleMutation();

  const { user: currentUser } = useSelector((state: RootState) => state.auth);

  const handleDelete = async (id: string) => {
    const isConfirmed = await confirmAction({
      title: "Əminsiniz?",
      text: "Bu istifadəçi tamamilə silinəcək!",
      confirmText: "Bəli, sil!",
      isDanger: true,
    });

    if (isConfirmed) {
      try {
        await deleteUser(id).unwrap();
        toast.success("İstifadəçi uğurla silindi!");
      } catch (err) {
        toast.error(getErrorMessage(err) || "Silinmə zamanı xəta baş verdi.");
      }
    }
  };

  const handleRoleChange = async ({ _id: id, name, role: oldRole }: User) => {
    const role = oldRole === "admin" ? "user" : "admin";

    const isConfirmed = await confirmAction(
      role === "admin"
        ? {
            title: `${name} admin olsun?`,
            text: "O, bütün məhsulları, sifarişləri və istifadəçiləri idarə edə biləcək.",
          }
        : {
            title: `${name} adi istifadəçi olsun?`,
            text: "O, admin panelinə daxil ola bilməyəcək.",
          },
    );
    if (!isConfirmed) return;

    try {
      await updateRole({ id, role }).unwrap();
      toast.success("İstifadəçi rolu yeniləndi!");
    } catch (err) {
      toast.error(getErrorMessage(err) || "Rol dəyişdirilə bilmədi.");
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <h1 className="text-xl font-bold tracking-wide md:sr-only">İstifadəçilər</h1>
      <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-6">
        <StatCard
          title={<PhoneText short="Cəmi">Toplam İstifadəçi</PhoneText>}
          value={counts && counts.user + counts.admin}
          icon={<Users />}
        />
        <StatCard
          title="Adminlər"
          value={counts?.admin}
          icon={<ShieldCheck />}
        />
        <StatCard
          title={<PhoneText short="Adi">Adi İstifadəçilər</PhoneText>}
          value={counts?.user}
          icon={<UserIcon />}
        />
      </div>

      <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col lg:flex-row items-center gap-3 md:gap-4">
        <div className="relative flex-1 w-full">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            size={18}
          />
          <input
            type="text"
            placeholder="Ad və ya email ilə axtar..."
            aria-label="İstifadəçi axtar"
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-base sm:text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-all"
            value={searchText}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          <select
            aria-label="Rol"
            className="flex-1 min-w-0 lg:flex-none pl-4 py-2.5 bg-slate-50 border border-r-12 border-transparent ring-1 ring-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary/40 font-medium md:font-bold text-slate-600 text-base sm:text-sm cursor-pointer hover:bg-slate-100 transition-colors"
            value={filters.role ?? ""}
            onChange={(e) => setFilter("role", e.target.value)}
          >
            <option value="">Bütün Rollar</option>
            <option value="admin">Adminlər</option>
            <option value="user">İstifadəçilər</option>
          </select>
          <select
            aria-label="Sırala"
            className="flex-1 min-w-0 lg:flex-none pl-4 py-2.5 bg-slate-50 border border-r-12 border-transparent ring-1 ring-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary/40 font-medium md:font-bold text-slate-600 text-base sm:text-sm cursor-pointer hover:bg-slate-100 transition-colors"
            value={filters.sort ?? ""}
            onChange={(e) => setFilter("sort", e.target.value)}
          >
            <option value="">Ən yeni</option>
            <option value="oldest">Ən köhnə</option>
            <option value="name-asc">Ad (A-Z)</option>
            <option value="name-desc">Ad (Z-A)</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <Loading />
      ) : isError ? (
        <ErrorMessage text="İstifadəçiləri yükləmək mümkün olmadı." onRetry={refetch} />
      ) : data?.users.length === 0 ? (
        <EmptyList
          text="Heç bir istifadəçi tapılmadı."
          onReset={hasFilters ? reset : undefined}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-x-auto">
          <table className="card-table w-full text-left">
            <thead className="bg-slate-50/50 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">İstifadəçi</th>
                <th className="px-6 py-4 text-center">Rol</th>
                <th className="px-6 py-4 text-center">Qoşulma Tarixi</th>
                <th className="px-6 py-4 text-right">Fəaliyyət</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 max-md:divide-line text-sm">
              {data?.users.map((user) => (
                <tr
                  key={user._id}
                  className="hover:bg-slate-50/50 transition-colors group"
                >
                  {/* On phones the role stands beside the name, above the email. */}
                  <td className="max-md:row-start-1 max-md:col-span-full px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="size-10 shrink-0 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <UserIcon className="text-slate-500" size={20} />
                        )}
                      </div>
                      <div className="min-w-0 max-md:wrap-anywhere">
                        <p className="max-md:pr-20 font-bold text-slate-800">
                          {user.name}
                        </p>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Mail size={10} className="shrink-0" /> {user.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td
                    data-label="Rol"
                    className="cell-end max-md:row-start-1 max-md:col-start-2 max-md:self-start max-md:before:hidden px-6 py-4 text-center"
                  >
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.role === "admin"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-tint/60 text-primary"
                      }`}
                    >
                      {ROLE_LABELS[user.role]}
                    </span>
                  </td>
                  <td
                    data-label="Qoşulma Tarixi"
                    className="px-6 py-4 text-slate-500 font-medium text-center"
                  >
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                    {user._id !== currentUser?._id && (
                      <button
                        onClick={() => handleRoleChange(user)}
                        className="inline-flex items-center gap-1.5 p-3 md:p-2 text-xs font-bold whitespace-nowrap hover:bg-amber-50 text-slate-600 hover:text-amber-700 rounded-lg transition-all"
                      >
                        <ShieldAlert size={16} />
                        {user.role === "admin" ? "Adi istifadəçi et" : "Admin et"}
                      </button>
                    )}
                    {/* The server refuses to delete an admin. */}
                    {user.role !== "admin" && (
                      <button
                        onClick={() => handleDelete(user._id)}
                        aria-label="Sil"
                        className="p-3 md:p-2 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={data?.page} pages={data?.pages} onChange={setPage} />
    </div>
  );
};
