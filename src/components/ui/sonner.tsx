import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          // Default / info — pastel sky blue
          toast:
            "group toast group-[.toaster]:bg-sky-50 group-[.toaster]:text-sky-900 group-[.toaster]:border-sky-200 group-[.toaster]:shadow-md",
          description: "group-[.toast]:text-inherit group-[.toast]:opacity-80",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
          // Variant overrides
          success: "!bg-emerald-50 !border-emerald-200 !text-emerald-800",
          error: "!bg-rose-50 !border-rose-200 !text-rose-800",
          warning: "!bg-amber-50 !border-amber-200 !text-orange-800",
          info: "!bg-sky-50 !border-sky-200 !text-sky-800",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
