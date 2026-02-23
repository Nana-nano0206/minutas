"use client"

import { useState, useEffect, useCallback } from "react"
import {
  getRecursos,
  addRecurso,
  updateRecurso,
  deleteRecurso,
} from "@/lib/data"
import type {
  Recurso,
  CategoriaRecurso,
  TipoRecurso,
  EstadoRecurso,
} from "@/lib/types"
import { PISOS, PISOS_AMBIENTES, TIPOS_RECURSO_POR_CATEGORIA } from "@/lib/types"
import { Plus, Pencil, Trash2, Search, X, Eye, ArrowRightLeft } from "lucide-react"
import { toast } from "sonner"

const CATEGORIAS: CategoriaRecurso[] = ["Hardware", "Mobiliario"]
const ESTADOS: EstadoRecurso[] = ["Disponible", "En uso", "Mantenimiento", "Dado de baja"]
const COORDINACIONES = ["TIC", "Administrativo", "Formacion"]

function emptyForm() {
  return {
    categoria: "Hardware" as CategoriaRecurso,
    tipoRecurso: "Computador" as TipoRecurso,
    marca: "",
    serial: "",
    modelo: "",
    fechaIngreso: new Date().toISOString().split("T")[0],
    estado: "Disponible" as EstadoRecurso,
    encargado: "",
    tipoCoordinacion: "TIC",
    especificacionesTecnicas: "",
    novedades: "",
  }
}

