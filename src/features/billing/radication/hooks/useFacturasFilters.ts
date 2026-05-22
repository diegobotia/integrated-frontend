import { FacturasFiltersBarProps } from "@/features/billing/radication/types/radication.types";
import { FilterBarField, FilterChip } from "@/components/shared";
import { FILTER_OPTIONS, ROWS_PER_PAGE_OPTIONS } from "@/shared/lib/utils/constants";

function toLocalDateInput(date?: Date): string {
    if (!date) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function fromLocalDateInput(value: string): Date | undefined {
    if (!value) return undefined;
    const [year, month, day] = value.split("-").map(Number);
    if (!year || !month || !day) return undefined;
    const parsed = new Date(year, month - 1, day);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function normalizeDateValue(value: unknown): Date | undefined {
    if (!value) return undefined;
    if (value instanceof Date) {
        return new Date(value.getFullYear(), value.getMonth(), value.getDate());
    }
    if (typeof value === "string") return fromLocalDateInput(value);
    return undefined;
}

export function useFacturasFilters(props: FacturasFiltersBarProps) {
    const {
        dateFrom,
        dateTo,
        cedula,
        idFactura,
        filtroCufe,
        filtroCuv,
        pageSize,
        visibleCols,
        onToggleCol,
        onDateFromChange,
        onDateToChange,
        onCedulaChange,
        onIdFacturaChange,
        onFiltroCufeChange,
        onFiltroCuvChange,
        onPageSizeChange,
        onLimpiar,
        onRefresh,
    } = props;

    const fields: FilterBarField[] = [
        {
            key: "dateFrom",
            label: "Desde",
            type: "date",
            value: toLocalDateInput(dateFrom),
            onChange: (v: unknown) => onDateFromChange(normalizeDateValue(v)),
        },
        {
            key: "dateTo",
            label: "Hasta",
            type: "date",
            value: toLocalDateInput(dateTo),
            onChange: (v: unknown) => onDateToChange(normalizeDateValue(v)),
        },
        {
            key: "idFactura",
            label: "ID Factura",
            type: "text",
            value: idFactura,
            onChange: onIdFacturaChange,
        },
        {
            key: "cedula",
            label: "Documento",
            type: "text",
            value: cedula,
            onChange: onCedulaChange,
        },
        {
            key: "filtroCufe",
            label: "CUFE",
            type: "select",
            value: filtroCufe,
            onChange: onFiltroCufeChange,
            options: [
                ...FILTER_OPTIONS.map(({ value, label }) => ({ value, label })),
            ],
        },
        {
            key: "filtroCuv",
            label: "CUV",
            type: "select",
            value: filtroCuv,
            onChange: onFiltroCuvChange,
            options: [
                ...FILTER_OPTIONS.map(({ value, label }) => ({ value, label })),
            ],
        },
        {
            key: "pageSize",
            label: "Filas por página",
            type: "select",
            value: String(pageSize),
            onChange: (v: string) => onPageSizeChange(Number(v)),
            options: [
                ...ROWS_PER_PAGE_OPTIONS.map(({ value, label }) => ({ value, label })),
            ],
        },
    ];

    const chips: FilterChip[] = [];
    if (idFactura) chips.push({ label: `ID: ${idFactura}`, onRemove: () => onIdFacturaChange("") });
    if (cedula) chips.push({ label: `Doc: ${cedula}`, onRemove: () => onCedulaChange("") });
    if (filtroCufe !== "all") chips.push({ label: `CUFE: ${filtroCufe}`, onRemove: () => onFiltroCufeChange("all") });
    if (filtroCuv !== "all") chips.push({ label: `CUV: ${filtroCuv}`, onRemove: () => onFiltroCuvChange("all") });
    if (dateFrom) chips.push({ label: `Desde: ${dateFrom.toLocaleDateString()}`, onRemove: () => onDateFromChange(undefined) });
    if (dateTo) chips.push({ label: `Hasta: ${dateTo.toLocaleDateString()}`, onRemove: () => onDateToChange(undefined) });

    return {
        fields,
        chips,
        visibleCols,
        onToggleCol,
        onLimpiar,
        onRefresh
    };
}