// What the API sends. Keep in sync with server/models and server/controllers.
export type Role = "user" | "admin";

export type User = {
  _id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  address?: string;
  avatar?: string;
};

// In the admin's list.
export type AdminUser = User & { createdAt: string };

export type Product = {
  _id: string;
  title: string;
  price: number;
  discountedPrice: number | null;
  discountPercentage: number | null;
  stock?: number | null; // missing or null: not tracked, so there is no limit
  description: string;
  rating: number;
  images: string[];
  brand: string;
  category: string;
  ram: string | null;
  processor: string | null;
  screen: string | null;
  memory: string | null;
  vram: string | null;
  weight: number | null;
  specs?: { label: string; value: string }[]; // what the fields above can't hold
  createdAt: string;
};

type NumberField = "price" | "discountedPrice" | "stock" | "rating" | "weight";

// What the admin's form holds and sends. The server turns the text of an input
// into a number.
export type ProductFields = Omit<
  Product,
  "_id" | "createdAt" | "discountPercentage" | "specs" | NumberField
> & { [Field in NumberField]?: Product[Field] | string };

export type OrderStatus = "processing" | "shipped" | "delivered" | "cancelled";

export type OrderItem = {
  _id: string;
  product: string;
  name: string;
  qty: number;
  price: number;
  image?: string;
};

export type Order = {
  _id: string;
  orderItems: OrderItem[];
  totalPrice: number;
  status: OrderStatus;
  // Missing once the customer's account is deleted.
  recipientName?: string;
  address?: string;
  phone?: string;
  createdAt: string;
};

// In the admin's list. The customer is null once the account is deleted.
export type AdminOrder = Order & {
  user: Pick<User, "_id" | "name" | "email" | "phone"> | null;
};

export type Notification = {
  _id: string;
  type: "order" | "user";
  createdAt: string;
  name?: string;
  email?: string;
};

export type Stats = {
  revenue: number;
  orders: number;
  users: number;
  products: number;
  soldOut: number;
  discounted: number;
  thisMonth: { revenue: number; orders: number; users: number };
  sales: { year: number; month: number; total: number; orders: number }[];
};

export type Paging = { total: number; page: number; pages: number };

export type ListFilters = {
  page: number;
  search?: string;
  status?: string;
  days?: string;
  category?: string;
  role?: string;
  sort?: string;
};

export type CartItem = Pick<Product, "_id" | "title" | "price" | "category" | "brand"> & {
  image?: string;
  quantity: number;
};
