
import AdminProductos from './components/AdminProductos'
import Catalogo from './components/Catalogo'
import Pedidos from './components/Pedidos'
import { useState, useEffect } from 'react'
import './App.css'
import { supabase } from './supabaseClient'
import Acceso from './components/Acceso'
import Dashboard from './components/Dashboard'
import Parcelas from './components/Parcelas'
import Tareas from './components/Tareas'
import Insumos from './components/Insumos'
import MovimientosInsumos from './components/MovimientosInsumos'
import logoAgro from './assets/logo-agroframbuesa.png'

import {
  LayoutDashboard,
  Sprout,
  ClipboardList,
  Package,
  ArrowLeftRight,
  ShoppingBasket,
  UserRound,
  ShoppingCart,
} from 'lucide-react'

function App() {
  const [usuario, setUsuario] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [seccionActiva, setSeccionActiva] = useState('inicio')

  // Comprobar si existe una sesión
  useEffect(() => {
    async function comprobarSesion() {
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        console.error('Error al comprobar sesión:', error.message)
      }

      setUsuario(data?.session?.user ?? null)
      setCargando(false)
    }

    comprobarSesion()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, session) => {
      setUsuario(session?.user ?? null)
      setPerfil(null)
      setSeccionActiva('inicio')
    })

    return () => subscription.unsubscribe()
  }, [])

  // Obtener perfil y rol
  useEffect(() => {
    let activo = true

    async function cargarPerfil() {
      if (!usuario) {
        setPerfil(null)
        return
      }

      const { data, error } = await supabase
        .from('perfiles')
        .select('id, nombre, rol')
        .eq('id', usuario.id)
        .single()

      if (!activo) return

      if (error) {
        console.error('Error al cargar perfil:', error.message)
        setPerfil(null)
        return
      }

      setPerfil(data)
    }

    cargarPerfil()

    return () => {
      activo = false
    }
  }, [usuario])

  async function cerrarSesion() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert('No se pudo cerrar sesión: ' + error.message)
    }
  }

  if (cargando) {
    return <p>Cargando AgroFrambuesa...</p>
  }

  if (!usuario) {
    return <Acceso alIngresar={setUsuario} />
  }

  if (!perfil) {
    return <p>Consultando el perfil del usuario...</p>
  }

  // Opciones del menú según el rol
  const opciones = perfil.rol === 'administrador'
    ? [
        { id: 'inicio', nombre: 'Inicio', icono: LayoutDashboard },
        { id: 'parcelas', nombre: 'Parcelas', icono: Sprout },
        { id: 'tareas', nombre: 'Tareas', icono: ClipboardList },
        { id: 'insumos', nombre: 'Insumos', icono: Package },
        { id: 'movimientos', nombre: 'Movimientos', icono: ArrowLeftRight },
        { id: 'productos', nombre: 'Productos', icono: ShoppingBasket },
        { id: 'pedidos', nombre: 'Pedidos', icono: ShoppingCart },
      ]
    : perfil.rol === 'trabajador'
      ? [
          { id: 'tareas', nombre: 'Mis tareas', icono: ClipboardList },
        ]
      : [
          { id: 'cuenta', nombre: 'Mi cuenta', icono: UserRound },
          { id: 'catalogo', nombre: 'Catálogo', icono: ShoppingBasket },
        ]

  // Mostrar sección seleccionada
  function mostrarSeccion() {
    switch (seccionActiva) {
      case 'productos':
        return <AdminProductos />

      case 'pedidos':
        return <Pedidos />

      case 'catalogo':
        return <Catalogo />

      case 'parcelas':
        return <Parcelas />

      case 'tareas':
        return (
          <Tareas
            rol={perfil.rol}
            nombreUsuario={perfil.nombre}
          />
        )

      case 'insumos':
        return <Insumos />

      case 'movimientos':
        return <MovimientosInsumos />

      case 'cuenta':
        return (
          <section className="panel-comprador">
            <h2>Mi cuenta</h2>
            <p>Nombre: {perfil.nombre}</p>
            <p>Correo: {usuario.email}</p>
            <p>Rol: {perfil.rol}</p>
          </section>
        )

      case 'inicio':
        if (perfil.rol === 'administrador') {
          return <Dashboard />
        }

        if (perfil.rol === 'trabajador') {
          return (
            <Tareas
              rol={perfil.rol}
              nombreUsuario={perfil.nombre}
            />
          )
        }

        return (
          <section className="panel-comprador">
            <h2>¡Bienvenido a AgroFrambuesa!</h2>
            <p>Nos alegra tenerte con nosotros.</p>
            <h3>Panel de comprador</h3>
            <p>
              Consulta nuestros productos y realiza tus pedidos.
            </p>
          </section>
        )

      default:
        return <p>Sección no disponible.</p>
    }
  }

  return (
    <div className="app">

      <header className="encabezado">
        <div className="marca">
          <img
            src={logoAgro}
            alt="Logo AgroFrambuesa"
            className="logo-imagen"
          />
        </div>

        <div className="acciones-usuario">
          <span className="estado">
            {perfil.nombre || usuario.email} · {perfil.rol}
          </span>

          <button type="button" onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="estructura-app">

        <aside className="menu-lateral">
          <h3>MENÚ PRINCIPAL</h3>

          <nav>
            {opciones.map((opcion) => {
              const Icono = opcion.icono

              return (
                <button
                  key={opcion.id}
                  type="button"
                  className={
                    seccionActiva === opcion.id
                      ? 'opcion-menu activa'
                      : 'opcion-menu'
                  }
                  onClick={() => setSeccionActiva(opcion.id)}
                >
                  <Icono size={20} strokeWidth={1.8} />
                  {opcion.nombre}
                </button>
              )
            })}
          </nav>
        </aside>

        <main className="contenido">
          {mostrarSeccion()}

          <footer>
            AgroFrambuesa · AgroSoft Rural S.A.S. · 2026
          </footer>
        </main>

      </div>
    </div>
  )
}

export default App
