import { toast } from "react-hot-toast";

export function showSuccess(
  message: string
) {
  toast.dismiss();
  toast.success(message);
}

export function showError(
  message: string
) {
  toast.dismiss();
  toast.error(message);
}