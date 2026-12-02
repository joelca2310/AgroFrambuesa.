import { useState, useEffect } from 'react'
import {
  Sprout,
  ClipboardList,
  Package,
  TriangleAlert
} from 'lucide-react'

function leerDatos(clave) {
  try {
    return JSON.parse(localStorage.getItem(clave)) || []
  } catch {
    return []
  }
}

function Dashboard() {
  const [parcelas, setParcelas] = useState(() =>
    leerDatos('agroframbuesa_parcelas')
  )

  const [tareas, setTareas] = useState(() =>
    leerDatos('agroframbuesa_tareas')
  )

  const [insumos, setInsumos] = useState(() =>
    leerDatos('agroframbuesa_insumos')
  )

  const [movimientos, setMovimientos] = useState(() =>
    leerDatos('agroframbuesa_movimientos')
  )

  useEffect(() => {
    function actualizarDatos() {
      setParcelas(leerDatos('agroframbuesa_parcelas'))
      setTareas(leerDatos('agroframbuesa_tareas'))
      setInsumos(leerDatos('agroframbuesa_insumos'))
      setMovimientos(leerDatos('agroframbuesa_movimientos'))
    }

    const eventos = [
      'parcelasActualizadas',
      'tareasActualizadas',
      'insumosActualizados',
      'movimientosActualizados',
    ]

    eventos.forEach((evento) => {
      window.addEventListener(evento, actualizarDatos)
    })

    return () => {
      eventos.forEach((evento) => {
        window.removeEventListener(evento, actualizarDatos)
      })
    }
  }, [])

  const tareasPendientes = tareas.filter(
    (tarea) => tarea.estado === 'Pendiente'
  )

  const tareasCompletadas = tareas.filter(
    (tarea) => tarea.estado === 'Completada'
  )

  const insumosBajos = insumos.filter(
    (insumo) => Number(insumo.cantidad) <= Number(insumo.stockMinimo)
  )

  const areaTotal = parcelas.reduce(
    (total, parcela) => total + Number(parcela.area || 0),
    0
  )

  const movimientosActivos = movimientos.filter(
    (movimiento) => movimiento.estado !== 'Anulado'
  )

  const proximasTareas = [...tareas]
    .filter((tarea) => tarea.estado === 'Pendiente')
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .slice(0, 5)

  const movimientosRecientes = [...movimientos]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5)

  return (
    <section className="dashboard">
      <div className="bienvenida-dashboard">
        <p className="etiqueta">PANEL PRINCIPAL</p>
        <h2>Resumen del cultivo</h2>
        <p>
          Consulta el estado general de AgroFrambuesa
          y administra tus actividades agrícolas.
        </p>
      </div>

      <div className="tarjetas-dashboard">

                <article className="tarjeta-dashboard">
          <Sprout size={30} strokeWidth={1.7} className="icono-dashboard" />
          <h3>Parcelas</h3>
          <strong>{parcelas.length}</strong>
          <p>Parcelas registradas</p>
        </article>

        <article className="tarjeta-dashboard">
          <ClipboardList size={30} strokeWidth={1.7} className="icono-dashboard" />
          <h3>Tareas pendientes</h3>
          <strong>{tareasPendientes.length}</strong>
          <p>Labores por realizar</p>
        </article>

        <article className="tarjeta-dashboard">
          <Package size={30} strokeWidth={1.7} className="icono-dashboard" />
          <h3>Insumos</h3>
          <strong>{insumos.length}</strong>
          <p>Productos registrados</p>
        </article>

        <article className="tarjeta-dashboard">
          <TriangleAlert size={30} strokeWidth={1.7} className="icono-dashboard" />
          <h3>Stock bajo</h3>
          <strong>{insumosBajos.length}</strong>
          <p>Insumos por revisar</p>
        </article>

      </div>

      <div className="resumen-dashboard">

        <article className="panel-resumen">
          <h3>Resumen de parcelas</h3>
          <p>
            Área total registrada:
            <strong> {areaTotal.toLocaleString('es-CO')} m²</strong>
          </p>
          <p>
            Total de parcelas:
            <strong> {parcelas.length}</strong>
          </p>
        </article>

        <article className="panel-resumen">
          <h3>Estado de las tareas</h3>
          <p>
            Pendientes:
            <strong> {tareasPendientes.length}</strong>
          </p>
          <p>
            Completadas:
            <strong> {tareasCompletadas.length}</strong>
          </p>
          <p>
            Total:
            <strong> {tareas.length}</strong>
          </p>
        </article>

        <article className="panel-resumen">
          <h3>Inventario</h3>
          <p>
            Insumos registrados:
            <strong> {insumos.length}</strong>
          </p>
          <p>
            Insumos con stock bajo:
            <strong> {insumosBajos.length}</strong>
          </p>
          <p>
            Movimientos activos:
            <strong> {movimientosActivos.length}</strong>
          </p>
        </article>

      </div>

      <div className="listas-dashboard">

        <article className="panel-resumen">
          <h3>Próximas tareas pendientes</h3>

          {proximasTareas.length === 0 ? (
            <p>No hay tareas pendientes.</p>
          ) : (
            proximasTareas.map((tarea) => (
              <div className="elemento-dashboard" key={tarea.id}>
                <strong>{tarea.titulo}</strong>
                <p>Parcela: {tarea.parcela}</p>
                <p>Fecha: {tarea.fecha}</p>
                <span>{tarea.estado}</span>
              </div>
            ))
          )}
        </article>

        <article className="panel-resumen">
          <h3>Movimientos recientes</h3>

          {movimientosRecientes.length === 0 ? (
            <p>No hay movimientos registrados.</p>
          ) : (
            movimientosRecientes.map((movimiento) => (
              <div className="elemento-dashboard" key={movimiento.id}>
                <strong>{movimiento.nombreInsumo}</strong>
                <p>
                  {movimiento.tipo}: {movimiento.cantidad} {movimiento.unidad}
                </p>
                <p>Fecha: {movimiento.fecha}</p>
                <span>{movimiento.estado || 'Activo'}</span>
              </div>
            ))
          )}
        </article>

      </div>
    </section>
  )
}

export default Dashboard
