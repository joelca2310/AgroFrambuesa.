
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabaseClient'
import {
  ShoppingBasket,
  RefreshCw,
  Search,
  Eye,
  X,
  Package,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  UserRound,
  CalendarDays
} from 'lucide-react'

const estados = [
  { valor: 'pendiente', nombre: 'Pendientes' },
  { valor: 'confirmado', nombre: 'Confirmados' },
  { valor: 'entregado', nombre: 'Entregados' },
  { valor: 'cancelado', nombre: 'Cancelados' }
]

const formatoDinero = (valor) =>
  Number(valor || 0).toLocaleString('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  })

const formatoFecha = (fecha) =>
  new Date(fecha).toLocaleString('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short'
  })

function Pedidos() {
  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [actualizando, setActualizando] = useState(false)
  const [error, setError] = useState('')

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')

  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null)
  const [detalles, setDetalles] = useState([])
  const [cargandoDetalles, setCargandoDetalles] = useState(false)
  const [guardandoEstado, setGuardandoEstado] = useState(false)

  async function cargarPedidos() {
    setActualizando(true)
    setError('')

    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*')
        .order('fecha', { ascending: false })

      if (error) throw error

      const listaPedidos = data || []
      const usuariosIds = [
        ...new Set(listaPedidos.map((pedido) => pedido.usuario_id))
      ]

      let perfiles = []

      if (usuariosIds.length > 0) {
        const { data: datosPerfiles, error: errorPerfiles } =
          await supabase
            .from('perfiles')
            .select('id, nombre')
            .in('id', usuariosIds)

        if (errorPerfiles) {
          console.error('Error consultando compradores:', errorPerfiles)
        } else {
          perfiles = datosPerfiles || []
        }
      }

      const pedidosConCliente = listaPedidos.map((pedido) => {
        const perfil = perfiles.find(
          (item) => item.id === pedido.usuario_id
        )

        return {
          ...pedido,
          nombre_cliente: perfil?.nombre || 'Cliente sin nombre'
        }
      })

      setPedidos(pedidosConCliente)

      if (pedidoSeleccionado) {
        const actualizado = pedidosConCliente.find(
          (pedido) => pedido.id === pedidoSeleccionado.id
        )

        if (actualizado) setPedidoSeleccionado(actualizado)
      }
    } catch (error) {
      console.error('Error cargando pedidos:', error)
      setError('No fue posible cargar los pedidos. Intenta nuevamente.')
    } finally {
      setCargando(false)
      setActualizando(false)
    }
  }

  useEffect(() => {
    cargarPedidos()
  }, [])

  async function verDetalles(pedido) {
    setPedidoSeleccionado(pedido)
    setDetalles([])
    setCargandoDetalles(true)

    const { data, error } = await supabase
      .from('detalle_pedidos')
      .select('*')
      .eq('pedido_id', pedido.id)

    if (error) {
      console.error('Error cargando detalles:', error)
      setError('No fue posible cargar los detalles del pedido.')
    } else {
      setDetalles(data || [])
    }

    setCargandoDetalles(false)
  }


