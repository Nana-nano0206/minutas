import type {
  User,
  Ambiente,
  Recurso,
  SolicitudApertura,
  SolicitudCierre,
  RegistroGuarda,
  Solicitud,
} from "./types"

const STORAGE_KEYS = {
  users: "sena_users",
  ambientes: "sena_ambientes",
  recursos: "sena_recursos",
  solicitudesApertura: "sena_solicitudes_apertura",
  solicitudesCierre: "sena_solicitudes_cierre",
  registrosGuarda: "sena_registros_guarda",
  currentUser: "sena_current_user",
  seeded: "sena_seeded",
}

function getItems<T>(key: string): T[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : []
}

function setItems<T>(key: string, items: T[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(items))
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

// Users
export function getUsers(): User[] {
  return getItems<User>(STORAGE_KEYS.users)
}
export function setUsers(users: User[]): void {
  setItems(STORAGE_KEYS.users, users)
}
export function addUser(user: Omit<User, "id">): User {
  const users = getUsers()
  const newUser: User = { ...user, id: generateId() }
  users.push(newUser)
  setUsers(users)
  return newUser
}
export function updateUser(id: string, updates: Partial<User>): void {
  const users = getUsers()
  const index = users.findIndex((u) => u.id === id)
  if (index !== -1) {
    users[index] = { ...users[index], ...updates }
    setUsers(users)
  }
}
export function deleteUser(id: string): void {
  const users = getUsers().filter((u) => u.id !== id)
  setUsers(users)
}

// Ambientes
export function getAmbientes(): Ambiente[] {
  return getItems<Ambiente>(STORAGE_KEYS.ambientes)
}
export function setAmbientes(ambientes: Ambiente[]): void {
  setItems(STORAGE_KEYS.ambientes, ambientes)
}
export function addAmbiente(ambiente: Omit<Ambiente, "id">): Ambiente {
  const ambientes = getAmbientes()
  const newAmbiente: Ambiente = { ...ambiente, id: generateId() }
  ambientes.push(newAmbiente)
  setAmbientes(ambientes)
  return newAmbiente
}
export function updateAmbiente(id: string, updates: Partial<Ambiente>): void {
  const ambientes = getAmbientes()
  const index = ambientes.findIndex((a) => a.id === id)
  if (index !== -1) {
    ambientes[index] = { ...ambientes[index], ...updates }
    setAmbientes(ambientes)
  }
}
export function deleteAmbiente(id: string): void {
  const ambientes = getAmbientes().filter((a) => a.id !== id)
  setAmbientes(ambientes)
}

// Recursos
export function getRecursos(): Recurso[] {
  return getItems<Recurso>(STORAGE_KEYS.recursos)
}
export function setRecursos(recursos: Recurso[]): void {
  setItems(STORAGE_KEYS.recursos, recursos)
}
export function addRecurso(recurso: Omit<Recurso, "id">): Recurso {
  const recursos = getRecursos()
  const newRecurso: Recurso = { ...recurso, id: generateId() }
  recursos.push(newRecurso)
  setRecursos(recursos)
  return newRecurso
}
export function updateRecurso(id: string, updates: Partial<Recurso>): void {
  const recursos = getRecursos()
  const index = recursos.findIndex((r) => r.id === id)
  if (index !== -1) {
    recursos[index] = { ...recursos[index], ...updates }
    setRecursos(recursos)
  }
}
export function deleteRecurso(id: string): void {
  const recursos = getRecursos().filter((r) => r.id !== id)
  setRecursos(recursos)
}

// Solicitudes Apertura
export function getSolicitudesApertura(): SolicitudApertura[] {
  return getItems<SolicitudApertura>(STORAGE_KEYS.solicitudesApertura)
}
export function setSolicitudesApertura(items: SolicitudApertura[]): void {
  setItems(STORAGE_KEYS.solicitudesApertura, items)
}
export function addSolicitudApertura(
  solicitud: Omit<SolicitudApertura, "id">
): SolicitudApertura {
  const items = getSolicitudesApertura()
  const newItem: SolicitudApertura = { ...solicitud, id: generateId() }
  items.push(newItem)
  setSolicitudesApertura(items)
  return newItem
}
export function updateSolicitudApertura(
  id: string,
  updates: Partial<SolicitudApertura>
): void {
  const items = getSolicitudesApertura()
  const index = items.findIndex((s) => s.id === id)
  if (index !== -1) {
    items[index] = { ...items[index], ...updates }
    setSolicitudesApertura(items)
  }
}

// Solicitudes Cierre
export function getSolicitudesCierre(): SolicitudCierre[] {
  return getItems<SolicitudCierre>(STORAGE_KEYS.solicitudesCierre)
}
export function setSolicitudesCierre(items: SolicitudCierre[]): void {
  setItems(STORAGE_KEYS.solicitudesCierre, items)
}
export function addSolicitudCierre(
  solicitud: Omit<SolicitudCierre, "id">
): SolicitudCierre {
  const items = getSolicitudesCierre()
  const newItem: SolicitudCierre = { ...solicitud, id: generateId() }
  items.push(newItem)
  setSolicitudesCierre(items)
  return newItem
}
export function updateSolicitudCierre(
  id: string,
  updates: Partial<SolicitudCierre>
): void {
  const items = getSolicitudesCierre()
  const index = items.findIndex((s) => s.id === id)
  if (index !== -1) {
    items[index] = { ...items[index], ...updates }
    setSolicitudesCierre(items)
  }
}

// Registros Guarda
export function getRegistrosGuarda(): RegistroGuarda[] {
  return getItems<RegistroGuarda>(STORAGE_KEYS.registrosGuarda)
}
export function setRegistrosGuarda(items: RegistroGuarda[]): void {
  setItems(STORAGE_KEYS.registrosGuarda, items)
}
export function addRegistroGuarda(
  registro: Omit<RegistroGuarda, "id">
): RegistroGuarda {
  const items = getRegistrosGuarda()
  const newItem: RegistroGuarda = { ...registro, id: generateId() }
  items.push(newItem)
  setRegistrosGuarda(items)
  return newItem
}

// Auth
export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null
  const data = localStorage.getItem(STORAGE_KEYS.currentUser)
  return data ? JSON.parse(data) : null
}
export function setCurrentUser(user: User | null): void {
  if (typeof window === "undefined") return
  if (user) {
    localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user))
  } else {
    localStorage.removeItem(STORAGE_KEYS.currentUser)
  }
}

