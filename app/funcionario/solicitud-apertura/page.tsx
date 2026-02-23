"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { addSolicitudApertura } from "@/lib/data"
import { PISOS, PISOS_AMBIENTES } from "@/lib/types"
import type { TipoEvento } from "@/lib/types"
import { Send, ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

const TIPOS_EVENTO: TipoEvento[] = ["Formacion", "Evento", "Reunion", "Actividad"]

export default function SolicitudAperturaPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [tipoEvento, setTipoEvento] = useState<TipoEvento>("Formacion")
  const [piso, setPiso] = useState(2)
  const [ambiente, setAmbiente] = useState(PISOS_AMBIENTES[2][0])

  if (!user) return null

  const now = new Date()
  const fechaHora = now.toLocaleString("es-CO", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    addSolicitudApertura({
      funcionarioId: user.id,
      nombres: user.nombres,
      apellidos: user.apellidos,
      documento: user.documento,
      fechaHora: now.toISOString(),
      tipoEvento,
      piso,
      ambiente,
      estado: "Pendiente",
    })
    toast.success("Solicitud de apertura enviada exitosamente")
    router.push("/funcionario/solicitud-cierre")
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/funcionario"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Solicitud de Apertura</h1>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Read-only info */}
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
            <p className="mb-2 text-xs font-medium text-primary">Informacion del Solicitante</p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Fecha y Hora</p>
                <p className="font-medium text-foreground">{fechaHora}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Documento</p>
                <p className="font-medium text-foreground">{user.documento}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Nombres</p>
                <p className="font-medium text-foreground">{user.nombres}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Apellidos</p>
                <p className="font-medium text-foreground">{user.apellidos}</p>
              </div>
            </div>
          </div>

          {/* Event type */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-card-foreground">
              Tipo de Evento
            </label>
            <select
              value={tipoEvento}
              onChange={(e) => setTipoEvento(e.target.value as TipoEvento)}
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {TIPOS_EVENTO.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Floor & Ambiente */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-card-foreground">Piso</label>
              <select
                value={piso}
                onChange={(e) => {
                  const p = Number(e.target.value)
                  setPiso(p)
                  setAmbiente(PISOS_AMBIENTES[p][0])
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
                value={ambiente}
                onChange={(e) => setAmbiente(Number(e.target.value))}
                className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {(PISOS_AMBIENTES[piso] || []).map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-2 flex items-center gap-3">
            <Link
              href="/funcionario"
              className="flex h-10 flex-1 items-center justify-center rounded-lg border border-border text-sm font-medium text-card-foreground hover:bg-accent transition-colors"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Send className="h-4 w-4" />
              Enviar Solicitud
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
