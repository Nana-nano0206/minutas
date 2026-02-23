"use client"

import { useState, useEffect, useCallback } from "react"
import { useAuth } from "@/lib/auth-context"
import {
  getSolicitudesApertura,
  addSolicitudCierre,
} from "@/lib/data"
import type { SolicitudApertura } from "@/lib/types"
import { ArrowLeft, Eye, DoorClosed, X } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

export default function SolicitudCierrePage() {
  const { user } = useAuth()
  const [solicitudes, setSolicitudes] = useState<SolicitudApertura[]>([])
  const [detailTarget, setDetailTarget] = useState<SolicitudApertura | null>(null)
  const [closeTarget, setCloseTarget] = useState<SolicitudApertura | null>(null)
  const [novedades, setNovedades] = useState("")

  const refresh = useCallback(() => {
    if (!user) return
    const all = getSolicitudesApertura()
    setSolicitudes(
      all.filter(
        (s) =>
          s.funcionarioId === user.id &&
          (s.estado === "Pendiente" || s.estado === "Aceptada" || s.estado === "En proceso")
      )
    )
  }, [user])

  useEffect(() => {
    refresh()
  }, [refresh])

  if (!user) return null

  const handleClose = () => {
    if (!closeTarget) return
    addSolicitudCierre({
      aperturaId: closeTarget.id,
      funcionarioId: user.id,
      novedades,
      estado: "Pendiente",
      fechaHora: new Date().toISOString(),
    })
    toast.success("Solicitud de cierre enviada")
    setCloseTarget(null)
    setNovedades("")
    refresh()
  }

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "Pendiente":
        return "bg-chart-3/20 text-chart-3"
      case "Aceptada":
      case "En proceso":
        return "bg-primary/10 text-primary"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/funcionario"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Solicitud de Cierre</h1>
      </div>

      {solicitudes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-12 shadow-sm">
          <DoorClosed className="mb-3 h-12 w-12 text-muted-foreground/50" />
          <p className="text-muted-foreground">No hay solicitudes abiertas</p>
          <Link
            href="/funcionario/solicitud-apertura"
            className="mt-4 text-sm font-medium text-primary hover:underline"
          >
            Crear una solicitud de apertura
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {solicitudes.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between rounded-xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-card-foreground">
                    Ambiente {s.ambiente} - Piso {s.piso}
                  </p>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${getEstadoColor(s.estado)}`}
                  >
                    {s.estado}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {s.nombres} {s.apellidos} | {s.tipoEvento} |{" "}
                  {new Date(s.fechaHora).toLocaleString("es-CO")}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setDetailTarget(s)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                  aria-label="Detalles"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    setCloseTarget(s)
                    setNovedades("")
                  }}
                  className="rounded-lg p-2 text-primary hover:bg-primary/10 transition-colors"
                  aria-label="Solicitar cierre"
                >
                  <DoorClosed className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {detailTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-card-foreground">Detalles de Solicitud</h2>
              <button onClick={() => setDetailTarget(null)} className="text-muted-foreground hover:text-foreground" aria-label="Cerrar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { label: "Nombres", value: `${detailTarget.nombres} ${detailTarget.apellidos}` },
                { label: "Documento", value: detailTarget.documento },
                { label: "Tipo de Evento", value: detailTarget.tipoEvento },
                { label: "Piso", value: detailTarget.piso.toString() },
                { label: "Ambiente", value: detailTarget.ambiente.toString() },
                { label: "Estado", value: detailTarget.estado },
                { label: "Fecha y Hora", value: new Date(detailTarget.fechaHora).toLocaleString("es-CO") },
              ].map((f) => (
                <div key={f.label} className="rounded-lg border border-border bg-background p-3">
                  <p className="text-xs text-muted-foreground">{f.label}</p>
                  <p className="text-sm font-medium text-foreground">{f.value}</p>
                </div>
              ))}
            </div>
            <button
              onClick={() => setDetailTarget(null)}
              className="mt-4 h-10 w-full rounded-lg border border-border text-sm font-medium text-card-foreground hover:bg-accent transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Close Request Modal */}
      {closeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-card-foreground">
                Solicitar Cierre - Ambiente {closeTarget.ambiente}
              </h2>
              <button onClick={() => setCloseTarget(null)} className="text-muted-foreground hover:text-foreground" aria-label="Cerrar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-4">
              <div className="rounded-lg border border-border bg-background p-3 text-sm text-muted-foreground">
                Piso {closeTarget.piso} | Ambiente {closeTarget.ambiente} | {closeTarget.tipoEvento}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-card-foreground">
                  Novedades
                </label>
                <textarea
                  value={novedades}
                  onChange={(e) => setNovedades(e.target.value)}
                  rows={4}
                  placeholder="Describa cualquier novedad o incidente..."
                  className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCloseTarget(null)}
                  className="h-10 flex-1 rounded-lg border border-border text-sm font-medium text-card-foreground hover:bg-accent transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleClose}
                  className="h-10 flex-1 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  Enviar Solicitud de Cierre
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
