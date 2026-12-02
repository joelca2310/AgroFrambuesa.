
import { useState, useEffect } from 'react'

function Insumos() {
  const [insumos, setInsumos] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('agroframbuesa_insumos')
      ) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
  function actualizarInsumos() {
    try {
      const guardados = JSON.parse(
        localStorage.getItem('agroframbuesa_insumos')
      ) || []

      setInsumos(guardados)
    } catch {
      setInsumos([])
    }
  }

  window.addEventListener(
    'insumosActualizados',
    actualizarInsumos
  )

  return () => {
    window.removeEventListener(
      'insumosActualizados',
      actualizarInsumos
    )
  }
}, [])

  const [nombre, setNombre] = useState('')
  const [categoria, setCategoria] = useState('Fertilizante')
  const [cantidad, setCantidad] = useState('')
  const [unidad, setUnidad] = useState('kg')
  const [stockMinimo, setStockMinimo] = useState('')

  function registrarInsumo(e) {
    e.preventDefault()

    if (
      !nombre.trim() ||
      cantidad === '' ||
      stockMinimo === '' ||
      Number(cantidad) < 0 ||
      Number(stockMinimo) < 0
    ) {
      alert('Completa los campos con cantidades válidas.')
      return
    }

    const nuevoInsumo = {
      id: Date.now(),
      nombre: nombre.trim(),
      categoria,
      cantidad: Number(cantidad),
      unidad,
      stockMinimo: Number(stockMinimo),
    }

    const nuevosInsumos = [...insumos, nuevoInsumo]

    localStorage.setItem(
      'agroframbuesa_insumos',
      JSON.stringify(nuevosInsumos)
    )

    window.dispatchEvent(
     new Event('insumosActualizados')
    )

    setInsumos(nuevosInsumos)
    setNombre('')
    setCategoria('Fertilizante')
    setCantidad('')
    setUnidad('kg')
    setStockMinimo('')
  }

  function eliminarInsumo(id) {
    const confirmar = window.confirm(
      '¿Estás seguro de que deseas eliminar este insumo?'
    )

    if (!confirmar) return

    const nuevosInsumos = insumos.filter(
      (insumo) => insumo.id !== id
    )

    localStorage.setItem(
      'agroframbuesa_insumos',
      JSON.stringify(nuevosInsumos)
    )

    window.dispatchEvent(
     new Event('insumosActualizados')
    )

    setInsumos(nuevosInsumos)
  }

  return (
    <section className="panel-parcelas">
      <h2>Control de insumos agrícolas</h2>
      <p>
        Registra los productos y consulta las existencias
        disponibles para el cultivo.
      </p>

      <form
        className="form-parcelas"
        onSubmit={registrarInsumo}
      >
        <label htmlFor="nombre-insumo">
          Nombre del insumo
        </label>
        <input
          id="nombre-insumo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej. Abono orgánico"
          required
        />

        <label htmlFor="categoria-insumo">
          Categoría
        </label>
        <select
          id="categoria-insumo"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
          <option>Fertilizante</option>
          <option>Abono</option>
          <option>Control de plagas</option>
          <option>Herramienta</option>
          <option>Otro</option>
        </select>

        <label htmlFor="cantidad-insumo">
          Cantidad disponible
        </label>
        <input
          id="cantidad-insumo"
          type="number"
          min="0"
          step="0.01"
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          placeholder="Ej. 25"
          required
        />

        <label htmlFor="unidad-insumo">
          Unidad de medida
        </label>
        <select
          id="unidad-insumo"
          value={unidad}
          onChange={(e) => setUnidad(e.target.value)}
        >
          <option value="kg">Kilogramos (kg)</option>
          <option value="g">Gramos (g)</option>
          <option value="L">Litros (L)</option>
          <option value="mL">Mililitros (mL)</option>
          <option value="unidades">Unidades</option>
          <option value="bultos">Bultos</option>
        </select>

        <label htmlFor="stock-minimo">
          Stock mínimo
        </label>
        <input
          id="stock-minimo"
          type="number"
          min="0"
          step="0.01"
          value={stockMinimo}
          onChange={(e) => setStockMinimo(e.target.value)}
          placeholder="Ej. 5"
          required
        />

        <button type="submit">
          Registrar insumo
        </button>
      </form>

      <h3>Insumos registrados: {insumos.length}</h3>

      {insumos.length === 0 ? (
        <p>Aún no hay insumos registrados.</p>
      ) : (
        <div className="lista-parcelas">
          {insumos.map((insumo) => (
            <article
              className="tarjeta-parcela"
              key={insumo.id}
            >
              <h4>{insumo.nombre}</h4>
              <p>Categoría: {insumo.categoria}</p>
              <p>
                Existencias: {insumo.cantidad} {insumo.unidad}
              </p>
              <p>
                Stock mínimo: {insumo.stockMinimo}{' '}
                {insumo.unidad}
              </p>

              {insumo.cantidad <= insumo.stockMinimo && (
                <p role="status">
                  <strong>Atención: stock bajo</strong>
                </p>
              )}

              <button
                type="button"
                className="boton-eliminar"
                onClick={() => eliminarInsumo(insumo.id)}
              >
                Eliminar insumo
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Insumos
