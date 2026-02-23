"use client"

import { useState, useEffect, useCallback } from "react"
import {
  getUsers,
  addUser,
  updateUser,
  deleteUser,
} from "@/lib/data"
import type { User, Rol, TipoContrato } from "@/lib/types"
import { Plus, Pencil, Trash2, Search, X } from "lucide-react"
import { toast } from "sonner"

const ROLES: Rol[] = ["administrador", "funcionario", "guarda"]
const TIPOS_CONTRATO: TipoContrato[] = ["Planta", "Contratista", "Provisional"]

function emptyForm() {
  return {
    nombres: "",
    apellidos: "",
    documento: "",
    correo: "",
    password: "",
    rol: "funcionario" as Rol,
    telefono: "",
    tipoContrato: "Planta" as TipoContrato,
    codigoGuarda: "",
  }
}

export default function UsuariosPage() {
  const [users, setUsersState] = useState<User[]>([])
  const [search, setSearch] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null)
  const [form, setForm] = useState(emptyForm())

  const refresh = useCallback(() => {
    setUsersState(getUsers())
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const filtered = users.filter(
    (u) =>
      u.nombres.toLowerCase().includes(search.toLowerCase()) ||
      u.apellidos.toLowerCase().includes(search.toLowerCase()) ||
      u.documento.includes(search)
  )

  const openCreate = () => {
    setEditingUser(null)
    setForm(emptyForm())
    setShowModal(true)
  }

  const openEdit = (user: User) => {
    setEditingUser(user)
    setForm({
      nombres: user.nombres,
      apellidos: user.apellidos,
      documento: user.documento,
      correo: user.correo,
      password: "",
      rol: user.rol,
      telefono: user.telefono,
      tipoContrato: user.tipoContrato,
      codigoGuarda: user.codigoGuarda || "",
    })
    setShowModal(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.nombres || !form.apellidos || !form.documento || !form.correo) {
      toast.error("Todos los campos son obligatorios")
      return
    }
    if (!editingUser && !form.password) {
      toast.error("La contrasena es obligatoria")
      return
    }

    if (editingUser) {
      const updates: Partial<User> = { ...form }
      if (!form.password) delete updates.password
      updateUser(editingUser.id, updates)
      toast.success("Usuario actualizado")
    } else {
      addUser(form)
      toast.success("Usuario creado")
    }
    setShowModal(false)
    refresh()
  }

  const handleDelete = () => {
    if (deleteTarget) {
      deleteUser(deleteTarget.id)
      toast.success("Usuario eliminado")
      setDeleteTarget(null)
      refresh()
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-foreground">Usuarios</h1>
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
          <button
            onClick={openCreate}
            className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Agregar</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Nombres</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Apellidos</th>
              <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Documento</th>
              <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">Correo</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Rol</th>
              <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">Contrato</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u, i) => (
              <tr
                key={u.id}
                className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/30"}`}
              >
                <td className="px-4 py-3 text-foreground">{u.nombres}</td>
                <td className="px-4 py-3 text-foreground">{u.apellidos}</td>
                <td className="hidden px-4 py-3 text-foreground md:table-cell">{u.documento}</td>
                <td className="hidden px-4 py-3 text-foreground lg:table-cell">{u.correo}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                    {u.rol}
                  </span>
                </td>
                <td className="hidden px-4 py-3 text-foreground lg:table-cell">{u.tipoContrato}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => openEdit(u)}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                      aria-label="Editar usuario"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(u)}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                      aria-label="Eliminar usuario"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                  No se encontraron usuarios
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
                {editingUser ? "Editar Usuario" : "Nuevo Usuario"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Cerrar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Nombres</label>
                  <input
                    value={form.nombres}
                    onChange={(e) => setForm({ ...form, nombres: e.target.value })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Apellidos</label>
                  <input
                    value={form.apellidos}
                    onChange={(e) => setForm({ ...form, apellidos: e.target.value })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Documento</label>
                  <input
                    value={form.documento}
                    onChange={(e) =>
                      setForm({ ...form, documento: e.target.value.replace(/\D/g, "") })
                    }
                    maxLength={10}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Correo</label>
                  <input
                    type="email"
                    value={form.correo}
                    onChange={(e) => setForm({ ...form, correo: e.target.value })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">
                    {editingUser ? "Nueva Contrasena (dejar vacio para no cambiar)" : "Contrasena"}
                  </label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Telefono</label>
                  <input
                    value={form.telefono}
                    onChange={(e) =>
                      setForm({ ...form, telefono: e.target.value.replace(/\D/g, "") })
                    }
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Rol</label>
                  <select
                    value={form.rol}
                    onChange={(e) => setForm({ ...form, rol: e.target.value as Rol })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r.charAt(0).toUpperCase() + r.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Tipo de Contrato</label>
                  <select
                    value={form.tipoContrato}
                    onChange={(e) =>
                      setForm({ ...form, tipoContrato: e.target.value as TipoContrato })
                    }
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {TIPOS_CONTRATO.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {form.rol === "guarda" && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-card-foreground">Codigo de Guarda</label>
                  <input
                    value={form.codigoGuarda}
                    onChange={(e) => setForm({ ...form, codigoGuarda: e.target.value })}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              )}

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
                  {editingUser ? "Guardar Cambios" : "Crear Usuario"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-card-foreground">Eliminar Usuario</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Esta seguro de eliminar a{" "}
              <strong className="text-foreground">
                {deleteTarget.nombres} {deleteTarget.apellidos}
              </strong>
              ? Esta accion no se puede deshacer.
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
