"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Eye, EyeOff, Building2, Mail } from "lucide-react"
import { toast } from "sonner"

export default function LoginPage() {
  const { user, loading, login } = useAuth()
  const router = useRouter()
  const [documento, setDocumento] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ documento?: string; password?: string }>({})
  const [showForgot, setShowForgot] = useState(false)
  const [forgotDoc, setForgotDoc] = useState("")

  useEffect(() => {
    if (!loading && user) {
      const routes: Record<string, string> = {
        administrador: "/admin",
        funcionario: "/funcionario",
        guarda: "/guarda",
      }
      router.push(routes[user.rol])
    }
  }, [user, loading, router])

  if (loading || user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  const validate = () => {
    const newErrors: { documento?: string; password?: string } = {}
    if (!documento) {
      newErrors.documento = "El documento es obligatorio"
    } else if (!/^\d{1,10}$/.test(documento)) {
      newErrors.documento = "Solo numeros, maximo 10 digitos"
    }
    if (!password) {
      newErrors.password = "La contrasena es obligatoria"
    } else if (password.length < 8) {
      newErrors.password = "Minimo 8 caracteres"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const loggedUser = login(documento, password)
    if (loggedUser) {
      toast.success(`Bienvenido, ${loggedUser.nombres}`)
      const routes = {
        administrador: "/admin",
        funcionario: "/funcionario",
        guarda: "/guarda",
      }
      router.push(routes[loggedUser.rol])
    } else {
      toast.error("Documento o contrasena incorrectos")
    }
  }

  const handleForgotPassword = () => {
    if (!forgotDoc || !/^\d{1,10}$/.test(forgotDoc)) {
      toast.error("Ingrese un documento valido")
      return
    }
    toast.success("Se ha enviado un correo de recuperacion al email asociado")
    setShowForgot(false)
    setForgotDoc("")
  }

  return (
    <div className="flex min-h-screen">
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center bg-primary p-12">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-2xl bg-primary-foreground/20">
            <Building2 className="h-12 w-12 text-primary-foreground" />
          </div>
          <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight text-primary-foreground">
            Sistema de Gestion de Ambientes
          </h1>
          <p className="text-lg text-primary-foreground/80">
            Servicio Nacional de Aprendizaje - SENA
          </p>
          <p className="mt-2 text-sm text-primary-foreground/60">
            Gestione ambientes, recursos y solicitudes de forma eficiente
          </p>
        </div>
      </div>

      {/* Right panel - login form */}
      <div className="flex w-full items-center justify-center p-6 lg:w-1/2">
        <div className="w-full max-w-md">
          {/* Mobile branding */}
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-primary">
              <Building2 className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">SENA</h1>
            <p className="text-sm text-muted-foreground">Gestion de Ambientes</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-card-foreground">Iniciar Sesion</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Ingrese sus credenciales para acceder al sistema
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="documento" className="text-sm font-medium text-card-foreground">
                  Documento
                </label>
                <input
                  id="documento"
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Numero de documento"
                  value={documento}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "")
                    setDocumento(val)
                  }}
                  className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                {errors.documento && (
                  <p className="text-xs text-destructive">{errors.documento}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="password" className="text-sm font-medium text-card-foreground">
                  Contrasena
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Ingrese su contrasena"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 w-full rounded-lg border border-input bg-background pr-11 pl-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Ocultar contrasena" : "Mostrar contrasena"}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password}</p>
                )}
              </div>

              <button
                type="submit"
                className="h-11 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Iniciar Sesion
              </button>
            </form>

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setShowForgot(true)}
                className="text-sm text-primary hover:underline"
              >
                Olvidaste tu contrasena?
              </button>
            </div>
          </div>

          {/* Demo credentials */}
          <div className="mt-6 rounded-lg border border-border bg-accent/50 p-4">
            <p className="mb-2 text-xs font-medium text-accent-foreground">Credenciales de prueba:</p>
            <div className="flex flex-col gap-1 text-xs text-muted-foreground">
              <span>Admin: 1234567890 / admin123</span>
              <span>Funcionario: 0987654321 / func1234</span>
              <span>Guarda: 5566778899 / guard123</span>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50">
          <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-lg">
            <h3 className="mb-1 text-lg font-semibold text-card-foreground">Recuperar Contrasena</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Ingrese su documento y le enviaremos un correo de recuperacion
            </p>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="forgot-doc" className="text-sm font-medium text-card-foreground">
                  Documento
                </label>
                <input
                  id="forgot-doc"
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Numero de documento"
                  value={forgotDoc}
                  onChange={(e) => setForgotDoc(e.target.value.replace(/\D/g, ""))}
                  className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForgot(false)
                    setForgotDoc("")
                  }}
                  className="h-10 flex-1 rounded-lg border border-border text-sm font-medium text-card-foreground hover:bg-accent transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="h-10 flex-1 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                >
                  <Mail className="h-4 w-4" />
                  Enviar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
