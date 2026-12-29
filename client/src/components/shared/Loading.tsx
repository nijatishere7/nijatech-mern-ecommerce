// Icons
import { Loader2 } from "lucide-react";

export const Loading = ({ text = "Yüklənir..." }) => (
  <div
    role="status"
    className="flex items-center justify-center gap-3 py-20 font-medium text-muted"
  >
    <Loader2 className="animate-spin text-primary" />
    {text}
  </div>
);
