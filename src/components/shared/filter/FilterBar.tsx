
import { SlidersHorizontal, RefreshCw, X, ChevronDown, Check, CalendarDays, Search } from "lucide-react";
import { Button } from "../../ui/button";
import { Calendar } from "../../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../../ui/popover";
import { Separator } from "../../ui/separator";
import { cn } from "@/shared/lib/utils";

export interface FilterChip {
  label: string;
  onRemove: () => void;
}

export interface FilterBarField {
  key: string;
  label: string;
  type: "text" | "select" | "date" | "custom";
  value: any;
  onChange: (v: any) => void;
  options?: { label: string; value: string }[]; // for select
  render?: () => React.ReactNode; // for custom
  className?: string;
}

export interface FilterBarProps {
  fields: FilterBarField[];
  chips?: FilterChip[];
  onClear?: () => void;
  onRefresh?: () => void;
  columnToggles?: {
    columns: { key: string; label: string }[];
    visible: Set<string>;
    onToggle: (key: string) => void;
  };
  className?: string;
}

export function FilterBar({ fields, chips, onClear, onRefresh, columnToggles, className }: FilterBarProps) {
  const hasFilters = chips && chips.length > 0;

  const isInlineSearchField = (field: FilterBarField) => {
    if (field.type !== "text") return false;
    const byLabel = /documento|persona|paciente|id factura|id lote|lote/i.test(field.label);
    const byKey = /document|cedula|persona|patient|invoiceid|idfactura|loteid|idlote|lote/i.test(field.key);
    return byLabel || byKey;
  };

  const getInlineSearchPlaceholder = (field: FilterBarField) => {
    const meta = `${field.key} ${field.label}`.toLowerCase();
    if (meta.includes("loteid") || meta.includes("idlote") || meta.includes("id lote") || meta.includes("lote")) {
      return "Buscar id lote...";
    }
    if (meta.includes("invoiceid") || meta.includes("idfactura") || meta.includes("id factura")) {
      return "Buscar id factura...";
    }
    if (meta.includes("paciente") || meta.includes("persona")) {
      return "Buscar paciente...";
    }
    return "Buscar documento o paciente...";
  };

  const inlineSearchFields = fields.filter(isInlineSearchField);
  const modalFields = fields.filter((field) => !isInlineSearchField(field));

  const primaryInlineSearchField =
    inlineSearchFields.find((field) => String(field.value ?? "").trim().length > 0) ??
    inlineSearchFields.find((field) => /document|cedula|paciente|persona|patient/i.test(`${field.key} ${field.label}`)) ??
    inlineSearchFields[0];

  const inlineSearchPlaceholder = (() => {
    const meta = inlineSearchFields.map((f) => `${f.key} ${f.label}`.toLowerCase()).join(" ");
    const hasLote = /loteid|idlote|id lote|lote/.test(meta);
    const hasInvoice = /invoiceid|idfactura|id factura/.test(meta);
    const hasPatient = /paciente|persona|patient/.test(meta);
    const hasDocument = /document|cedula/.test(meta);

    if (hasLote && (hasInvoice || hasPatient || hasDocument)) return "Buscar id lote, id factura, paciente o documento...";
    if (hasLote) return "Buscar id lote...";
    if (hasInvoice && (hasPatient || hasDocument)) return "Buscar id factura, paciente o documento...";
    if (hasInvoice) return "Buscar id factura...";
    if (hasPatient && hasDocument) return "Buscar paciente o documento...";
    if (hasPatient) return "Buscar paciente...";
    if (hasDocument) return "Buscar documento...";
    return primaryInlineSearchField ? getInlineSearchPlaceholder(primaryInlineSearchField) : "Buscar...";
  })();

  const handleInlineSearchChange = (value: string) => {
    if (!primaryInlineSearchField) return;
    primaryInlineSearchField.onChange(value);
    // Prevent strict AND filtering when multiple text filters exist.
    inlineSearchFields.forEach((field) => {
      if (field.key !== primaryInlineSearchField.key && String(field.value ?? "") !== "") {
        field.onChange("");
      }
    });
  };

  const normalizeLocalDate = (date: Date): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const parseDateValue = (value: unknown): Date | undefined => {
    if (value instanceof Date) return normalizeLocalDate(value);
    if (typeof value !== "string" || !value) return undefined;
    const [year, month, day] = value.split("-").map(Number);
    if (!year || !month || !day) return undefined;
    const parsed = new Date(year, month - 1, day);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  };

  return (
    <div className={cn("flex flex-wrap items-start gap-1.5 min-h-[36px]", className)}>
      {/* ── Inline search fields (outside popover) ── */}
      {primaryInlineSearchField && (
        <div key="inline-search" className="relative shrink-0">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/70" />
          <input
            type="text"
            className="h-8 w-[12.5rem] max-w-[42vw] rounded-md border border-border focus:ring-2 focus:ring-blue-500 focus:outline-none bg-background text-xs pl-8 pr-2"
            value={primaryInlineSearchField.value ?? ""}
            onChange={(e) => handleInlineSearchChange(e.target.value)}
            placeholder={inlineSearchPlaceholder}
          />
        </div>
      )}

      {/* ── Filter popover ── */}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "h-8 gap-1.5 text-xs font-medium shrink-0 px-2.5 border border-transparent dark:hover:bg-zinc-300/10 dark:hover:text-white hover:bg-muted/10 dark:hover:border-primary",
              hasFilters ? "text-primary" : "text-muted-foreground"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filtros
            {hasFilters && (
              <span className="h-4 min-w-[1rem] rounded-full bg-primary text-primary-foreground text-[0.5625rem] flex items-center justify-center font-bold leading-none">
                {chips.length}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          sideOffset={6}
          className="w-[min(96vw,30rem)] max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain p-5 shadow-xl z-[10] border-primary"
        >
          <p className="text-[0.625rem] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Filtros
          </p>
          <div className="flex flex-wrap gap-4">
            {modalFields.map((field) => (
              <div key={field.key} className="flex flex-col gap-1 min-w-[12.5rem]">
                <span className="text-[0.625rem] font-semibold uppercase tracking-wider text-muted-foreground/70">{field.label}</span>
                {field.type === "select" ? (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-full flex justify-between items-center px-2 text-xs hover:bg-transparent text-left"
                      >
                        <span className={field.value ? "text-left text-foreground text-sm w-full" : "text-left text-muted-foreground w-full"}>
                          {field.options?.find(opt => opt.value === field.value)?.label || "Seleccionar"}
                        </span>
                        <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-44 p-1 z-[60] border-primary">
                      {field.options?.map(opt => (
                        <button
                          key={field.key + '-' + opt.value}
                          type="button"
                          onClick={e => {
                            e.preventDefault();
                            field.onChange(opt.value);
                          }}
                          className={cn(
                            "flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs hover:bg-muted justify-start text-left",
                            field.value === opt.value ? "bg-primary/10 text-primary font-semibold" : ""
                          )}
                          tabIndex={-1}
                        >
                          <div className={cn(
                            "h-3.5 w-3.5 rounded border flex items-center justify-center shrink-0",
                            field.value === opt.value ? "bg-primary border-primary" : "border-input"
                          )}>
                            {field.value === opt.value && <Check className="h-2.5 w-2.5 text-primary-foreground" />}
                          </div>
                          <span className="text-left">{opt.label}</span>
                        </button>
                      ))}
                    </PopoverContent>
                  </Popover>
                ) : field.type === "date" ? (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-full flex justify-between items-center px-2 text-xs hover:bg-transparent text-left"
                      >
                        <span className={field.value ? "text-left text-foreground text-sm w-full" : "text-left text-muted-foreground w-full"}>
                          {parseDateValue(field.value)?.toLocaleDateString() || "Seleccionar fecha"}
                        </span>
                        <CalendarDays className="h-3 w-3 text-muted-foreground shrink-0" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-auto p-0 z-[60] border-primary">
                      <Calendar
                        mode="single"
                        selected={parseDateValue(field.value)}
                        onSelect={(date) => field.onChange(date ? normalizeLocalDate(date) : undefined)}
                        disabled={(date) => {
                          const minDate = field.key === "dateTo"
                            ? parseDateValue(fields.find((f) => f.key === "dateFrom")?.value)
                            : undefined;
                          const maxDate = field.key === "dateFrom"
                            ? parseDateValue(fields.find((f) => f.key === "dateTo")?.value)
                            : undefined;

                          if (minDate && date < minDate) return true;
                          if (maxDate && date > maxDate) return true;
                          return false;
                        }}
                        initialFocus={false}
                      />
                    </PopoverContent>
                  </Popover>
                ) : (
                  <input
                    type="text"
                    className="h-8 rounded-md border border-input bg-background text-xs px-2"
                    value={field.value}
                    onChange={e => field.onChange(e.target.value)}
                    tabIndex={-1} // prevent auto-focus
                  />
                )}
              </div>
            ))}
            {columnToggles && (
              <div className="flex flex-col gap-1 min-w-[12.5rem]">
                <span className="text-[0.625rem] font-semibold uppercase tracking-wider text-muted-foreground/70">Columnas</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 w-full flex justify-between items-center px-2 text-xs hover:bg-transparent"
                    >
                      <span className={columnToggles.visible.size === columnToggles.columns.length ? "text-muted-foreground" : "text-foreground text-sm"}>
                        {columnToggles.visible.size === columnToggles.columns.length
                          ? "Todas visibles"
                          : `${columnToggles.visible.size} de ${columnToggles.columns.length} visibles`}
                      </span>
                      <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="start" className="w-44 p-1 z-[60] border-primary">
                    {columnToggles.columns.map(({ key, label }) => (
                      <button
                        key={key}
                        type="button"
                        onClick={e => {
                          e.preventDefault();
                          columnToggles.onToggle(key);
                        }}
                        className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs hover:bg-muted"
                        tabIndex={-1}
                      >
                        <div className={cn(
                          "h-3.5 w-3.5 rounded border flex items-center justify-center shrink-0",
                          columnToggles.visible.has(key) ? "bg-primary border-primary" : "border-input"
                        )}>
                          {columnToggles.visible.has(key) && <Check className="h-2.5 w-2.5 text-primary-foreground" />}
                        </div>
                        {label}
                      </button>
                    ))}
                  </PopoverContent>
                </Popover>
              </div>
            )}
          </div>
          {hasFilters && (
            <>
              <Separator className="my-4" />
              <div className="flex justify-end">
                {onClear && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1.5 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 px-2.5"
                    onClick={onClear}
                  >
                    <X className="h-3 w-3" />
                    Limpiar filtros
                  </Button>
                )}
              </div>
            </>
          )}
        </PopoverContent>
      </Popover>

      <Separator orientation="vertical" className="h-5 self-center" />

      {/* ── Active filter chips ── */}
      <div className="flex flex-1 items-center gap-1.5 overflow-x-auto min-w-0 py-0.5 scrollbar-none self-center">
        {(!chips || chips.length === 0) && (
          <span className="text-sm text-muted-foreground/40 select-none whitespace-nowrap">
            Sin filtros activos
          </span>
        )}
        {chips && chips.map((chip) => (
          <span
            key={chip.label}
            className="inline-flex items-center gap-1 h-6 pl-2 pr-1 rounded-md border border-input bg-muted text-sm text-muted-foreground whitespace-nowrap shrink-0"
          >
            {chip.label}
            <button
              onClick={chip.onRemove}
              className="flex items-center justify-center rounded hover:bg-foreground/10 transition-colors p-0.5"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          </span>
        ))}
      </div>

      {/* ── Right controls ── */}
      <div className="flex items-center gap-0.5 shrink-0 self-center ml-auto">
        <Separator orientation="vertical" className="h-5 mr-1 self-center" />
        {onRefresh && (
          <Button
            size="sm"
            variant="ghost"
            className="min-h-8 h-auto gap-1.5 text-xs px-2.5 py-1 text-muted-foreground hover:text-foreground border border-transparent dark:hover:text-white hover:bg-muted/70 dark:hover:border-primary"
            onClick={onRefresh}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Actualizar
          </Button>
        )}
        {hasFilters && onClear && (
          <Button
            size="sm"
            variant="ghost"
            className="min-h-8 h-auto gap-1 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 px-2.5 py-1"
            onClick={onClear}
          >
            <X className="h-3 w-3" />
            Limpiar
          </Button>
        )}
      </div>
    </div>
  );
}