export default function RecursosPage() {
  const [recursos, setRecursosState] = useState<Recurso[]>([])
  const [search, setSearch] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Recurso | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Recurso | null>(null)
  const [detailTarget, setDetailTarget] = useState<Recurso | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [assignPiso, setAssignPiso] = useState(2)
  const [assignAmbiente, setAssignAmbiente] = useState(201)

  const refresh = useCallback(() => {
    setRecursosState(getRecursos())
    setSelected(new Set())
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const filtered = recursos.filter(
    (r) =>
      r.tipoRecurso.toLowerCase().includes(search.toLowerCase()) ||
      r.marca.toLowerCase().includes(search.toLowerCase()) ||
      r.serial.toLowerCase().includes(search.toLowerCase()) ||
      r.modelo.toLowerCase().includes(search.toLowerCase())
  )

  const toggleSelect = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  const toggleAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(filtered.map((r) => r.id)))
    }
  }

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm())
    setShowModal(true)
  }

  const openEdit = (rec: Recurso) => {
    setEditing(rec)
    setForm({
      categoria: rec.categoria,
      tipoRecurso: rec.tipoRecurso,
      marca: rec.marca,
      serial: rec.serial,
      modelo: rec.modelo,
      fechaIngreso: rec.fechaIngreso,
      estado: rec.estado,
      encargado: rec.encargado,
      tipoCoordinacion: rec.tipoCoordinacion,
      especificacionesTecnicas: rec.especificacionesTecnicas,
      novedades: rec.novedades,
    })
    setShowModal(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.marca || !form.serial || !form.modelo) {
      toast.error("Complete los campos obligatorios")
      return
    }
    if (editing) {
      updateRecurso(editing.id, form)
      toast.success("Recurso actualizado")
    } else {
      addRecurso(form)
      toast.success("Recurso creado")
    }
    setShowModal(false)
    refresh()
  }

  const handleDelete = () => {
    if (deleteTarget) {
      deleteRecurso(deleteTarget.id)
      toast.success("Recurso eliminado")
      setDeleteTarget(null)
      refresh()
    }
  }

  const handleBulkAssign = () => {
    selected.forEach((id) => {
      updateRecurso(id, { ambienteAsignado: assignAmbiente })
    })
    toast.success(`${selected.size} recurso(s) asignados al ambiente ${assignAmbiente}`)
    setShowAssignModal(false)
    refresh()
  }

  const getEstadoColor = (estado: EstadoRecurso) => {
    switch (estado) {
      case "Disponible":
        return "bg-primary/10 text-primary"
      case "En uso":
        return "bg-chart-5/20 text-chart-5"
      case "Mantenimiento":
        return "bg-chart-4/20 text-chart-4"
      case "Dado de baja":
        return "bg-destructive/10 text-destructive"
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-foreground">Recursos</h1>
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          {selected.size > 0 && (
            <button
              onClick={() => {
                setAssignPiso(2)
                setAssignAmbiente(201)
                setShowAssignModal(true)
              }}
              className="flex h-10 items-center gap-2 rounded-lg border border-primary bg-primary/10 px-4 text-sm font-medium text-primary hover:bg-primary/20 transition-colors"
            >
              <ArrowRightLeft className="h-4 w-4" />
              Asignar ({selected.size})
            </button>
          )}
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
              <th className="px-4 py-3">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && selected.size === filtered.length}
                  onChange={toggleAll}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tipo</th>
              <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Marca</th>
              <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">Serial</th>
              <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Modelo</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Estado</th>
              <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">Ambiente</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr
                key={r.id}
                className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/30"} ${selected.has(r.id) ? "bg-primary/5" : ""}`}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(r.id)}
                    onChange={() => toggleSelect(r.id)}
                    className="h-4 w-4 rounded border-input accent-primary"
                  />
                </td>
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium text-foreground">{r.tipoRecurso}</p>
                    <p className="text-xs text-muted-foreground">{r.categoria}</p>
                  </div>
                </td>
                <td className="hidden px-4 py-3 text-foreground md:table-cell">{r.marca}</td>
                <td className="hidden px-4 py-3 text-foreground lg:table-cell">{r.serial}</td>
                <td className="hidden px-4 py-3 text-foreground md:table-cell">{r.modelo}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getEstadoColor(r.estado)}`}>
                    {r.estado}
                  </span>
                </td>
                <td className="hidden px-4 py-3 text-foreground lg:table-cell">
                  {r.ambienteAsignado || "-"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => setDetailTarget(r)}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                      aria-label="Ver detalles"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => openEdit(r)}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(r)}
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
                <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                  No se encontraron recursos
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-card p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-card-foreground">
                {editing ? "Editar Recurso" : "Nuevo Recurso"}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground" aria-label="Cerrar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Categoria</label>
                  <select
                    value={form.categoria}
                    onChange={(e) => {
                      const cat = e.target.value as CategoriaRecurso
                      setForm({
                        ...form,
                        categoria: cat,
                        tipoRecurso: TIPOS_RECURSO_POR_CATEGORIA[cat][0],
                      })
                    }}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {CATEGORIAS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Tipo de Recurso</label>
                  <select
                    value={form.tipoRecurso}
                    onChange={(e) => setForm({ ...form, tipoRecurso: e.target.value as TipoRecurso })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {TIPOS_RECURSO_POR_CATEGORIA[form.categoria].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Marca</label>
                  <input
                    value={form.marca}
                    onChange={(e) => setForm({ ...form, marca: e.target.value })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Serial</label>
                  <input
                    value={form.serial}
                    onChange={(e) => setForm({ ...form, serial: e.target.value })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Modelo</label>
                  <input
                    value={form.modelo}
                    onChange={(e) => setForm({ ...form, modelo: e.target.value })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Fecha de Ingreso</label>
                  <input
                    type="date"
                    value={form.fechaIngreso}
                    onChange={(e) => setForm({ ...form, fechaIngreso: e.target.value })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Estado</label>
                  <select
                    value={form.estado}
                    onChange={(e) => setForm({ ...form, estado: e.target.value as EstadoRecurso })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {ESTADOS.map((e) => (
                      <option key={e} value={e}>{e}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Encargado</label>
                  <input
                    value={form.encargado}
                    onChange={(e) => setForm({ ...form, encargado: e.target.value })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Coordinacion</label>
                  <select
                    value={form.tipoCoordinacion}
                    onChange={(e) => setForm({ ...form, tipoCoordinacion: e.target.value })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {COORDINACIONES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-card-foreground">Especificaciones Tecnicas</label>
                <textarea
                  value={form.especificacionesTecnicas}
                  onChange={(e) => setForm({ ...form, especificacionesTecnicas: e.target.value })}
                  rows={2}
                  className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-card-foreground">Novedades</label>
                <textarea
                  value={form.novedades}
                  onChange={(e) => setForm({ ...form, novedades: e.target.value })}
                  rows={2}
                  className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                />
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
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-card p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-card-foreground">
                Detalles - {detailTarget.tipoRecurso}
              </h2>
              <button onClick={() => setDetailTarget(null)} className="text-muted-foreground hover:text-foreground" aria-label="Cerrar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { label: "Categoria", value: detailTarget.categoria },
                { label: "Tipo", value: detailTarget.tipoRecurso },
                { label: "Marca", value: detailTarget.marca },
                { label: "Serial", value: detailTarget.serial },
                { label: "Modelo", value: detailTarget.modelo },
                { label: "Fecha Ingreso", value: detailTarget.fechaIngreso },
                { label: "Estado", value: detailTarget.estado },
                { label: "Encargado", value: detailTarget.encargado },
                { label: "Coordinacion", value: detailTarget.tipoCoordinacion },
                { label: "Especificaciones", value: detailTarget.especificacionesTecnicas || "-" },
                { label: "Novedades", value: detailTarget.novedades || "-" },
                { label: "Ambiente Asignado", value: detailTarget.ambienteAsignado?.toString() || "Sin asignar" },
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

      {/* Bulk Assign to Ambiente Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-card-foreground">
                Asignar {selected.size} Recurso(s) a Ambiente
              </h2>
              <button onClick={() => setShowAssignModal(false)} className="text-muted-foreground hover:text-foreground" aria-label="Cerrar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-card-foreground">Piso</label>
                <select
                  value={assignPiso}
                  onChange={(e) => {
                    const p = Number(e.target.value)
                    setAssignPiso(p)
                    setAssignAmbiente(PISOS_AMBIENTES[p]?.[0] || 0)
                  }}
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {PISOS.map((p) => (
                    <option key={p} value={p}>Piso {p}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-card-foreground">Ambiente</label>
                <select
                  value={assignAmbiente}
                  onChange={(e) => setAssignAmbiente(Number(e.target.value))}
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {(PISOS_AMBIENTES[assignPiso] || []).map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="h-10 flex-1 rounded-lg border border-border text-sm font-medium text-card-foreground hover:bg-accent transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleBulkAssign}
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
            <h3 className="text-lg font-semibold text-card-foreground">Eliminar Recurso</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Esta seguro de eliminar{" "}
              <strong className="text-foreground">{deleteTarget.tipoRecurso} - {deleteTarget.serial}</strong>?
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
