"use client"

import Link from "next/link"
import { DoorOpen, DoorClosed, History } from "lucide-react"

const ACTIONS = [
  {
    href: "/funcionario/solicitud-apertura",
    label: "Solicitud de Apertura",
    description: "Solicitar la apertura de un ambiente para su uso",
    icon: DoorOpen,
  },
  {
    href: "/funcionario/solicitud-cierre",
    label: "Solicitud de Cierre",
    description: "Solicitar el cierre de un ambiente en uso",
    icon: DoorClosed,
  },
  {
    href: "/funcionario/historial",
    label: "Historial de Solicitudes",
    description: "Ver todas las solicitudes realizadas",
    icon: History,
  },
]

export default function FuncionarioPage() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <h1 className="mb-2 text-2xl font-bold text-foreground">Panel de Funcionario</h1>
      <p className="mb-8 text-muted-foreground">Seleccione una opcion para continuar</p>

      <div className="grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
        {ACTIONS.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-6 shadow-sm hover:border-primary/50 hover:shadow-md transition-all"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <action.icon className="h-7 w-7 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-card-foreground">{action.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">{action.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
