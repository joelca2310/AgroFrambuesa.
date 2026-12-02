
import { useState, useEffect } from 'react'

function MovimientosInsumos() {
  const [insumos, setInsumos] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('agroframbuesa_insumos')
      ) || []
    } catch {
      return []
    }
  })

  const [movimientos, setMovimientos] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('agroframbuesa_movimientos')
      ) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
  function actualizarDatos() {
    try {
      const insumosGuardados = JSON.parse(
        localStorage.getItem('agroframbuesa_insumos')
      ) || []

      const movimientosGuardados = JSON.parse(
        localStorage.getItem('agroframbuesa_movimientos')
      ) || []

      setInsumos(insumosGuardados)
      setMovimientos(movimientosGuardados)
    } catch {
      setInsumos([])
      setMovimientos([])
    }
  }

  window.addEventListener('insumosActualizados', actualizarDatos)
  window.addEventListener('movimientosActualizados', actualizarDatos)

  return () => {
    window.removeEventListener('insumosActualizados', actualizarDatos)
    window.removeEventListener('movimientosActualizados', actualizarDatos)
  }
   }, [])

  const [insumoId, setInsumoId] = useState('')
  const [tipo, setTipo] = useState('Entrada')
  const [cantidad, setCantidad] = useState('')
  const [observacion, setObservacion] = useState('')

  function registrarMovimiento(e) {
    e.preventDefault()

    const insumoSeleccionado = insumos.find(
      (insumo) => insumo.id === Number(insumoId)
    )

    if (!insumoSeleccionado) {
      alert('Selecciona un insumo válido.')
      return
    }

    if (!cantidad || Number(cantidad) <= 0) {
      alert('Ingresa una cantidad mayor que cero.')
      return
    }

    const cantidadMovimiento = Number(cantidad)

    if (
      tipo === 'Salida' &&
      cantidadMovimiento > insumoSeleccionado.cantidad
    ) {
      alert('No hay existencias suficientes para esta salida.')
      return
    }

    const nuevaCantidad =
      tipo === 'Entrada'
        ? insumoSeleccionado.cantidad + cantidadMovimiento
        : insumoSeleccionado.cantidad - cantidadMovimiento

    const nuevosInsumos = insumos.map((insumo) =>
      insumo.id === Number(insumoId)
        ? { ...insumo, cantidad: nuevaCantidad }
        : insumo
    )

    const nuevoMovimiento = {
    id: Date.now(),
    insumoId: insumoSeleccionado.id,
    nombreInsumo: insumoSeleccionado.nombre,
    tipo,
    cantidad: cantidadMovimiento,
    unidad: insumoSeleccionado.unidad,
    observacion: observacion.trim(),
    fecha: new Date().toLocaleDateString('es-CO'),
    estado: 'Activo',
    }

    const nuevosMovimientos = [
      nuevoMovimiento,
      ...movimientos,
    ]

    localStorage.setItem(
      'agroframbuesa_insumos',
      JSON.stringify(nuevosInsumos)
    )

    window.dispatchEvent(
    new Event('insumosActualizados')
    )

    localStorage.setItem(
      'agroframbuesa_movimientos',
      JSON.stringify(nuevosMovimientos)
    )

    window.dispatchEvent(
     new Event('movimientosActualizados')
    )

    setInsumos(nuevosInsumos)
    setMovimientos(nuevosMovimientos)
    setCantidad('')
    setObservacion('')
  }


