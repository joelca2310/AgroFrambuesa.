
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

function AdminProductos() {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [registrando, setRegistrando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [precio, setPrecio] = useState('')
  const [unidad, setUnidad] = useState('kilogramo')
  const [presentacion, setPresentacion] = useState('1 kg')
  const [existencias, setExistencias] = useState('')
  const [archivoImagen, setArchivoImagen] = useState(null)

  // Estados para editar productos
const [productoEditando, setProductoEditando] = useState(null)
const [editNombre, setEditNombre] = useState('')
const [editDescripcion, setEditDescripcion] = useState('')
const [editPrecio, setEditPrecio] = useState('')
const [editUnidad, setEditUnidad] = useState('kilogramo')
const [editPresentacion, setEditPresentacion] = useState('')
const [editExistencias, setEditExistencias] = useState('')
const [editImagen, setEditImagen] = useState(null)

  async function cargarProductos() {
    setCargando(true)

    const { data, error } = await supabase
      .from('productos')
      .select('*')
      .order('nombre')

    if (error) {
      setMensaje('Error al cargar productos: ' + error.message)
    } else {
      setProductos(data || [])
    }

    setCargando(false)
  }

  useEffect(() => {
    cargarProductos()
  }, [])

  async function registrarProducto(e) {
    e.preventDefault()
    setMensaje('')
    setRegistrando(true)

    try {
      let urlImagen = null

      if (archivoImagen) {
        if (!archivoImagen.type.startsWith('image/')) {
          setMensaje('Selecciona un archivo de imagen válido.')
          setRegistrando(false)
          return
        }

        if (archivoImagen.size > 5 * 1024 * 1024) {
          setMensaje('La imagen no puede superar los 5 MB.')
          setRegistrando(false)
          return
        }

        const extension = archivoImagen.name.split('.').pop()
        const nombreArchivo = `${crypto.randomUUID()}.${extension}`
        const ruta = nombreArchivo

        const { error: errorImagen } = await supabase.storage
          .from('productos')
          .upload(ruta, archivoImagen, {
            cacheControl: '3600',
            upsert: false
          })

        if (errorImagen) {
          setMensaje('Error al subir la imagen: ' + errorImagen.message)
          setRegistrando(false)
          return
        }

        const { data: imagenPublica } = supabase.storage
          .from('productos')
          .getPublicUrl(ruta)

        urlImagen = imagenPublica.publicUrl
      }

      const { error } = await supabase
        .from('productos')
        .insert([{
          nombre: nombre.trim(),
          descripcion: descripcion.trim(),
          precio: Number(precio),
          unidad,
          presentacion: presentacion.trim(),
          existencias: Number(existencias),
          imagen_url: urlImagen
        }])

      if (error) {
        setMensaje('No se pudo registrar: ' + error.message)
        setRegistrando(false)
        return
      }

      setMensaje('¡Producto registrado correctamente!')

      setNombre('')
      setDescripcion('')
      setPrecio('')
      setUnidad('kilogramo')
      setPresentacion('1 kg')
      setExistencias('')
      setArchivoImagen(null)

      await cargarProductos()
    } catch (error) {
      setMensaje('Ocurrió un error inesperado: ' + error.message)
    }

    setRegistrando(false)
  }

  function iniciarEdicion(producto) {
  setProductoEditando(producto.id)
  setEditNombre(producto.nombre || '')
  setEditDescripcion(producto.descripcion || '')
  setEditPrecio(String(producto.precio ?? ''))
  setEditUnidad(producto.unidad || 'kilogramo')
  setEditPresentacion(producto.presentacion || '')
  setEditExistencias(String(producto.existencias ?? ''))
  setEditImagen(null)
  setMensaje('')
  }

  async function guardarEdicion(e) {
  e.preventDefault()
  setMensaje('')
  setRegistrando(true)

  try {
    const productoActual = productos.find(
      (producto) => producto.id === productoEditando
    )

    if (!productoActual) {
      setMensaje('No se encontró el producto que deseas editar.')
      setRegistrando(false)
      return
    }

    let urlImagen = productoActual.imagen_url || null


    if (editImagen) {
      if (!editImagen.type.startsWith('image/')) {
        setMensaje('Selecciona un archivo de imagen válido.')
        setRegistrando(false)
        return
      }

      if (editImagen.size > 5 * 1024 * 1024) {
        setMensaje('La imagen no puede superar los 5 MB.')
        setRegistrando(false)
        return
      }

      const extension = editImagen.name.split('.').pop()
      const nombreArchivo = `${crypto.randomUUID()}.${extension}`

      const { error: errorImagen } = await supabase.storage
        .from('productos')
        .upload(nombreArchivo, editImagen, {
          cacheControl: '3600',
          upsert: false
        })

      if (errorImagen) {
        setMensaje('Error al subir la nueva imagen: ' + errorImagen.message)
        setRegistrando(false)
        return
      }

      const { data: imagenPublica } = supabase.storage
        .from('productos')
        .getPublicUrl(nombreArchivo)

      urlImagen = imagenPublica.publicUrl
    }

    // Actualizar producto
    const { error } = await supabase
      .from('productos')
      .update({
        nombre: editNombre.trim(),
        descripcion: editDescripcion.trim(),
        precio: Number(editPrecio),
        unidad: editUnidad,
        presentacion: editPresentacion.trim(),
        existencias: Number(editExistencias),
        imagen_url: urlImagen
      })
      .eq('id', productoEditando)

    if (error) {
      setMensaje('No se pudieron guardar los cambios: ' + error.message)
      setRegistrando(false)
      return
    }

    setMensaje('¡Producto actualizado correctamente!')

    // Limpiar los campos de edición
    setProductoEditando(null)
    setEditNombre('')
    setEditDescripcion('')
    setEditPrecio('')
    setEditUnidad('kilogramo')
    setEditPresentacion('')
    setEditExistencias('')
    setEditImagen(null)

    await cargarProductos()
  } catch (error) {
    setMensaje('Error inesperado: ' + error.message)
  }

  setRegistrando(false)
}

  async function cambiarDisponibilidad(producto) {
    const confirmar = window.confirm(
      `¿Estás seguro de que deseas ${
      producto.activo ? 'desactivar' : 'activar'
      } el producto "${producto.nombre}"?`
    )

    if (!confirmar) return

    const { error } = await supabase
      .from('productos')
      .update({ activo: !producto.activo })
      .eq('id', producto.id)

    if (error) {
      setMensaje('No se pudo actualizar: ' + error.message)
      return
    }

    setMensaje('Disponibilidad actualizada.')
    await cargarProductos()
  }

  if (cargando) {
    return <p>Cargando productos...</p>
  }

  return (
    <section className="admin-productos">
      <div className="encabezado-admin-productos">
        <p className="etiqueta-admin">AGROFRAMBUESA</p>
        <h2>Administración de productos</h2>
        <p>Registra y administra los productos de tu cultivo.</p>
      </div>

      {mensaje && (
  <p
    className={`mensaje-producto ${
      mensaje.toLowerCase().includes('error') ||
      mensaje.toLowerCase().includes('no se pudo') ||
      mensaje.toLowerCase().includes('no se encontró')
        ? 'mensaje-error'
        : mensaje.toLowerCase().includes('selecciona') ||
          mensaje.toLowerCase().includes('no puede')
          ? 'mensaje-advertencia'
          : 'mensaje-exito'
       }`}
     role="status"
     >
     {mensaje}
     </p>
      )}

      <form
        className="formulario-producto"
        onSubmit={registrarProducto}
      >
        <h3>Registrar nuevo producto</h3>

        <div className="campo-producto campo-completo">
          <label htmlFor="nombre-producto">Nombre del producto</label>
          <input
            id="nombre-producto"
            type="text"
            placeholder="Ej. Frambuesa fresca"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </div>

        <div className="campo-producto campo-completo">
          <label htmlFor="descripcion-producto">Descripción</label>
          <textarea
            id="descripcion-producto"
            placeholder="Describe las características del producto..."
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            rows="3"
          />
        </div>

        <div className="fila-campos">
          <div className="campo-producto">
            <label htmlFor="precio-producto">Precio de venta ($)</label>
            <input
              id="precio-producto"
              type="number"
              min="0"
              step="0.01"
              placeholder="Ej. 15000"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              required
            />
          </div>

          <div className="campo-producto">
            <label htmlFor="unidad-producto">Unidad de venta</label>
            <select
              id="unidad-producto"
              value={unidad}
              onChange={(e) => setUnidad(e.target.value)}
            >
              <option value="kilogramo">Kilogramo</option>
              <option value="gramo">Gramo</option>
              <option value="bandeja">Bandeja</option>
              <option value="unidad">Unidad</option>
            </select>
          </div>
        </div>

        <div className="fila-campos">
          <div className="campo-producto">
            <label htmlFor="presentacion-producto">Presentación</label>
            <input
              id="presentacion-producto"
              type="text"
              placeholder="Ej. 250 g, 1 kg"
              value={presentacion}
              onChange={(e) => setPresentacion(e.target.value)}
              required
            />
          </div>

          <div className="campo-producto">
            <label htmlFor="existencias-producto">Existencias disponibles</label>
            <input
              id="existencias-producto"
              type="number"
              min="0"
              step="0.01"
              placeholder="Cantidad disponible"
              value={existencias}
              onChange={(e) => setExistencias(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="campo-producto campo-imagen">
          <label htmlFor="imagen-producto">Fotografía del producto</label>
          <input
            id="imagen-producto"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) =>
              setArchivoImagen(e.target.files?.[0] || null)
            }
          />
          <small>Formatos JPG, PNG o WebP. Máximo 5 MB.</small>

          {archivoImagen && (
            <p className="archivo-seleccionado">
              Archivo seleccionado: {archivoImagen.name}
            </p>
          )}
        </div>

        <button
          className="boton-registrar-producto"
          type="submit"
          disabled={registrando}
        >
          {registrando ? 'Registrando...' : 'Registrar producto'}
        </button>
      </form>


{productoEditando !== null && (
  <form
    className="formulario-producto formulario-edicion"
    onSubmit={guardarEdicion}
  >
    <h3>✏️ Editar producto</h3>

    <div className="campo-producto campo-completo">
      <label>Nombre del producto</label>
      <input
        type="text"
        value={editNombre}
        onChange={(e) => setEditNombre(e.target.value)}
        required
      />
    </div>

    <div className="campo-producto campo-completo">
      <label>Descripción</label>
      <textarea
        rows="3"
        value={editDescripcion}
        onChange={(e) => setEditDescripcion(e.target.value)}
      />
    </div>

    <div className="fila-campos">
      <div className="campo-producto">
        <label>Precio de venta ($)</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={editPrecio}
          onChange={(e) => setEditPrecio(e.target.value)}
          required
        />
      </div>

      <div className="campo-producto">
        <label>Unidad de venta</label>
        <select
          value={editUnidad}
          onChange={(e) => setEditUnidad(e.target.value)}
        >
          <option value="kilogramo">Kilogramo</option>
          <option value="gramo">Gramo</option>
          <option value="bandeja">Bandeja</option>
          <option value="unidad">Unidad</option>
        </select>
      </div>
    </div>

    <div className="fila-campos">
      <div className="campo-producto">
        <label>Presentación</label>
        <input
          type="text"
          value={editPresentacion}
          onChange={(e) => setEditPresentacion(e.target.value)}
          required
        />
      </div>

      <div className="campo-producto">
        <label>Existencias disponibles</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={editExistencias}
          onChange={(e) => setEditExistencias(e.target.value)}
          required
        />
      </div>
    </div>

    <div className="campo-producto campo-imagen">
      <label>Reemplazar fotografía (opcional)</label>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) =>
          setEditImagen(e.target.files?.[0] || null)
        }
      />
      <small>Si no seleccionas una imagen, se conserva la actual.</small>
    </div>

    <div className="botones-edicion">
      <button
        type="submit"
        className="boton-registrar-producto"
        disabled={registrando}
      >
        {registrando ? 'Guardando...' : 'Guardar cambios'}
      </button>

      <button
        type="button"
        className="boton-cancelar-edicion"
        onClick={() => {
          setProductoEditando(null)
          setEditNombre('')
          setEditDescripcion('')
          setEditPrecio('')
          setEditUnidad('kilogramo')
          setEditPresentacion('')
          setEditExistencias('')
          setEditImagen(null)
          setMensaje('')
        }}
      >
        Cancelar
      </button>
    </div>
  </form>
)}

      
      <div className="lista-admin-productos">
        <h3>Productos registrados ({productos.length})</h3>

        {productos.length === 0 ? (
          <p>No hay productos registrados.</p>
        ) : (
          <div className="grid-admin-productos">
            {productos.map((producto) => (
              <article
                key={producto.id}
                className="tarjeta-admin-producto"
              >
                {producto.imagen_url ? (
                  <img
                    src={producto.imagen_url}
                    alt={producto.nombre}
                    className="imagen-admin-producto"
                  />
                ) : (
                  <div className="imagen-admin-producto-placeholder">
                    🍓
                  </div>
                )}

                <div className="contenido-admin-producto">
                  <h4>{producto.nombre}</h4>
                  <p>{producto.descripcion}</p>

                  <strong className="precio-admin-producto">
                    ${Number(producto.precio).toLocaleString('es-CO')}
                  </strong>

                  <div className="datos-admin-producto">
                    <span>Presentación</span>
                    <span>{producto.presentacion}</span>
                  </div>

                  <div className="datos-admin-producto">
                    <span>Existencias</span>
                    <span>{producto.existencias} {producto.unidad}</span>
                  </div>

                  <span
                    className={
                      producto.activo
                        ? 'estado-producto disponible'
                        : 'estado-producto inactivo'
                    }
                  >
                    {producto.activo ? 'Disponible' : 'Inactivo'}
                  </span>

                  <button
                   type="button"
                   className="boton-editar-producto"
                   onClick={() => iniciarEdicion(producto)}
                  >
                   ✏️ Editar producto
                   </button>

                  <button
                    type="button"
                    className="boton-disponibilidad"
                    onClick={() => cambiarDisponibilidad(producto)}
                  >
                    {producto.activo ? 'Desactivar producto' : 'Activar producto'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default AdminProductos
