export type Rol = "administrador" | "funcionario" | "guarda"

export type TipoContrato = "Planta" | "Contratista" | "Provisional"

export type EstadoRecurso = "Disponible" | "En uso" | "Mantenimiento" | "Dado de baja"

export type EstadoAmbiente = "Disponible" | "Ocupado" | "Mantenimiento" | "Fuera de servicio"

export type CategoriaRecurso = "Mobiliario" | "Hardware"

export type TipoRecurso =
  | "Portatil"
  | "Computador"
  | "Mouse"
  | "Padmouse"
  | "Mesa"
  | "Silla"
  | "Videobim"
  | "Televisor"
  | "Tablero"

export type TipoEvento = "Formacion" | "Evento" | "Reunion" | "Actividad"

export type EstadoSolicitud = "Pendiente" | "Aceptada" | "Rechazada" | "En proceso" | "Cerrada"

export interface User {
  id: string
  nombres: string
  apellidos: string
  documento: string
  correo: string
  password: string
  rol: Rol
  telefono: string
  tipoContrato: TipoContrato
  codigoGuarda?: string
}

export interface Ambiente {
  id: string
  numeroPiso: number
  numeroAmbiente: number
  capacidad: number
  estado: EstadoAmbiente
  tipoCoordinacion: string
  funcionarioAsignado?: string
  funcionarioNombre?: string
  funcionarioDocumento?: string
  funcionarioTipoContrato?: string
}

export interface Recurso {
  id: string
  categoria: CategoriaRecurso
  tipoRecurso: TipoRecurso
  marca: string
  serial: string
  modelo: string
  fechaIngreso: string
  estado: EstadoRecurso
  encargado: string
  tipoCoordinacion: string
  especificacionesTecnicas: string
  novedades: string
  ambienteAsignado?: number
}

export interface SolicitudApertura {
  id: string
  funcionarioId: string
  nombres: string
  apellidos: string
  documento: string
  fechaHora: string
  tipoEvento: TipoEvento
  piso: number
  ambiente: number
  estado: EstadoSolicitud
}

export interface SolicitudCierre {
  id: string
  aperturaId: string
  funcionarioId: string
  novedades: string
  estado: EstadoSolicitud
  fechaHora: string
}

export interface RegistroGuarda {
  id: string
  solicitudId: string
  tipo: "apertura" | "cierre"
  guardaId: string
  guardaNombre: string
  recursos: InventarioRecursos
  novedades: string
  fechaHora: string
}

export interface InventarioRecursos {
  computadores: number
  portatiles: number
  televisor: number
  videobim: number
  tablero: number
  sillas: number
  mesas: number
}

export const PISOS_AMBIENTES: Record<number, number[]> = {
  2: [201, 202, 203, 204],
  3: [301],
  7: [701, 702, 703, 704, 705],
  8: [801, 802, 803, 804, 805],
  9: [901, 902, 903, 904, 905],
  10: [1001, 1002, 1003, 1004, 1005],
  11: [1101, 1102, 1103, 1104, 1105],
  12: [1201, 1202, 1203, 1204, 1205],
  14: [1401, 1402, 1403, 1404, 1405, 1406],
}

export const PISOS = Object.keys(PISOS_AMBIENTES).map(Number)

export const TIPOS_RECURSO_POR_CATEGORIA: Record<CategoriaRecurso, TipoRecurso[]> = {
  Hardware: ["Portatil", "Computador", "Mouse", "Padmouse", "Videobim", "Televisor"],
  Mobiliario: ["Mesa", "Silla", "Tablero"],
}

// Unified solicitud type used by Guarda and Funcionario historial pages
export interface Solicitud {
  id: string
  tipo: "apertura" | "cierre"
  funcionarioId: string
  piso: string
  ambiente: string
  tipoEvento?: TipoEvento
  estado: string
  fechaSolicitud: string
  fechaRespuesta?: string
  guardaId?: string
  novedades?: string
  novedadesGuarda?: string
  inventario?: InventarioRecursos
}
