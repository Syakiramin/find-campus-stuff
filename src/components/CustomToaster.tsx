import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast";

export function CustomToaster() {
  const { toasts, dismiss } = useToast();

  // AUTO CLOSE: hilang otomatis setelah 3 detik
  useEffect(() => {
    const timers = toasts.map(
      (toast) => setTimeout(() => dismiss(toast.id), 3000) // 3000ms = 3 detik
    );
    return () => timers.forEach(clearTimeout);
  }, [toasts, dismiss]);

  return (
    <ToastProvider>
      {toasts.map(({ id, title, description, action, ...props }) => (
        <Toast key={id} {...(props as any)} className="fixed inset-0 flex items-center justify-center z-[9999] bg-black/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl shadow-2xl p-6 max-w-sm w-full text-center">
            {title && <ToastTitle className="text-lg font-semibold mb-2">{title}</ToastTitle>}
            {description && <ToastDescription className="text-sm">{description}</ToastDescription>}
            {action}
            <div className="mt-4 flex justify-center">
              <ToastClose className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded-md">Tutup</ToastClose>
            </div>
          </div>
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}
