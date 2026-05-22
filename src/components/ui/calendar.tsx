import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/shared/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  const usesDropdownCaption =
    typeof props.captionLayout === "string" && props.captionLayout.startsWith("dropdown");

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-2.5", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-3",
        caption: usesDropdownCaption
          ? "flex items-center justify-between gap-2 pt-1"
          : "flex items-center justify-center gap-2 pt-1",
        caption_label: usesDropdownCaption
          ? "sr-only"
          : "text-sm font-semibold text-slate-700",
        caption_dropdowns: "flex items-center gap-1 w-full",
        dropdown: "h-8 rounded-md border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 outline-none transition-colors hover:border-slate-300 focus:border-sky-400",
        dropdown_month: "w-full flex flex-col",
        dropdown_year: "w-full flex flex-col",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "h-7 w-7 border-slate-200 bg-white p-0 text-slate-600 opacity-100 hover:bg-slate-50 hover:text-slate-900",
        ),
        nav_button_previous: usesDropdownCaption ? "static" : "absolute left-1",
        nav_button_next: usesDropdownCaption ? "static" : "absolute right-1",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell: "text-slate-500 rounded-md w-9 font-medium text-[0.72rem]",
        row: "flex w-full mt-2",
        cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-sky-100 [&:has([aria-selected])]:bg-sky-600 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day: cn(buttonVariants({ variant: "ghost" }), "h-9 w-9 p-0 font-normal aria-selected:opacity-100"),
        day_range_end: "day-range-end",
        day_selected:
          "bg-sky-600 text-white hover:bg-sky-600 hover:text-white focus:bg-sky-600 focus:text-white",
        day_today: "bg-slate-900 text-white",
        day_outside:
          "day-outside text-slate-400 opacity-70 aria-selected:bg-sky-100 aria-selected:text-slate-500 aria-selected:opacity-100",
        day_disabled: "text-slate-300 opacity-60",
        day_range_middle: "aria-selected:bg-sky-600 aria-selected:text-white",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: () => <ChevronLeft className="h-4 w-4" />,
        IconRight: () => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
