"use client"

import { useState, useEffect, useCallback } from "react"
import {
  getAmbientes,
  addAmbiente,
  updateAmbiente,
  deleteAmbiente,
  getRecursos,
} from "@/lib/data"
import type { Ambiente, EstadoAmbiente } from "@/lib/types"
import { PISOS, PISOS_AMBIENTES } from "@/lib/types"
import { Plus, Pencil, Trash2, Search, X, Eye, UserPlus } from "lucide-react"
import { toast } from "sonner"

const ESTADOS: EstadoAmbiente[] = ["Disponible", "Ocupado", "Mantenimiento", "Fuera de servicio"]
const COORDINACIONES = ["TIC", "Administrativo", "Formacion"]

function emptyForm() {
  return {
    numeroPiso: 2,
    numeroAmbiente: 201,
    capacidad: 30,
    estado: "Disponible" as EstadoAmbiente,
    tipoCoordinacion: "TIC",
  }
}

export default function AmbientesPage() {
  const [ambientes, setAmbientesState] = useState<Ambiente[]>([])
  const [search, setSearch] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Ambiente | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Ambiente | null>(null)
  const [detailTarget, setDetailTarget] = useState<Ambiente | null>(null)
  const [assignTarget, setAssignTarget] = useState<Ambiente | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [assignForm, setAssignForm] = useState({
    nombre: "",
    documento: "",
    tipoContrato: "Planta",
  })

  const refresh = useCallback(() => {
    setAmbientesState(getAmbientes())
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const filtered = ambientes.filter(
    (a) =>
      a.numeroAmbiente.toString().includes(search) ||
      a.numeroPiso.toString().includes(search) ||
      a.tipoCoordinacion.toLowerCase().includes(search.toLowerCase())
  )

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm())
    setShowModal(true)
  }

  const openEdit = (amb: Ambiente) => {
    setEditing(amb)
    setForm({
      numeroPiso: amb.numeroPiso,
      numeroAmbiente: amb.numeroAmbiente,
      capacidad: amb.capacidad,
      estado: amb.estado,
      tipoCoordinacion: amb.tipoCoordinacion,
    })
    setShowModal(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editing) {
      updateAmbiente(editing.id, form)
      toast.success("Ambiente actualizado")
    } else {
      addAmbiente(form)
      toast.success("Ambiente creado")
    }
    setShowModal(false)
    refresh()
  }

  const handleDelete = () => {
    if (deleteTarget) {
      deleteAmbiente(deleteTarget.id)
      toast.success("Ambiente eliminado")
      setDeleteTarget(null)
      refresh()
    }
  }

  const handleAssign = () => {
    if (!assignTarget) return
    if (!assignForm.nombre || !assignForm.documento) {
      toast.error("Complete todos los campos")
      return
    }
    updateAmbiente(assignTarget.id, {
      funcionarioAsignado: assignForm.documento,
      funcionarioNombre: assignForm.nombre,
      funcionarioDocumento: assignForm.documento,
      funcionarioTipoContrato: assignForm.tipoContrato,
    })
    toast.success("Ambiente asignado al funcionario")
    setAssignTarget(null)
    setAssignForm({ nombre: "", documento: "", tipoContrato: "Planta" })
    refresh()
  }

  const getRecursosForAmbiente = (ambienteNum: number) => {
    return getRecursos().filter((r) => r.ambienteAsignado === ambienteNum)
  }

  const getEstadoColor = (estado: EstadoAmbiente) => {
    switch (estado) {
      case "Disponible":
        return "bg-primary/10 text-primary"
      case "Ocupado":
        return "bg-chart-5/20 text-chart-5"
      case "Mantenimiento":
        return "bg-chart-4/20 text-chart-4"
      case "Fuera de servicio":
        return "bg-destructive/10 text-destructive"
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-foreground">Ambientes</h1>
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar piso, ambiente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button
            onClick={openCreate}
            className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Agregar</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Piso</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ambiente</th>
              <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Capacidad</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Estado</th>
              <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">Coordinacion</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a, i) => (
              <tr
                key={a.id}
                className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/30"}`}
              >
                <td className="px-4 py-3 text-foreground">{a.numeroPiso}</td>
                <td className="px-4 py-3 font-medium text-foreground">{a.numeroAmbiente}</td>
                <td className="hidden px-4 py-3 text-foreground md:table-cell">{a.capacidad}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getEstadoColor(a.estado)}`}
                  >
                    {a.estado}
                  </span>
                </td>
                <td className="hidden px-4 py-3 text-foreground lg:table-cell">{a.tipoCoordinacion}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => setDetailTarget(a)}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                      aria-label="Ver detalles"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        setAssignTarget(a)
                        setAssignForm({ nombre: "", documento: "", tipoContrato: "Planta" })
                      }}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                      aria-label="Asignar funcionario"
                    >
                      <UserPlus className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => openEdit(a)}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(a)}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                      aria-label="Eliminar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  No se encontraron ambientes
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-card-foreground">
                {editing ? "Editar Ambiente" : "Nuevo Ambiente"}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground" aria-label="Cerrar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Piso</label>
                  <select
                    value={form.numeroPiso}
                    onChange={(e) => {
                      const piso = Number(e.target.value)
                      setForm({
                        ...form,
                        numeroPiso: piso,
                        numeroAmbiente: PISOS_AMBIENTES[piso]?.[0] || 0,
                      })
                    }}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {PISOS.map((p) => (
                      <option key={p} value={p}>
                        Piso {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Ambiente</label>
                  <select
                    value={form.numeroAmbiente}
                    onChange={(e) =>
                      setForm({ ...form, numeroAmbiente: Number(e.target.value) })
                    }
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {(PISOS_AMBIENTES[form.numeroPiso] || []).map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Capacidad</label>
                  <input
                    type="number"
                    value={form.capacidad}
                    onChange={(e) => setForm({ ...form, capacidad: Number(e.target.value) })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Estado</label>
                  <select
                    value={form.estado}
                    onChange={(e) =>
                      setForm({ ...form, estado: e.target.value as EstadoAmbiente })
                    }
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {ESTADOS.map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-card-foreground">Tipo de Coordinacion</label>
                <select
                  value={form.tipoCoordinacion}
                  onChange={(e) => setForm({ ...form, tipoCoordinacion: e.target.value })}
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {COORDINACIONES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="h-10 flex-1 rounded-lg border border-border text-sm font-medium text-card-foreground hover:bg-accent transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-10 flex-1 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  {editing ? "Guardar" : "Crear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-card p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-card-foreground">
                Detalles - Ambiente {detailTarget.numeroAmbiente}
              </h2>
              <button onClick={() => setDetailTarget(null)} className="text-muted-foreground hover:text-foreground" aria-label="Cerrar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border bg-background p-3">
                  <p className="text-xs text-muted-foreground">Piso</p>
                  <p className="font-medium text-foreground">{detailTarget.numeroPiso}</p>
                </div>
                <div className="rounded-lg border border-border bg-background p-3">
                  <p className="text-xs text-muted-foreground">Ambiente</p>
                  <p className="font-medium text-foreground">{detailTarget.numeroAmbiente}</p>
                </div>
                <div className="rounded-lg border border-border bg-background p-3">
                  <p className="text-xs text-muted-foreground">Capacidad</p>
                  <p className="font-medium text-foreground">{detailTarget.capacidad}</p>
                </div>
                <div className="rounded-lg border border-border bg-background p-3">
                  <p className="text-xs text-muted-foreground">Estado</p>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getEstadoColor(detailTarget.estado)}`}>
                    {detailTarget.estado}
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-border bg-background p-3">
                <p className="text-xs text-muted-foreground">Coordinacion</p>
                <p className="font-medium text-foreground">{detailTarget.tipoCoordinacion}</p>
              </div>
              {detailTarget.funcionarioNombre && (
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                  <p className="text-xs text-muted-foreground">Funcionario Asignado</p>
                  <p className="font-medium text-foreground">{detailTarget.funcionarioNombre}</p>
                  <p className="text-xs text-muted-foreground">Doc: {detailTarget.funcionarioDocumento} | {detailTarget.funcionarioTipoContrato}</p>
                </div>
              )}
              {/* Recursos asignados */}
              <div className="mt-2">
                <p className="mb-2 text-sm font-medium text-card-foreground">Recursos Asignados</p>
                {(() => {
                  const recursos = getRecursosForAmbiente(detailTarget.numeroAmbiente)
                  if (recursos.length === 0) {
                    return <p className="text-sm text-muted-foreground">Sin recursos asignados</p>
                  }
                  return (
                    <div className="flex flex-col gap-2">
                      {recursos.map((r) => (
                        <div key={r.id} className="flex items-center justify-between rounded-lg border border-border bg-background p-2 text-sm">
                          <span className="text-foreground">{r.tipoRecurso} - {r.marca} {r.modelo}</span>
                          <span className="text-xs text-muted-foreground">{r.serial}</span>
                        </div>
                      ))}
                    </div>
                  )
                })()}
              </div>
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

      {/* Assign Funcionario Modal */}
      {assignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-card-foreground">
                Asignar Ambiente {assignTarget.numeroAmbiente}
              </h2>
              <button onClick={() => setAssignTarget(null)} className="text-muted-foreground hover:text-foreground" aria-label="Cerrar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-card-foreground">Nombre del Instructor</label>
                <input
                  value={assignForm.nombre}
                  onChange={(e) => setAssignForm({ ...assignForm, nombre: e.target.value })}
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-card-foreground">Documento del Instructor</label>
                <input
                  value={assignForm.documento}
                  onChange={(e) => setAssignForm({ ...assignForm, documento: e.target.value.replace(/\D/g, "") })}
                  maxLength={10}
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-card-foreground">Tipo de Contrato</label>
                <select
                  value={assignForm.tipoContrato}
                  onChange={(e) => setAssignForm({ ...assignForm, tipoContrato: e.target.value })}
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="Planta">Planta</option>
                  <option value="Contratista">Contratista</option>
                  <option value="Provisional">Provisional</option>
                </select>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setAssignTarget(null)}
                  className="h-10 flex-1 rounded-lg border border-border text-sm font-medium text-card-foreground hover:bg-accent transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleAssign}
                  className="h-10 flex-1 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  Asignar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-card-foreground">Eliminar Ambiente</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Esta seguro de eliminar el ambiente{" "}
              <strong className="text-foreground">{deleteTarget.numeroAmbiente}</strong>?
            </p>
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="h-10 flex-1 rounded-lg border border-border text-sm font-medium text-card-foreground hover:bg-accent transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                className="h-10 flex-1 rounded-lg bg-destructive text-sm font-medium text-primary-foreground hover:bg-destructive/90 transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