export function loginUser(
  documento: string,
  password: string
): User | null {
  const users = getUsers()
  const user = users.find(
    (u) => u.documento === documento && u.password === password
  )
  if (user) {
    setCurrentUser(user)
    return user
  }
  return null
}

export function logoutUser(): void {
  setCurrentUser(null)
}

// Unified dataService for Guarda and Funcionario pages
// Converts separate apertura/cierre solicitudes into a unified Solicitud[]
export const dataService = {
  getUsers,

  getSolicitudes(): Solicitud[] {
    const aperturas = getSolicitudesApertura()
    const cierres = getSolicitudesCierre()

    const unified: Solicitud[] = [
      ...aperturas.map((a): Solicitud => ({
        id: a.id,
        tipo: "apertura",
        funcionarioId: a.funcionarioId,
        piso: `Piso ${a.piso}`,
        ambiente: `Ambiente ${a.ambiente}`,
        tipoEvento: a.tipoEvento,
        estado: a.estado === "Pendiente" ? "pendiente"
          : a.estado === "Aceptada" ? "aprobada"
          : a.estado === "Rechazada" ? "rechazada"
          : a.estado === "Cerrada" ? "completada"
          : a.estado.toLowerCase(),
        fechaSolicitud: a.fechaHora,
        guardaId: (a as Record<string, unknown>).guardaId as string | undefined,
        fechaRespuesta: (a as Record<string, unknown>).fechaRespuesta as string | undefined,
        novedades: (a as Record<string, unknown>).novedades as string | undefined,
        novedadesGuarda: (a as Record<string, unknown>).novedadesGuarda as string | undefined,
        inventario: (a as Record<string, unknown>).inventario as Solicitud["inventario"],
      })),
      ...cierres.map((c): Solicitud => ({
        id: c.id,
        tipo: "cierre",
        funcionarioId: c.funcionarioId,
        piso: (() => {
          const apertura = aperturas.find(a => a.id === c.aperturaId)
          return apertura ? `Piso ${apertura.piso}` : "N/A"
        })(),
        ambiente: (() => {
          const apertura = aperturas.find(a => a.id === c.aperturaId)
          return apertura ? `Ambiente ${apertura.ambiente}` : "N/A"
        })(),
        estado: c.estado === "Pendiente" ? "pendiente"
          : c.estado === "Aceptada" ? "aprobada"
          : c.estado === "Rechazada" ? "rechazada"
          : c.estado === "Cerrada" ? "completada"
          : c.estado.toLowerCase(),
        fechaSolicitud: c.fechaHora,
        novedades: c.novedades,
        guardaId: (c as Record<string, unknown>).guardaId as string | undefined,
        fechaRespuesta: (c as Record<string, unknown>).fechaRespuesta as string | undefined,
        novedadesGuarda: (c as Record<string, unknown>).novedadesGuarda as string | undefined,
        inventario: (c as Record<string, unknown>).inventario as Solicitud["inventario"],
      })),
    ]

    return unified.sort((a, b) => new Date(b.fechaSolicitud).getTime() - new Date(a.fechaSolicitud).getTime())
  },

  updateSolicitud(solicitud: Solicitud): void {
    const aperturas = getSolicitudesApertura()
    const cierres = getSolicitudesCierre()

    const estadoMap: Record<string, string> = {
      pendiente: "Pendiente",
      aprobada: "Aceptada",
      rechazada: "Rechazada",
      completada: "Cerrada",
    }
    const mappedEstado = estadoMap[solicitud.estado] || solicitud.estado

    if (solicitud.tipo === "apertura") {
      const index = aperturas.findIndex(a => a.id === solicitud.id)
      if (index !== -1) {
        aperturas[index] = {
          ...aperturas[index],
          estado: mappedEstado as SolicitudApertura["estado"],
          ...(solicitud.guardaId && { guardaId: solicitud.guardaId }),
          ...(solicitud.fechaRespuesta && { fechaRespuesta: solicitud.fechaRespuesta }),
          ...(solicitud.novedadesGuarda && { novedadesGuarda: solicitud.novedadesGuarda }),
          ...(solicitud.inventario && { inventario: solicitud.inventario }),
        } as SolicitudApertura
        setSolicitudesApertura(aperturas)
      }
    } else {
      const index = cierres.findIndex(c => c.id === solicitud.id)
      if (index !== -1) {
        cierres[index] = {
          ...cierres[index],
          estado: mappedEstado as SolicitudCierre["estado"],
          ...(solicitud.guardaId && { guardaId: solicitud.guardaId }),
          ...(solicitud.fechaRespuesta && { fechaRespuesta: solicitud.fechaRespuesta }),
          ...(solicitud.novedadesGuarda && { novedadesGuarda: solicitud.novedadesGuarda }),
          ...(solicitud.inventario && { inventario: solicitud.inventario }),
        } as SolicitudCierre
        setSolicitudesCierre(cierres)
      }
    }
  },
}

