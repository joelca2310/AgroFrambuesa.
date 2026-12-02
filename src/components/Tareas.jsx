import { useState, useEffect } from 'react'

function Tareas({ rol = 'administrador', nombreUsuario = '' }) {
  const esAdministrador = rol === 'administrador'
  const esTrabajador = rol === 'trabajador'

  const [tareas, setTareas] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('agroframbuesa_tareas')
      ) || []
    } catch {
      return []
    }
  })

  const [titulo, setTitulo] = useState('')
  const [parcela, setParcela] = useState('')

  const [parcelasDisponibles, setParcelasDisponibles] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('agroframbuesa_parcelas')
      ) || []
    } catch {
      return []
    }
  })

  const [tipo, setTipo] = useState('Riego')
  const [fecha, setFecha] = useState('')
  const [responsable, setResponsable] = useState('')

  useEffect(() => {
    function actualizarParcelas() {
      try {
        const guardadas = JSON.parse(
          localStorage.getItem('agroframbuesa_parcelas')
        ) || []

        setParcelasDisponibles(guardadas)
      } catch {
        setParcelasDisponibles([])
      }
    }

    window.addEventListener(
      'parcelasActualizadas',
      actualizarParcelas
    )

    return () => {
      window.removeEventListener(
        'parcelasActualizadas',
        actualizarParcelas
      )
    }
  }, [])

  function guardarTareas(nuevasTareas) {
    localStorage.setItem(
      'agroframbuesa_tareas',
      JSON.stringify(nuevasTareas)
    )

    window.dispatchEvent(
      new Event('tareasActualizadas')
    )

    setTareas(nuevasTareas)
  }

  function registrarTarea(e) {
    e.preventDefault()

    if (!esAdministrador) return

    if (
      !titulo.trim() ||
      !parcela.trim() ||
      !fecha ||
      !responsable.trim()
    ) {
      alert('Completa todos los campos.')
      return
    }

    const nuevaTarea = {
      id: Date.now(),
      titulo: titulo.trim(),
      parcela: parcela.trim(),
      tipo,
      fecha,
      responsable: responsable.trim(),
      estado: 'Pendiente',
    }

    guardarTareas([...tareas, nuevaTarea])

    setTitulo('')
    setParcela('')
    setTipo('Riego')
    setFecha('')
    setResponsable('')
  }

  function cambiarEstado(id) {
    const tareaSeleccionada = tareas.find(
      (tarea) => tarea.id === id
    )

    if (!tareaSeleccionada) return

    // El trabajador solo puede completar tareas pendientes.
    if (
      esTrabajador &&
      tareaSeleccionada.estado !== 'Pendiente'
    ) {
      return
    }

    const nuevasTareas = tareas.map((tarea) =>
      tarea.id === id
        ? {
            ...tarea,
            estado: esTrabajador
              ? 'Completada'
              : tarea.estado === 'Pendiente'
                ? 'Completada'
                : 'Pendiente',
          }
        : tarea
    )

    guardarTareas(nuevasTareas)
  }

  function eliminarTarea(id) {
    if (!esAdministrador) return

    const confirmar = window.confirm(
      '¿Deseas eliminar esta tarea?'
    )

    if (!confirmar) return

    const nuevasTareas = tareas.filter(
      (tarea) => tarea.id !== id
    )

    guardarTareas(nuevasTareas)
  }

  // Comparar responsables sin distinguir mayúsculas
  // ni espacios al inicio o al final.
  const tareasVisibles = esTrabajador
    ? tareas.filter(
        (tarea) =>
          (tarea.responsable || '')
            .trim()
            .toLowerCase() ===
          nombreUsuario.trim().toLowerCase()
      )
    : tareas

  return (
    <section className="panel-parcelas">
      <h2>
        {esTrabajador
          ? 'Mis tareas agrícolas'
          : 'Gestión de tareas agrícolas'}
      </h2>

      <p>
        {esTrabajador
          ? 'Consulta tus actividades asignadas y actualiza su estado.'
          : 'Programa y consulta las labores de cada parcela.'}
      </p>

      {esAdministrador && (
        <form
          className="form-parcelas"
          onSubmit={registrarTarea}
        >
          <label htmlFor="titulo-tarea">
            Nombre de la tarea
          </label>

          <input
            id="titulo-tarea"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ej. Aplicar fertilizante"
            required
          />

          <label htmlFor="parcela-tarea">
            Parcela
          </label>

          <select
            id="parcela-tarea"
            value={parcela}
            onChange={(e) => setParcela(e.target.value)}
            required
          >
            <option value="">Selecciona una parcela</option>

            {parcelasDisponibles.map((parcelaItem) => (
              <option
                key={parcelaItem.id}
                value={parcelaItem.nombre}
              >
                {parcelaItem.nombre}
              </option>
            ))}
          </select>

          {parcelasDisponibles.length === 0 && (
            <p>Primero debes registrar una parcela.</p>
          )}

          <label htmlFor="tipo-tarea">
            Tipo de actividad
          </label>

          <select
            id="tipo-tarea"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
          >
            <option>Riego</option>
            <option>Poda</option>
            <option>Fertilización</option>
            <option>Fumigación</option>
            <option>Cosecha</option>
            <option>Mantenimiento</option>
            <option>Otra</option>
          </select>

          <label htmlFor="fecha-tarea">
            Fecha programada
          </label>

          <input
            id="fecha-tarea"
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            required
          />

          <label htmlFor="responsable-tarea">
            Responsable
          </label>

          <input
            id="responsable-tarea"
            value={responsable}
            onChange={(e) => setResponsable(e.target.value)}
            placeholder="Nombre del responsable"
            required
          />

          <button type="submit">
            Registrar tarea
          </button>
        </form>
      )}

      <h3>
        {esTrabajador
          ? `Mis tareas: ${tareasVisibles.length}`
          : `Tareas registradas: ${tareas.length}`}
      </h3>

      {tareasVisibles.length === 0 ? (
        <p>
          {esTrabajador
            ? 'No tienes tareas asignadas por el momento.'
            : 'Aún no hay tareas registradas.'}
        </p>
      ) : (
        <div className="lista-parcelas">
          {tareasVisibles.map((tarea) => (
            <article
              className="tarjeta-parcela"
              key={tarea.id}
            >
              <h4>{tarea.titulo}</h4>

              <p>Parcela: {tarea.parcela}</p>
              <p>Tipo: {tarea.tipo}</p>
              <p>Fecha: {tarea.fecha}</p>
              <p>Responsable: {tarea.responsable}</p>

              <p>
                Estado: <strong>{tarea.estado}</strong>
              </p>

              {(esAdministrador ||
                (esTrabajador &&
                  tarea.estado === 'Pendiente')) && (
                <button
                  type="button"
                  onClick={() => cambiarEstado(tarea.id)}
                >
                  {esTrabajador
                    ? 'Marcar como completada'
                    : tarea.estado === 'Pendiente'
                      ? 'Marcar como completada'
                      : 'Volver a pendiente'}
                </button>
              )}

              {esAdministrador && (
                <button
                  type="button"
                  className="boton-eliminar"
                  onClick={() => eliminarTarea(tarea.id)}
                >
                  Eliminar tarea
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Tareas