async function cambiarEstado(nuevoEstado) {
  if (!pedidoSeleccionado || guardandoEstado) return

  setGuardandoEstado(true)

  try {
    const { error } = await supabase.rpc(
      'actualizar_estado_pedido',
      {
        p_pedido_id: pedidoSeleccionado.id,
        p_nuevo_estado: nuevoEstado
      }
    )

    if (error) throw error

    setPedidos((actuales) =>
      actuales.map((pedido) =>
        pedido.id === pedidoSeleccionado.id
          ? { ...pedido, estado: nuevoEstado }
          : pedido
      )
    )

    setPedidoSeleccionado((actual) => ({
      ...actual,
      estado: nuevoEstado
    }))

    alert(
      nuevoEstado === 'cancelado'
        ? 'Pedido cancelado y existencias devueltas correctamente.'
        : 'Estado del pedido actualizado correctamente.'
    )

    await cargarPedidos()

  } catch (error) {
    console.error('Error actualizando pedido:', error)
    alert(error.message || 'No fue posible actualizar el pedido.')
  } finally {
    setGuardandoEstado(false)
  }
}


  const pedidosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()

    return pedidos.filter((pedido) => {
      const coincideEstado =
        filtroEstado === 'todos' || pedido.estado === filtroEstado

      const coincideBusqueda =
        !texto ||
        String(pedido.id).includes(texto) ||
        pedido.nombre_cliente.toLowerCase().includes(texto)

      return coincideEstado && coincideBusqueda
    })
  }, [pedidos, busqueda, filtroEstado])

  const totalVentas = pedidos
    .filter((pedido) => pedido.estado !== 'cancelado')
    .reduce((total, pedido) => total + Number(pedido.total || 0), 0)

  const contarEstado = (estado) =>
    pedidos.filter((pedido) => pedido.estado === estado).length

  function iconoEstado(estado) {
    const iconos = {
      pendiente: <Clock size={15} />,
      confirmado: <CheckCircle2 size={15} />,
      entregado: <Truck size={15} />,
      cancelado: <XCircle size={15} />
    }

    return iconos[estado] || <Package size={15} />
  }

  if (cargando) {
    return (
      <section className="gestion-pedidos">
        <div className="pedidos-cargando">
          <RefreshCw className="giro-pedidos" size={28} />
          <p>Cargando pedidos...</p>
        </div>
      </section>
    )
  }

  return (
    <section className="gestion-pedidos">

      {/* Encabezado */}
      <div className="encabezado-pedidos">
        <div>
          <span className="etiqueta-pedidos">ADMINISTRACIÓN</span>
          <h2><ShoppingBasket size={25} /> Gestión de pedidos</h2>
          <p>Consulta, organiza y administra las compras realizadas.</p>
        </div>

        <button
          className="boton-actualizar-pedidos"
          onClick={cargarPedidos}
          disabled={actualizando}
        >
          <RefreshCw
            size={17}
            className={actualizando ? 'giro-pedidos' : ''}
          />
          {actualizando ? 'Actualizando...' : 'Actualizar'}
        </button>
      </div>

      {error && (
        <div className="alerta-pedidos">
          {error}
        </div>
      )}

      {/* Indicadores */}
      <div className="estadisticas-pedidos">

        <article className="tarjeta-estadistica">
          <div className="icono-estadistica verde">
            <ShoppingBasket size={22} />
          </div>
          <div>
            <span>Total de pedidos</span>
            <strong>{pedidos.length}</strong>
          </div>
        </article>

        <article className="tarjeta-estadistica">
          <div className="icono-estadistica amarillo">
            <Clock size={22} />
          </div>
          <div>
            <span>Pendientes</span>
            <strong>{contarEstado('pendiente')}</strong>
          </div>
        </article>

        <article className="tarjeta-estadistica">
          <div className="icono-estadistica azul">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <span>Confirmados</span>
            <strong>{contarEstado('confirmado')}</strong>
          </div>
        </article>

        <article className="tarjeta-estadistica">
          <div className="icono-estadistica morado">
            <Truck size={22} />
          </div>
          <div>
            <span>Entregados</span>
            <strong>{contarEstado('entregado')}</strong>
          </div>
        </article>

        <article className="tarjeta-estadistica ventas">
          <div className="icono-estadistica verde">
            <Package size={22} />
          </div>
          <div>
            <span>Valor no cancelado</span>
            <strong>{formatoDinero(totalVentas)}</strong>
          </div>
        </article>

      </div>

      {/* Buscador y filtros */}
      <div className="herramientas-pedidos">

        <div className="buscador-pedidos">
          <Search size={19} />
          <input
            type="text"
            placeholder="Buscar por número o nombre del comprador..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <select
          className="filtro-pedidos"
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
        >
          <option value="todos">Todos los estados</option>
          {estados.map((estado) => (
            <option key={estado.valor} value={estado.valor}>
              {estado.nombre}
            </option>
          ))}
        </select>

      </div>

      {/* Tabla */}
      <div className="contenedor-tabla-pedidos">

        <div className="titulo-tabla-pedidos">
          <div>
            <h3>Listado de compras</h3>
            <p>{pedidosFiltrados.length} pedido(s) encontrados</p>
          </div>
        </div>

        {pedidosFiltrados.length === 0 ? (
          <div className="pedidos-vacios">
            <ShoppingBasket size={42} />
            <h3>
              {pedidos.length === 0
                ? 'No hay pedidos registrados'
                : 'No se encontraron resultados'}
            </h3>
            <p>
              {pedidos.length === 0
                ? 'Cuando un comprador realice una compra aparecerá aquí.'
                : 'Prueba cambiando el texto de búsqueda o el filtro.'}
            </p>
          </div>
        ) : (
          <div className="tabla-pedidos-scroll">
            <table className="tabla-pedidos">
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Comprador</th>
                  <th>Fecha</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {pedidosFiltrados.map((pedido) => (
                  <tr key={pedido.id}>
                    <td className="numero-pedido">#{pedido.id}</td>

                    <td>
                      <div className="cliente-tabla">
                        <UserRound size={17} />
                        <span>{pedido.nombre_cliente}</span>
                      </div>
                    </td>

                    <td>{formatoFecha(pedido.fecha)}</td>

                    <td className="total-tabla">
                      {formatoDinero(pedido.total)}
                    </td>

                    <td>
                      <span className={`estado-pedido ${pedido.estado}`}>
                        {iconoEstado(pedido.estado)}
                        {pedido.estado}
                      </span>
                    </td>

                    <td>
                      <button
                        className="boton-ver-pedido"
                        onClick={() => verDetalles(pedido)}
                      >
                        <Eye size={16} />
                        Ver detalles
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Ventana de detalles */}
      {pedidoSeleccionado && (
        <div
          className="fondo-modal-pedidos"
          onClick={() => setPedidoSeleccionado(null)}
        >
          <div
            className="modal-detalles-pedido"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="encabezado-modal-pedido">
              <div>
                <span>DETALLE DE COMPRA</span>
                <h2>Pedido #{pedidoSeleccionado.id}</h2>
              </div>

              <button
                className="cerrar-modal-pedido"
                onClick={() => setPedidoSeleccionado(null)}
                aria-label="Cerrar"
              >
                <X size={22} />
              </button>
            </div>

            <div className="informacion-cliente-pedido">
              <div className="dato-pedido">
                <UserRound size={19} />
                <div>
                  <span>Comprador</span>
                  <strong>{pedidoSeleccionado.nombre_cliente}</strong>
                </div>
              </div>

              <div className="dato-pedido">
                <CalendarDays size={19} />
                <div>
                  <span>Fecha de compra</span>
                  <strong>{formatoFecha(pedidoSeleccionado.fecha)}</strong>
                </div>
              </div>
            </div>

            <h3 className="titulo-productos-pedido">
              <Package size={19} />
              Productos solicitados
            </h3>

            {cargandoDetalles ? (
              <p className="mensaje-detalles">Cargando productos...</p>
            ) : detalles.length === 0 ? (
              <p className="mensaje-detalles">
                Este pedido no tiene productos registrados.
              </p>
            ) : (
              <div className="lista-detalles-pedido">
                {detalles.map((detalle) => (
                  <div className="producto-detalle-pedido" key={detalle.id}>
                    <div>
                      <strong>{detalle.nombre_producto}</strong>
                      <span>
                        {detalle.cantidad} unidad(es) ×{' '}
                        {formatoDinero(detalle.precio_unitario)}
                      </span>
                    </div>

                    <strong>{formatoDinero(detalle.subtotal)}</strong>
                  </div>
                ))}
              </div>
            )}

            <div className="total-detalles-pedido">
              <span>Total de la compra</span>
              <strong>{formatoDinero(pedidoSeleccionado.total)}</strong>
            </div>

            <div className="control-estado-pedido">
              <label htmlFor="nuevo-estado-pedido">
                Actualizar estado del pedido
              </label>

              <select
                id="nuevo-estado-pedido"
                value={pedidoSeleccionado.estado}
                onChange={(e) => cambiarEstado(e.target.value)}
                disabled={guardandoEstado}
              >
                <option value="pendiente">Pendiente</option>
                <option value="confirmado">Confirmado</option>
                <option value="entregado">Entregado</option>
                <option value="cancelado">Cancelado</option>
              </select>

              {guardandoEstado && (
                <span>Guardando cambios...</span>
              )}
            </div>

          </div>
        </div>
      )}

    </section>
  )
}

export default Pedidos
