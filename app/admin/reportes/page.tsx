"use client"

import { useState, useEffect } from "react"
import { getUsers, getRecursos, getAmbientes } from "@/lib/data"
import type { User, Recurso, Ambiente } from "@/lib/types"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"
import { Users, Package, Building, BarChart3 } from "lucide-react"

const COLORS = [
  "oklch(0.62 0.19 145)",
  "oklch(0.55 0.15 170)",
  "oklch(0.70 0.15 80)",
  "oklch(0.50 0.12 200)",
  "oklch(0.65 0.10 30)",
]

export default function ReportesPage() {
  const [users, setUsers] = useState<User[]>([])
  const [recursos, setRecursos] = useState<Recurso[]>([])
  const [ambientes, setAmbientes] = useState<Ambiente[]>([])

  useEffect(() => {
    setUsers(getUsers())
    setRecursos(getRecursos())
    setAmbientes(getAmbientes())
  }, [])

  // User stats
  const usersByRole = [
    { name: "Administrador", value: users.filter((u) => u.rol === "administrador").length },
    { name: "Funcionario", value: users.filter((u) => u.rol === "funcionario").length },
    { name: "Guarda", value: users.filter((u) => u.rol === "guarda").length },
  ]

  const usersByContract = [
    { name: "Planta", value: users.filter((u) => u.tipoContrato === "Planta").length },
    { name: "Contratista", value: users.filter((u) => u.tipoContrato === "Contratista").length },
    { name: "Provisional", value: users.filter((u) => u.tipoContrato === "Provisional").length },
  ]

  // Resource stats
  const recursosByEstado = [
    { name: "Disponible", value: recursos.filter((r) => r.estado === "Disponible").length },
    { name: "En uso", value: recursos.filter((r) => r.estado === "En uso").length },
    { name: "Mantenimiento", value: recursos.filter((r) => r.estado === "Mantenimiento").length },
    { name: "Dado de baja", value: recursos.filter((r) => r.estado === "Dado de baja").length },
  ]

  const recursosByCategoria = [
    { name: "Hardware", value: recursos.filter((r) => r.categoria === "Hardware").length },
    { name: "Mobiliario", value: recursos.filter((r) => r.categoria === "Mobiliario").length },
  ]

  // Ambiente stats
  const ambientesByEstado = [
    { name: "Disponible", value: ambientes.filter((a) => a.estado === "Disponible").length },
    { name: "Ocupado", value: ambientes.filter((a) => a.estado === "Ocupado").length },
    { name: "Mantenimiento", value: ambientes.filter((a) => a.estado === "Mantenimiento").length },
    { name: "Fuera de servicio", value: ambientes.filter((a) => a.estado === "Fuera de servicio").length },
  ]

  const stats = [
    { label: "Total Usuarios", value: users.length, icon: Users },
    { label: "Total Ambientes", value: ambientes.length, icon: Building },
    { label: "Total Recursos", value: recursos.length, icon: Package },
    { label: "Recursos Disponibles", value: recursos.filter((r) => r.estado === "Disponible").length, icon: BarChart3 },
  ]

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Reportes</h1>

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-border bg-card p-4 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <s.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-card-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Users by Role */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-card-foreground">Usuarios por Rol</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usersByRole}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.90 0.02 145)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="oklch(0.5 0.02 140)" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="oklch(0.5 0.02 140)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(1 0 0)",
                    border: "1px solid oklch(0.90 0.02 145)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="value" fill="oklch(0.62 0.19 145)" radius={[4, 4, 0, 0]} name="Cantidad" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Users by Contract */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-card-foreground">Usuarios por Tipo de Contrato</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={usersByContract}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {usersByContract.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resources by Estado */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-card-foreground">Recursos por Estado</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={recursosByEstado}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {recursosByEstado.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resources by Categoria */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-card-foreground">Recursos por Categoria</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={recursosByCategoria}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.90 0.02 145)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="oklch(0.5 0.02 140)" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="oklch(0.5 0.02 140)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(1 0 0)",
                    border: "1px solid oklch(0.90 0.02 145)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="value" fill="oklch(0.55 0.15 170)" radius={[4, 4, 0, 0]} name="Cantidad" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ambientes by Estado - full width */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm lg:col-span-2">
          <h3 className="mb-4 text-base font-semibold text-card-foreground">Ambientes por Estado</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ambientesByEstado}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.90 0.02 145)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="oklch(0.5 0.02 140)" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="oklch(0.5 0.02 140)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(1 0 0)",
                    border: "1px solid oklch(0.90 0.02 145)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="value" fill="oklch(0.62 0.19 145)" radius={[4, 4, 0, 0]} name="Cantidad" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
