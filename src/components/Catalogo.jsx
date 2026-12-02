
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { ShoppingBasket } from 'lucide-react'

// Convertir precios a números
function convertirPrecio(valor) {
  if (typeof valor === 'number') {
    return Number.isFinite(valor) ? valor : 0
  }

  const limpio = String(valor ?? '').replace(/[^\d-]/g, '')
  return Number(limpio) || 0
}

function Catalogo() {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [carrito, setCarrito] = useState([])
  const [cantidades, setCantidades] = useState({})
  const [procesando, setProcesando] = useState(false)

  // Cargar productos desde Supabase
  useEffect(() => {
    async function cargarProductos() {
      try {
        const { data, error } = await supabase
          .from('productos')
          .select('*')
          .eq('activo', true)
          .order('nombre')

        if (error) {
          setError('No fue posible cargar los productos.')
          console.error(error.message)
        } else {
          setProductos(data || [])
        }
      } catch (error) {
        setError('Ocurrió un error al cargar los productos.')
        console.error(error)
      } finally {
        setCargando(false)
      }
    }

    cargarProductos()
  }, [])

  // Cambiar cantidad seleccionada en el catálogo
  function cambiarCantidadSeleccionada(id, cantidad) {
    setCantidades((actuales) => ({
      ...actuales,
      [id]: cantidad
    }))
  }

  // Agregar producto al carrito
  function agregarAlCarrito(producto) {
    const cantidad = Number(cantidades[producto.id] || 1)
    const stock = Number(producto.existencias)

    if (
      !Number.isInteger(cantidad) ||
      cantidad < 1 ||
      cantidad > stock
    ) {
      alert('La cantidad seleccionada no es válida.')
      return
    }

    setCarrito((actual) => {
      const existente = actual.find(
        (item) => item.id === producto.id
      )

      const cantidadActual = existente
        ? Number(existente.cantidad)
        : 0

      if (cantidadActual + cantidad > stock) {
        alert('No hay suficientes existencias para esa cantidad.')
        return actual
      }

      if (existente) {
        return actual.map((item) =>
          item.id === producto.id
            ? {
                ...item,
                cantidad: Number(item.cantidad) + cantidad
              }
            : item
        )
      }

      return [
        ...actual,
        {
          ...producto,
          cantidad
        }
      ]
    })

    setCantidades((actuales) => ({
      ...actuales,
      [producto.id]: 1
    }))
  }

  // Aumentar o disminuir cantidad en el carrito
  function cambiarCantidadCarrito(id, cambio) {
    setCarrito((actual) =>
      actual
        .map((item) => {
          if (item.id !== id) return item

          const nuevaCantidad =
            Number(item.cantidad) + cambio

          const stock = Number(item.existencias)

          if (nuevaCantidad > stock) {
            alert('Has alcanzado las existencias disponibles.')
            return item
          }

          return {
            ...item,
            cantidad: nuevaCantidad
          }
        })
        .filter((item) => Number(item.cantidad) > 0)
    )
  }

  // Eliminar producto del carrito
  function eliminarDelCarrito(id) {
    setCarrito((actual) =>
      actual.filter((item) => item.id !== id)
    )
  }

  // Confirmar pedido en Supabase
  async function confirmarPedido() {
    if (carrito.length === 0) {
      alert('El carrito está vacío.')
      return
    }

    if (procesando) return

    try {
      setProcesando(true)

      const { data: sesion, error: errorSesion } =
        await supabase.auth.getUser()

      if (errorSesion || !sesion.user) {
        alert('Debes iniciar sesión para realizar un pedido.')
        return
      }

      const productosPedido = carrito.map((item) => ({
        producto_id: item.id,
        cantidad: Number(item.cantidad)
      }))

      const { data: pedidoId, error } = await supabase.rpc(
        'confirmar_pedido',
        {
          p_items: productosPedido
        }
      )

      if (error) {
        console.error('Error al confirmar pedido:', error)
        alert(error.message || 'No fue posible registrar el pedido.')
        return
      }

      setCarrito([])
      setCantidades({})

      const { data: productosActualizados, error: errorProductos } =
        await supabase
          .from('productos')
          .select('*')
          .eq('activo', true)
          .order('nombre')

      if (!errorProductos) {
        setProductos(productosActualizados || [])
      }

      alert(
        `¡Pedido registrado correctamente! Número de pedido: ${pedidoId}`
      )

    } catch (error) {
      console.error('Error inesperado:', error)
      alert('Ocurrió un error al procesar el pedido.')
    } finally {
      setProcesando(false)
    }
  }

  // Cantidad total de unidades
  const cantidadTotal = carrito.reduce(
    (total, item) =>
      total + Number(item.cantidad || 0),
    0
  )

  // Calcular total del carrito
  const totalCarrito = carrito.reduce(
    (total, item) => {
      const precio = convertirPrecio(item.precio)
      const cantidad = Number(item.cantidad) || 0

      return total + precio * cantidad
    },
    0
  )

  // Mostrar carga
  if (cargando) {
    return (
      <section className="catalogo">
        <p className="mensaje-catalogo">
          Cargando catálogo...
        </p>
      </section>
    )
  }

  return (
    <section className="catalogo">

      {/* Encabezado */}
      <div className="encabezado-catalogo">
        <span className="etiqueta-catalogo">
          AGROFRAMBUESA
        </span>

        <h2>Nuestros productos</h2>

        <p>
          Productos frescos, cultivados con dedicación.
        </p>
      </div>

      {error && (
        <p className="mensaje-error-catalogo">
          {error}
        </p>
      )}

      {/* Resumen del carrito */}
      <div className="resumen-carrito">
        <span className="titulo-resumen-carrito">
          <ShoppingBasket size={21} strokeWidth={1.8} />
          Mi carrito
        </span>

        <strong>
          {cantidadTotal} producto(s)
        </strong>

        <strong>
          ${totalCarrito.toLocaleString('es-CO')}
        </strong>
      </div>

      {/* Catálogo vacío */}
      {!error && productos.length === 0 && (
        <div className="catalogo-vacio">
          <span>🍓</span>
          <h3>No hay productos disponibles</h3>
          <p>
            Pronto encontrarás nuestros productos frescos.
          </p>
        </div>
      )}

      {/* Tarjetas de productos */}
      <div className="productos-grid">
        {productos.map((producto) => {
          const disponible =
            Number(producto.existencias) > 0

          const cantidadSeleccionada =
            Number(cantidades[producto.id] || 1)

          const productoEnCarrito = carrito.find(
            (item) => item.id === producto.id
          )

          const cantidadEnCarrito = productoEnCarrito
            ? Number(productoEnCarrito.cantidad)
            : 0

          const stockRestante =
            Number(producto.existencias) - cantidadEnCarrito

          return (
            <article
              className="tarjeta-producto"
              key={producto.id}
            >

              <div className="contenedor-foto-producto">
                {producto.imagen_url ? (
                  <img
                    src={producto.imagen_url}
                    alt={producto.nombre}
                    className="foto-producto"
                  />
                ) : (
                  <div className="imagen-producto">
                    🍓
                  </div>
                )}

                <span
                  className={
                    disponible
                      ? 'estado-producto disponible'
                      : 'estado-producto agotado'
                  }
                >
                  {disponible ? 'Disponible' : 'Agotado'}
                </span>
              </div>

              <div className="informacion-producto">

                <h3>{producto.nombre}</h3>

                <p className="descripcion-producto">
                  {producto.descripcion ||
                    'Producto fresco del campo'}
                </p>

                <div className="precio-producto">
                  ${convertirPrecio(producto.precio).toLocaleString('es-CO')}
                </div>

                <div className="detalle-producto">
                  <span>Presentación</span>
                  <strong>{producto.presentacion}</strong>
                </div>

                <div className="detalle-producto">
                  <span>Unidad de venta</span>
                  <strong>{producto.unidad}</strong>
                </div>

                <div className="detalle-producto">
                  <span>Existencias</span>
                  <strong>{producto.existencias}</strong>
                </div>

                {disponible && (
                  <>
                    <div className="selector-cantidad">
                      <label htmlFor={`cantidad-${producto.id}`}>
                        Cantidad:
                      </label>

                      <input
                        id={`cantidad-${producto.id}`}
                        type="number"
                        min="1"
                        max={Math.max(1, stockRestante)}
                        value={cantidadSeleccionada}
                        onChange={(e) => {
                          const valor =
                            Number(e.target.value) || 1

                          cambiarCantidadSeleccionada(
                            producto.id,
                            Math.max(
                              1,
                              Math.min(
                                Math.floor(valor),
                                Math.max(1, stockRestante)
                              )
                            )
                          )
                        }}
                      />
                    </div>

                    <button
                      className="boton-agregar-carrito"
                      onClick={() => agregarAlCarrito(producto)}
                      disabled={
                        stockRestante <= 0 ||
                        cantidadSeleccionada > stockRestante
                      }
                    >
                      Agregar al carrito
                      <ShoppingBasket
                        size={18}
                        strokeWidth={1.8}
                      />
                    </button>
                  </>
                )}

              </div>
            </article>
          )
        })}
      </div>

      {/* Carrito de compras */}
      <div className="seccion-carrito">

        <h2>
          <ShoppingBasket size={23} strokeWidth={1.8} />
          Mi carrito de compras
        </h2>

        {carrito.length === 0 ? (
          <p className="carrito-vacio">
            Aún no has agregado productos a tu carrito.
          </p>
        ) : (
          <>

            <div className="lista-carrito">

              {carrito.map((item) => {
                const precio = convertirPrecio(item.precio)
                const cantidad = Number(item.cantidad) || 0
                const subtotal = precio * cantidad

                return (
                  <article
                    className="item-carrito"
                    key={item.id}
                  >

                    <div className="informacion-item-carrito">

                      <h3>{item.nombre}</h3>

                      <p>
                        Precio unitario: $
                        {precio.toLocaleString('es-CO')}
                      </p>

                      <p>
                        Subtotal: $
                        {subtotal.toLocaleString('es-CO')}
                      </p>

                    </div>

                    <div className="controles-carrito">

                      <button
                        onClick={() =>
                          cambiarCantidadCarrito(item.id, -1)
                        }
                        aria-label={`Disminuir ${item.nombre}`}
                      >
                        −
                      </button>

                      <strong>
                        {cantidad}
                      </strong>

                      <button
                        onClick={() =>
                          cambiarCantidadCarrito(item.id, 1)
                        }
                        aria-label={`Aumentar ${item.nombre}`}
                      >
                        +
                      </button>

                      <button
                        className="boton-eliminar-carrito"
                        onClick={() =>
                          eliminarDelCarrito(item.id)
                        }
                      >
                        Eliminar
                      </button>

                    </div>

                  </article>
                )
              })}

            </div>

            {/* Total del pedido */}
            <div className="total-carrito">
              <h3>
                Total del pedido: $
                {totalCarrito.toLocaleString('es-CO')}
              </h3>
            </div>

            {/* Confirmar pedido */}
            <button
              className="boton-confirmar-pedido"
              onClick={confirmarPedido}
              disabled={procesando || carrito.length === 0}
            >
              {procesando
                ? 'Procesando pedido...'
                : 'Confirmar pedido'}
            </button>

          </>
        )}

      </div>

    </section>
  )
}

export default Catalogo