// Seed data
export function seedData(): void {
  if (typeof window === "undefined") return
  if (localStorage.getItem(STORAGE_KEYS.seeded)) return

  const users: User[] = [
    {
      id: "u1",
      nombres: "Carlos",
      apellidos: "Martinez",
      documento: "1234567890",
      correo: "admin@sena.edu.co",
      password: "admin123",
      rol: "administrador",
      telefono: "3001234567",
      tipoContrato: "Planta",
    },
    {
      id: "u2",
      nombres: "Maria",
      apellidos: "Garcia",
      documento: "0987654321",
      correo: "maria.garcia@sena.edu.co",
      password: "func1234",
      rol: "funcionario",
      telefono: "3109876543",
      tipoContrato: "Contratista",
    },
    {
      id: "u3",
      nombres: "Luis",
      apellidos: "Rodriguez",
      documento: "1122334455",
      correo: "luis.rodriguez@sena.edu.co",
      password: "func1234",
      rol: "funcionario",
      telefono: "3201122334",
      tipoContrato: "Planta",
    },
    {
      id: "u4",
      nombres: "Pedro",
      apellidos: "Lopez",
      documento: "5566778899",
      correo: "pedro.lopez@sena.edu.co",
      password: "guard123",
      rol: "guarda",
      telefono: "3155566778",
      tipoContrato: "Contratista",
      codigoGuarda: "G-001",
    },
  ]

  const ambientes: Ambiente[] = [
    { id: "a1", numeroPiso: 2, numeroAmbiente: 201, capacidad: 30, estado: "Disponible", tipoCoordinacion: "TIC" },
    { id: "a2", numeroPiso: 2, numeroAmbiente: 202, capacidad: 25, estado: "Ocupado", tipoCoordinacion: "TIC", funcionarioAsignado: "u2", funcionarioNombre: "Maria Garcia", funcionarioDocumento: "0987654321", funcionarioTipoContrato: "Contratista" },
    { id: "a3", numeroPiso: 7, numeroAmbiente: 701, capacidad: 40, estado: "Disponible", tipoCoordinacion: "Administrativo" },
    { id: "a4", numeroPiso: 7, numeroAmbiente: 702, capacidad: 35, estado: "Mantenimiento", tipoCoordinacion: "TIC" },
    { id: "a5", numeroPiso: 8, numeroAmbiente: 801, capacidad: 30, estado: "Disponible", tipoCoordinacion: "Formacion" },
    { id: "a6", numeroPiso: 9, numeroAmbiente: 901, capacidad: 45, estado: "Disponible", tipoCoordinacion: "TIC" },
    { id: "a7", numeroPiso: 10, numeroAmbiente: 1001, capacidad: 30, estado: "Fuera de servicio", tipoCoordinacion: "Formacion" },
    { id: "a8", numeroPiso: 11, numeroAmbiente: 1101, capacidad: 25, estado: "Disponible", tipoCoordinacion: "Administrativo" },
    { id: "a9", numeroPiso: 12, numeroAmbiente: 1201, capacidad: 35, estado: "Ocupado", tipoCoordinacion: "TIC" },
    { id: "a10", numeroPiso: 14, numeroAmbiente: 1401, capacidad: 50, estado: "Disponible", tipoCoordinacion: "Formacion" },
  ]

  const recursos: Recurso[] = [
    { id: "r1", categoria: "Hardware", tipoRecurso: "Computador", marca: "HP", serial: "HP-001", modelo: "ProDesk 400", fechaIngreso: "2024-01-15", estado: "Disponible", encargado: "Carlos Martinez", tipoCoordinacion: "TIC", especificacionesTecnicas: "i5 10th Gen, 8GB RAM, 256GB SSD", novedades: "", ambienteAsignado: 201 },
    { id: "r2", categoria: "Hardware", tipoRecurso: "Computador", marca: "Dell", serial: "DL-002", modelo: "OptiPlex 3080", fechaIngreso: "2024-02-10", estado: "En uso", encargado: "Carlos Martinez", tipoCoordinacion: "TIC", especificacionesTecnicas: "i7 10th Gen, 16GB RAM, 512GB SSD", novedades: "", ambienteAsignado: 202 },
    { id: "r3", categoria: "Hardware", tipoRecurso: "Portatil", marca: "Lenovo", serial: "LN-003", modelo: "ThinkPad L14", fechaIngreso: "2024-03-05", estado: "Disponible", encargado: "Maria Garcia", tipoCoordinacion: "TIC", especificacionesTecnicas: "i5 11th Gen, 8GB RAM, 256GB SSD", novedades: "" },
    { id: "r4", categoria: "Hardware", tipoRecurso: "Portatil", marca: "HP", serial: "HP-004", modelo: "EliteBook 840", fechaIngreso: "2024-01-20", estado: "Mantenimiento", encargado: "Carlos Martinez", tipoCoordinacion: "TIC", especificacionesTecnicas: "i7 11th Gen, 16GB RAM, 512GB SSD", novedades: "Pantalla con pixel muerto" },
    { id: "r5", categoria: "Hardware", tipoRecurso: "Mouse", marca: "Logitech", serial: "LG-005", modelo: "M185", fechaIngreso: "2024-04-01", estado: "Disponible", encargado: "Carlos Martinez", tipoCoordinacion: "TIC", especificacionesTecnicas: "Inalambrico, USB", novedades: "", ambienteAsignado: 201 },
    { id: "r6", categoria: "Hardware", tipoRecurso: "Televisor", marca: "Samsung", serial: "SM-006", modelo: "UN55TU7000", fechaIngreso: "2024-02-28", estado: "En uso", encargado: "Maria Garcia", tipoCoordinacion: "Formacion", especificacionesTecnicas: "55 pulgadas, 4K UHD", novedades: "", ambienteAsignado: 701 },
    { id: "r7", categoria: "Hardware", tipoRecurso: "Videobim", marca: "Epson", serial: "EP-007", modelo: "PowerLite X49", fechaIngreso: "2024-05-10", estado: "Disponible", encargado: "Carlos Martinez", tipoCoordinacion: "Formacion", especificacionesTecnicas: "3600 lumenes, XGA", novedades: "" },
    { id: "r8", categoria: "Mobiliario", tipoRecurso: "Mesa", marca: "Rimax", serial: "RX-008", modelo: "Mesa Plegable", fechaIngreso: "2024-01-10", estado: "Disponible", encargado: "Carlos Martinez", tipoCoordinacion: "Administrativo", especificacionesTecnicas: "120x60cm, Plastico", novedades: "", ambienteAsignado: 801 },
    { id: "r9", categoria: "Mobiliario", tipoRecurso: "Silla", marca: "Rimax", serial: "RX-009", modelo: "Silla Ergonomica", fechaIngreso: "2024-03-15", estado: "Disponible", encargado: "Carlos Martinez", tipoCoordinacion: "Administrativo", especificacionesTecnicas: "Ergonomica, ajustable", novedades: "" },
    { id: "r10", categoria: "Mobiliario", tipoRecurso: "Tablero", marca: "Quartet", serial: "QT-010", modelo: "Tablero Acrilico", fechaIngreso: "2024-06-01", estado: "En uso", encargado: "Maria Garcia", tipoCoordinacion: "Formacion", especificacionesTecnicas: "120x90cm, Acrilico blanco", novedades: "", ambienteAsignado: 901 },
    { id: "r11", categoria: "Hardware", tipoRecurso: "Computador", marca: "HP", serial: "HP-011", modelo: "ProDesk 600", fechaIngreso: "2024-07-01", estado: "Disponible", encargado: "Carlos Martinez", tipoCoordinacion: "TIC", especificacionesTecnicas: "i5 12th Gen, 16GB RAM, 512GB SSD", novedades: "" },
    { id: "r12", categoria: "Hardware", tipoRecurso: "Padmouse", marca: "Logitech", serial: "LG-012", modelo: "Desk Mat", fechaIngreso: "2024-04-15", estado: "Disponible", encargado: "Carlos Martinez", tipoCoordinacion: "TIC", especificacionesTecnicas: "70x30cm, antideslizante", novedades: "", ambienteAsignado: 201 },
    { id: "r13", categoria: "Mobiliario", tipoRecurso: "Silla", marca: "Rimax", serial: "RX-013", modelo: "Silla Plegable", fechaIngreso: "2024-02-20", estado: "Dado de baja", encargado: "Carlos Martinez", tipoCoordinacion: "Administrativo", especificacionesTecnicas: "Plegable, plastico", novedades: "Pata rota" },
    { id: "r14", categoria: "Hardware", tipoRecurso: "Portatil", marca: "Acer", serial: "AC-014", modelo: "Aspire 5", fechaIngreso: "2024-08-01", estado: "Disponible", encargado: "Luis Rodriguez", tipoCoordinacion: "TIC", especificacionesTecnicas: "Ryzen 5, 8GB RAM, 256GB SSD", novedades: "" },
    { id: "r15", categoria: "Mobiliario", tipoRecurso: "Mesa", marca: "Rimax", serial: "RX-015", modelo: "Mesa Trabajo", fechaIngreso: "2024-05-20", estado: "Disponible", encargado: "Carlos Martinez", tipoCoordinacion: "Formacion", especificacionesTecnicas: "150x75cm, Madera", novedades: "", ambienteAsignado: 1101 },
  ]

  setUsers(users)
  setAmbientes(ambientes)
  setRecursos(recursos)
  setSolicitudesApertura([])
  setSolicitudesCierre([])
  setRegistrosGuarda([])

  localStorage.setItem(STORAGE_KEYS.seeded, "true")
}
