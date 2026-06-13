"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Button } from "@/components/ui";
import { Download, Loader2 } from "lucide-react";
import { ENDPOINTS } from "@/shared/lib/api/config";
import { axiosClient } from "@/shared/services/httpClient";

interface FilePreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  archivoId: string | null | undefined;
  title?: string;
}

export function FilePreviewDialog({
  open,
  onOpenChange,
  archivoId,
  title = "Vista Previa de Archivo",
}: FilePreviewDialogProps) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [contentType, setContentType] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !archivoId) return;

    let revoked = false;
    setLoading(true);
    setError(null);
    setObjectUrl(null);

    axiosClient
      .get<Blob>(ENDPOINTS.archivos.byId(archivoId), { responseType: "blob" })
      .then((res) => {
        if (revoked) return;
        const blob = res.data;
        const ct = (res.headers["content-type"] as string | undefined) ?? blob.type ?? "application/octet-stream";
        setContentType(ct);
        setObjectUrl(URL.createObjectURL(blob));
      })
      .catch(() => {
        if (!revoked) setError("No se pudo cargar el archivo.");
      })
      .finally(() => {
        if (!revoked) setLoading(false);
      });

    return () => {
      revoked = true;
    };
  }, [open, archivoId]);

  // Liberar el Object URL al cerrar o al cambiar de archivo
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  if (!archivoId) return null;

  const isPdf = contentType.includes("pdf");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="flex-1 min-h-0 w-full overflow-hidden flex flex-col items-center justify-center p-1 bg-zinc-50 rounded-lg min-h-[70vh]">
          {loading && (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="text-sm">Cargando archivo…</span>
            </div>
          )}

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          {objectUrl && !loading && (
            isPdf ? (
              <iframe
                src={`${objectUrl}#toolbar=0`}
                className="w-full h-[70vh] rounded-md border bg-white"
                title={title}
              />
            ) : (
              <div className="flex justify-center items-center overflow-auto max-h-[70vh] w-full bg-white rounded-md border p-2">
                <img
                  src={objectUrl}
                  alt={title}
                  className="max-w-full max-h-[68vh] object-contain rounded"
                />
              </div>
            )
          )}
        </div>

        <DialogFooter className="flex sm:justify-end items-center gap-2">
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
