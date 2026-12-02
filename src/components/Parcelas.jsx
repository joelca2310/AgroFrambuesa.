
import { useState } from 'react'

function Parcelas() {
  const [parcelas, setParcelas] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('agroframbuesa_parcelas')
      ) || []
    } catch {
      return []
    }
  })

  const [nombre, setNombre] = useState('')
  const [variedad, setVariedad] = useState('')
  const [area, setArea] = useState('')

  function registrarParcela(e) {
    e.preventDefault()
    

    if (!nombre.trim() || !variedad.trim() || Number(area) <= 0) {
      alert('Completa todos los campos y escribe un área mayor que cero.')
      return
    }

    const nuevaParcela = {
      id: Date.now(),
      nombre: nombre.trim(),
      variedad: variedad.trim(),
      area: Number(area),
    }

    const nuevasParcelas = [...parcelas, nuevaParcela]

    localStorage.setItem(
  'agroframbuesa_parcelas',
  JSON.stringify(nuevasParcelas)
)

window.dispatchEvent(
  new Event('parcelasActualizadas')
)

    setParcelas(nuevasParcelas)
    setNombre('')
    setVariedad('')
    setArea('')
  }

  
function eliminarParcela(id) {
  const confirmar = window.confirm(
    '¿Estás seguro de que deseas eliminar esta parcela?'
  )

  if (!confirmar) return

  const nuevasParcelas = parcelas.filter(
    (parcela) => parcela.id !== id
  )

  localStorage.setItem(
    'agroframbuesa_parcelas',
    JSON.stringify(nuevasParcelas)
  )

  window.dispatchEvent(
  new Event('parcelasActualizadas')
)

  setParcelas(nuevasParcelas)
}


  return (
    <section className="panel-parcelas">
      <h2>Gestión de parcelas</h2>
      <p>Registra y consulta las parcelas de tu cultivo.</p>

      <form className="form-parcelas" onSubmit={registrarParcela}>
        <label htmlFor="nombre">Nombre de la parcela</label>
        <input
          id="nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej. Parcela Norte"
          required
        />

        <label htmlFor="variedad">Variedad del cultivo</label>
        <input
          id="variedad"
          value={variedad}
          onChange={(e) => setVariedad(e.target.value)}
          placeholder="Ej. Frambuesa"
          required
        />

        <label htmlFor="area">Área en metros cuadrados</label>
        <input
          id="area"
          type="number"
          min="0.01"
          step="0.01"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder="Ej. 250"
          required
        />

        <button type="submit">Registrar parcela</button>
      </form>

      <h3>Parcelas registradas: {parcelas.length}</h3>

      {parcelas.length === 0 ? (
        <p>Aún no hay parcelas registradas.</p>
      ) : (
        <div className="lista-parcelas">
          {parcelas.map((parcela) => (
            <article className="tarjeta-parcela" key={parcela.id}>
              <h4>{parcela.nombre}</h4>
              <p>Variedad: {parcela.variedad}</p>
              <p>Área: {parcela.area} m²</p>
              <button
              type="button"
              className="boton-eliminar"
              onClick={() => eliminarParcela(parcela.id)}
              >
              Eliminar parcela
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Parcelas
