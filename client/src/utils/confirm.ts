// Swal
import Swal from "sweetalert2";

type Question = {
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean; // deletes or cancels something for good
};

// Asks before something happens and returns the answer. Not in utils/index.ts,
// so pages without questions don't load SweetAlert.
export const confirmAction = async ({
  title,
  text,
  confirmText = "Bəli",
  cancelText = "Xeyr",
  isDanger = false,
}: Question) => {
  const { isConfirmed } = await Swal.fire({
    titleText: title, // "title" would run HTML, for example from a user's name
    text,
    icon: isDanger ? "warning" : "question",
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    confirmButtonColor: isDanger ? "#dc2626" : "#5a2a55",
    cancelButtonColor: "#655a66",
  });
  return isConfirmed;
};
