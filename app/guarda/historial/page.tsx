"use client"

import { useState, useMemo } from "react"
import { useAuth } from "@/lib/auth-context"
import { dataService } from "@/lib/data"
import {
  Search,
  Eye,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  DoorClosed,
} from "lucide-react"

export default function GuardaHistorialPage() {
  const { user } = useAuth()
  const [search, setSearch] = useState("")
  const [filterEstado, setFilterEstado] = useState<string>("todos")
  const [page, setPage] = useState(1)
  const [selectedSolicitud, setSelectedSolicitud] = useState<string | null>(null)
  const perPage = 10

  const solicitudes = useMemo(() => {
    if (!user) return []
    return dataService.getSolicitudes().filter(s => s.guardaId === user.id)
  }, [user])

  const filtered = useMemo(() => {
    return solicitudes.filter(s => {
      const matchSearch = !search ||
        s.ambiente.toLowerCase().includes(search.toLowerCase()) ||
        s.piso.toLowerCase().includes(search.toLowerCase())
      const matchEstado = filterEstado === "todos" || s.estado === filterEstado
      return matchSearch && matchEstado
    }).sort((a, b) => new Date(b.fechaRespuesta || b.fechaSolicitud).getTime() - new Date(a.fechaRespuesta || a.fechaSolicitud).getTime())
  }, [solicitudes, search, filterEstado])

  const totalPages = Math.ceil(filtered.length / perPage)
  const paginated = filtered.slice((page - 1) * perPage, page * perPage)

  const selectedDetail = selectedSolicitud
    ? solicitudes.find(s => s.id === selectedSolicitud)
    : null

  const estadoBadge = (estado: string) => {
    const styles: Record<string, string> = {
      pendiente: "bg-yellow-100 text-yellow-800",
      aprobada: "bg-blue-100 text-blue-800",
      completada: "bg-green-100 text-green-800",
      rechazada: "bg-red-100 text-red-800",
    }
    return styles[estado] || "bg-muted text-muted-foreground"
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Historial de Atenciones</h1>
        <p className="text-sm text-muted-foreground">
          Registro de las solicitudes que ha atendido
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Atendidas", value: solicitudes.length, icon: Clock, color: "text-primary" },
          { label: "Aprobadas", value: solicitudes.filter(s => s.estado === "aprobada" || s.estado === "completada").length, icon: CheckCircle2, color: "text-green-600" },
          { label: "Rechazadas", value: solicitudes.filter(s => s.estado === "rechazada").length, icon: XCircle, color: "text-red-600" },
          { label: "Aperturas", value: solicitudes.filter(s => s.tipo === "apertura").length, icon: DoorOpen, color: "text-blue-600" },
        ].map(stat => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2">
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
              <span className="text-sm text-muted-foreground">{stat.label}</span>
            </div>
            <p className="mt-1 text-2xl font-bold text-card-foreground">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            placeholder="Buscar por ambiente o piso..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="h-10 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={filterEstado}
          onChange={e => { setFilterEstado(e.target.value); setPage(1) }}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="todos">Todos los estados</option>
          <option value="aprobada">Aprobada</option>
          <option value="completada">Completada</option>
          <option value="rechazada">Rechazada</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Fecha</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tipo</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Piso</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ambiente</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Funcionario</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Estado</th>
              <th className="px-4 py-3 text-center font-medium text-muted-foreground">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                  No se encontraron registros
                </td>
              </tr>
            ) : (
              paginated.map(s => {
                const func = dataService.getUsers().find(u => u.id === s.funcionarioId)
                return (
                  <tr key={s.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 text-card-foreground">
                      {new Date(s.fechaRespuesta || s.fechaSolicitud).toLocaleDateString("es-CO")}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        s.tipo === "apertura" ? "bg-primary/10 text-primary" : "bg-orange-100 text-orange-800"
                      }`}>
                        {s.tipo === "apertura" ? <DoorOpen className="h-3 w-3" /> : <DoorClosed className="h-3 w-3" />}
                        {s.tipo === "apertura" ? "Apertura" : "Cierre"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-card-foreground">{s.piso}</td>
                    <td className="px-4 py-3 text-card-foreground">{s.ambiente}</td>
                    <td className="px-4 py-3 text-card-foreground">
                      {func ? `${func.nombres} ${func.apellidos}` : "N/A"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${estadoBadge(s.estado)}`}>
                        {s.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => setSelectedSolicitud(s.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                        aria-label="Ver detalle"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Mostrando {(page - 1) * perPage + 1}-{Math.min(page * perPage, filtered.length)} de {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-accent disabled:opacity-50 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm text-foreground">{page} / {totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-accent disabled:opacity-50 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div className="w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-lg max-h-[80vh] overflow-y-auto">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-card-foreground">Detalle de Atencion</h3>
              <button
                onClick={() => setSelectedSolicitud(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">Tipo</span>
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  selectedDetail.tipo === "apertura" ? "bg-primary/10 text-primary" : "bg-orange-100 text-orange-800"
                }`}>
                  {selectedDetail.tipo === "apertura" ? "Apertura" : "Cierre"}
                </span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">Ambiente</span>
                <span className="text-card-foreground">{selectedDetail.ambiente}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">Piso</span>
                <span className="text-card-foreground">{selectedDetail.piso}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">Funcionario</span>
                <span className="text-card-foreground">
                  {(() => {
                    const func = dataService.getUsers().find(u => u.id === selectedDetail.funcionarioId)
                    return func ? `${func.nombres} ${func.apellidos}` : "N/A"
                  })()}
                </span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">Fecha solicitud</span>
                <span className="text-card-foreground">
                  {new Date(selectedDetail.fechaSolicitud).toLocaleString("es-CO")}
                </span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">Fecha respuesta</span>
                <span className="text-card-foreground">
                  {selectedDetail.fechaRespuesta
                    ? new Date(selectedDetail.fechaRespuesta).toLocaleString("es-CO")
                    : "N/A"}
                </span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">Estado</span>
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${estadoBadge(selectedDetail.estado)}`}>
                  {selectedDetail.estado}
                </span>
              </div>

              {/* Inventario */}
              {selectedDetail.inventario && (
                <div className="border-b border-border pb-2">
                  <p className="mb-2 text-muted-foreground">Inventario registrado:</p>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(selectedDetail.inventario).map(([key, val]) => (
                      <div key={key} className="rounded-lg bg-muted/50 p-2 text-center">
                        <p className="text-xs text-muted-foreground capitalize">{key}</p>
                        <p className="text-lg font-semibold text-card-foreground">{val}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedDetail.novedades && (
                <div className="border-b border-border pb-2">
                  <span className="text-muted-foreground">Novedades funcionario:</span>
                  <p className="mt-1 text-card-foreground">{selectedDetail.novedades}</p>
                </div>
              )}
              {selectedDetail.novedadesGuarda && (
                <div>
                  <span className="text-muted-foreground">Novedades guarda:</span>
                  <p className="mt-1 text-card-foreground">{selectedDetail.novedadesGuarda}</p>
                </div>
              )}
            </div>
            <button
              onClick={() => setSelectedSolicitud(null)}
              className="mt-6 h-10 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
