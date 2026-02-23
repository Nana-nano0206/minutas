"use client"

import { useAuth } from "@/lib/auth-context"
import { User, Mail, Phone, FileText, Briefcase } from "lucide-react"

export default function PerfilPage() {
  const { user } = useAuth()

  if (!user) return null

  const fields = [
    { label: "Nombres", value: user.nombres, icon: User },
    { label: "Apellidos", value: user.apellidos, icon: User },
    { label: "Documento", value: user.documento, icon: FileText },
    { label: "Correo", value: user.correo, icon: Mail },
    { label: "Rol", value: user.rol.charAt(0).toUpperCase() + user.rol.slice(1), icon: Briefcase },
    { label: "Telefono", value: user.telefono, icon: Phone },
    { label: "Tipo de Contrato", value: user.tipoContrato, icon: FileText },
  ]

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-foreground">Mi Perfil</h1>

      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        {/* Avatar */}
        <div className="mb-6 flex flex-col items-center gap-3">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <User className="h-10 w-10 text-primary" />
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold text-card-foreground">
              {user.nombres} {user.apellidos}
            </p>
            <p className="text-sm text-muted-foreground">{user.correo}</p>
          </div>
        </div>

        {/* Fields */}
        <div className="flex flex-col gap-4">
          {fields.map((field) => (
            <div
              key={field.label}
              className="flex items-center gap-4 rounded-lg border border-border bg-background p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <field.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">{field.label}</p>
                <p className="text-sm font-medium text-foreground">{field.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