function anularMovimiento(id) {
  const confirmar = window.confirm(
    '¿Deseas anular este movimiento? Se ajustarán las existencias del insumo.'
  )

  if (!confirmar) return

  const movimiento = movimientos.find(
    (item) => item.id === id
  )

  if (!movimiento || movimiento.estado === 'Anulado') {
    return
  }

  const insumoActual = insumos.find(
    (item) => item.id === movimiento.insumoId
  )

  if (!insumoActual) {
    alert('No se encontró el insumo relacionado.')
    return
  }

  const cantidadActualizada =
    movimiento.tipo === 'Entrada'
      ? insumoActual.cantidad - movimiento.cantidad
      : insumoActual.cantidad + movimiento.cantidad

  if (cantidadActualizada < 0) {
    alert(
      'No se puede anular esta entrada porque las existencias actuales no son suficientes.'
    )
    return
  }

  const nuevosInsumos = insumos.map((insumo) =>
    insumo.id === movimiento.insumoId
      ? { ...insumo, cantidad: cantidadActualizada }
      : insumo
  )

  const nuevosMovimientos = movimientos.map((item) =>
    item.id === id
      ? { ...item, estado: 'Anulado' }
      : item
  )

  localStorage.setItem(
    'agroframbuesa_insumos',
    JSON.stringify(nuevosInsumos)
  )

  localStorage.setItem(
    'agroframbuesa_movimientos',
    JSON.stringify(nuevosMovimientos)
  )

  window.dispatchEvent(
    new Event('insumosActualizados')
  )

  setInsumos(nuevosInsumos)
  setMovimientos(nuevosMovimientos)
}


  return (
    <section className="panel-parcelas">
      <h2>Movimientos de insumos</h2>
      <p>
        Registra las entradas y salidas de los productos
        utilizados en el cultivo.
      </p>

      {insumos.length === 0 ? (
        <p>
          Primero debes registrar al menos un insumo
          en el módulo de control de insumos.
        </p>
      ) : (
        <form
          className="form-parcelas"
          onSubmit={registrarMovimiento}
        >
          <label htmlFor="insumo-movimiento">
            Seleccionar insumo
          </label>

          <select
            id="insumo-movimiento"
            value={insumoId}
            onChange={(e) => setInsumoId(e.target.value)}
            required
          >
            <option value="">Selecciona un insumo</option>

            {insumos.map((insumo) => (
            <option
             key={insumo.id}
             value={insumo.id}
            >
            {insumo.nombre} — Existencias: {insumo.cantidad} {insumo.unidad}
            </option>
            ))}
          </select>

          <label htmlFor="tipo-movimiento">
            Tipo de movimiento
          </label>

          <select
            id="tipo-movimiento"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
          >
            <option value="Entrada">Entrada</option>
            <option value="Salida">Salida</option>
          </select>

          <label htmlFor="cantidad-movimiento">
            Cantidad
          </label>

          <input
            id="cantidad-movimiento"
            type="number"
            min="0.01"
            step="0.01"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            placeholder="Ej. 5"
            required
          />

          <label htmlFor="observacion-movimiento">
            Observaciones
          </label>

          <input
            id="observacion-movimiento"
            value={observacion}
            onChange={(e) => setObservacion(e.target.value)}
            placeholder="Ej. Aplicación en parcela norte"
          />

          <button type="submit">
            Registrar movimiento
          </button>
        </form>
      )}

      <h3>Historial de movimientos: {movimientos.length}</h3>

      {movimientos.length === 0 ? (
        <p>Aún no hay movimientos registrados.</p>
      ) : (
        <div className="lista-parcelas">
          {movimientos.map((movimiento) => (
            
           <article
            className="tarjeta-parcela"
            key={movimiento.id}
           >
           <h4>{movimiento.nombreInsumo}</h4>
           <p>Tipo: {movimiento.tipo}</p>
           <p>
           Cantidad: {movimiento.cantidad}{' '}
           {movimiento.unidad}
           </p>
           <p>Fecha: {movimiento.fecha}</p>
           <p>
               Observaciones:{' '}
              {movimiento.observacion || 'Sin observaciones'}
           </p>
           <p>
           Estado: <strong>{movimiento.estado || 'Activo'}</strong>
          </p>

          {movimiento.estado !== 'Anulado' && (
          <button
           type="button"
           className="boton-eliminar"
           onClick={() => anularMovimiento(movimiento.id)}
          >
          Anular movimiento
          </button>
          )}
         </article>

          ))}
        </div>
      )}
    </section>
  )
}

export default MovimientosInsumos
