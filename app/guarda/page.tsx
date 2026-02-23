"use client"

import { useState, useMemo } from "react"
import { useAuth } from "@/lib/auth-context"
import { dataService } from "@/lib/data"
import type { Solicitud } from "@/lib/types"
import {
  ClipboardList,
  CheckCircle2,
  XCircle,
  DoorOpen,
  DoorClosed,
  Clock,
  Monitor,
  Laptop,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import { toast } from "sonner"

export default function GuardaSolicitudesPage() {
  const { user } = useAuth()
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>(() => dataService.getSolicitudes())
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [inventarios, setInventarios] = useState<Record<string, {
    computadores: number
    portatiles: number
    proyectores: number
    tableros: number
    sillas: number
    mesas: number
    novedades: string
  }>>({})

  const pendientes = useMemo(() => {
    return solicitudes.filter(s => s.estado === "pendiente")
      .sort((a, b) => new Date(b.fechaSolicitud).getTime() - new Date(a.fechaSolicitud).getTime())
  }, [solicitudes])

  const getInventario = (id: string) => {
    return inventarios[id] || {
      computadores: 0,
      portatiles: 0,
      proyectores: 0,
      tableros: 0,
      sillas: 0,
      mesas: 0,
      novedades: "",
    }
  }

  const updateInventario = (id: string, field: string, value: number | string) => {
    setInventarios(prev => ({
      ...prev,
      [id]: {
        ...getInventario(id),
        [field]: value,
      },
    }))
  }

  const handleAceptar = (solicitud: Solicitud) => {
    if (!user) return
    const inv = getInventario(solicitud.id)
    const updated: Solicitud = {
      ...solicitud,
      estado: solicitud.tipo === "apertura" ? "aprobada" : "completada",
      guardaId: user.id,
      fechaRespuesta: new Date().toISOString(),
      inventario: {
        computadores: inv.computadores,
        portatiles: inv.portatiles,
        proyectores: inv.proyectores,
        tableros: inv.tableros,
        sillas: inv.sillas,
        mesas: inv.mesas,
      },
      novedadesGuarda: inv.novedades || undefined,
    }
    dataService.updateSolicitud(updated)
    setSolicitudes(dataService.getSolicitudes())
    setExpandedId(null)
    toast.success(
      solicitud.tipo === "apertura"
        ? `Apertura de ${solicitud.ambiente} aprobada`
        : `Cierre de ${solicitud.ambiente} completado`
    )
  }

  const handleRechazar = (solicitud: Solicitud) => {
    if (!user) return
    const inv = getInventario(solicitud.id)
    const updated: Solicitud = {
      ...solicitud,
      estado: "rechazada",
      guardaId: user.id,
      fechaRespuesta: new Date().toISOString(),
      novedadesGuarda: inv.novedades || "Solicitud rechazada por el guarda",
    }
    dataService.updateSolicitud(updated)
    setSolicitudes(dataService.getSolicitudes())
    setExpandedId(null)
    toast.error(`Solicitud de ${solicitud.ambiente} rechazada`)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Solicitudes Pendientes</h1>
        <p className="text-sm text-muted-foreground">
          Gestione las solicitudes de apertura y cierre de ambientes
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-yellow-600" />
            <span className="text-sm text-muted-foreground">Pendientes</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-card-foreground">{pendientes.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <DoorOpen className="h-5 w-5 text-primary" />
            <span className="text-sm text-muted-foreground">Aperturas</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-card-foreground">
            {pendientes.filter(s => s.tipo === "apertura").length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <DoorClosed className="h-5 w-5 text-orange-600" />
            <span className="text-sm text-muted-foreground">Cierres</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-card-foreground">
            {pendientes.filter(s => s.tipo === "cierre").length}
          </p>
        </div>
      </div>

      {/* Solicitudes List */}
      {pendientes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-16">
          <ClipboardList className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <p className="text-lg font-medium text-muted-foreground">No hay solicitudes pendientes</p>
          <p className="text-sm text-muted-foreground/70">
            Las nuevas solicitudes apareceran aqui automaticamente
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {pendientes.map(solicitud => {
            const isExpanded = expandedId === solicitud.id
            const funcionario = dataService.getUsers().find(u => u.id === solicitud.funcionarioId)
            const inv = getInventario(solicitud.id)

            return (
              <div
                key={solicitud.id}
                className="rounded-xl border border-border bg-card overflow-hidden"
              >
                {/* Header */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : solicitud.id)}
                  className="flex w-full items-center justify-between p-4 text-left hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      solicitud.tipo === "apertura" ? "bg-primary/10" : "bg-orange-100"
                    }`}>
                      {solicitud.tipo === "apertura" 
                        ? <DoorOpen className="h-5 w-5 text-primary" />
                        : <DoorClosed className="h-5 w-5 text-orange-600" />
                      }
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-card-foreground">
                          {solicitud.ambiente}
                        </span>
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          solicitud.tipo === "apertura"
                            ? "bg-primary/10 text-primary"
                            : "bg-orange-100 text-orange-800"
                        }`}>
                          {solicitud.tipo === "apertura" ? "Apertura" : "Cierre"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <span>{solicitud.piso}</span>
                        <span>-</span>
                        <span>
                          {funcionario ? `${funcionario.nombres} ${funcionario.apellidos}` : "N/A"}
                        </span>
                        <span>-</span>
                        <span>
                          {new Date(solicitud.fechaSolicitud).toLocaleString("es-CO")}
                        </span>
                      </div>
                    </div>
                  </div>
                  {isExpanded
                    ? <ChevronUp className="h-5 w-5 text-muted-foreground" />
                    : <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  }
                </button>

                {/* Expanded content */}
                {isExpanded && (
                  <div className="border-t border-border p-4">
                    {/* Novedades del funcionario */}
                    {solicitud.novedades && (
                      <div className="mb-4 rounded-lg bg-muted/50 p-3">
                        <p className="text-xs font-medium text-muted-foreground mb-1">
                          Novedades del funcionario:
                        </p>
                        <p className="text-sm text-card-foreground">{solicitud.novedades}</p>
                      </div>
                    )}

                    {/* Inventario de Recursos */}
                    <div className="mb-4">
                      <h4 className="mb-3 text-sm font-semibold text-card-foreground">
                        Inventario de Recursos del Ambiente
                      </h4>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {[
                          { key: "computadores", label: "Computadores", icon: Monitor },
                          { key: "portatiles", label: "Portatiles", icon: Laptop },
                          { key: "proyectores", label: "Proyectores", icon: Monitor },
                          { key: "tableros", label: "Tableros", icon: ClipboardList },
                          { key: "sillas", label: "Sillas", icon: ClipboardList },
                          { key: "mesas", label: "Mesas", icon: ClipboardList },
                        ].map(item => (
                          <div key={item.key} className="flex flex-col gap-1">
                            <label className="text-xs text-muted-foreground">{item.label}</label>
                            <input
                              type="number"
                              min={0}
                              value={inv[item.key as keyof typeof inv] as number}
                              onChange={e => updateInventario(solicitud.id, item.key, Math.max(0, parseInt(e.target.value) || 0))}
                              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Novedades del guarda */}
                    <div className="mb-4">
                      <label className="mb-1.5 block text-sm font-medium text-card-foreground">
                        Novedades (opcional)
                      </label>
                      <textarea
                        rows={3}
                        value={inv.novedades}
                        onChange={e => updateInventario(solicitud.id, "novedades", e.target.value)}
                        placeholder="Registre cualquier novedad encontrada..."
                        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                      />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleRechazar(solicitud)}
                        className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-destructive text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
                      >
                        <XCircle className="h-4 w-4" />
                        Rechazar
                      </button>
                      <button
                        onClick={() => handleAceptar(solicitud)}
                        className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {solicitud.tipo === "apertura" ? "Aprobar Apertura" : "Completar Cierre"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
