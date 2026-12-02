
import { useState } from 'react'
import { supabase } from '../supabaseClient'
import logoAgro from '../assets/logo-agroframbuesa.png'

function Acceso({ alIngresar }) {
  const [modo, setModo] = useState('login')
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  async function manejarAcceso(e) {
    e.preventDefault()
    setMensaje('')
    setCargando(true)

    try {
      if (modo === 'registro') {
        const { data, error } = await supabase.auth.signUp({
          email: correo,
          password: contrasena,
          options: {
            data: { nombre }
          }
        })

        if (error) throw error

        if (data.session) {
          alIngresar(data.session.user)
        } else {
          setMensaje(
            'Registro creado. Revisa tu correo para confirmar la cuenta.'
          )
        }
      } else {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email: correo,
            password: contrasena
          })

        if (error) throw error

        alIngresar(data.user)
      }
    } catch (error) {
      setMensaje(error.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <section className="acceso">
      <div className="acceso-tarjeta">
        <img
  src={logoAgro}
  alt="Logo AgroFrambuesa"
  className="logo-acceso"
/>

        <h2>
          {modo === 'login'
            ? 'Iniciar sesión'
            : 'Registro de comprador'}
        </h2>

        <form onSubmit={manejarAcceso}>
          {modo === 'registro' && (
            <input
              type="text"
              placeholder="Nombre completo"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Correo electrónico"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Contraseña (mínimo 8 caracteres)"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            minLength={8}
            required
          />

          <button type="submit" disabled={cargando}>
            {cargando
              ? 'Procesando...'
              : modo === 'login'
                ? 'Ingresar'
                : 'Crear cuenta'}
          </button>
        </form>

        {mensaje && <p role="status">{mensaje}</p>}

        <button
          type="button"
          onClick={() => {
            setModo(modo === 'login' ? 'registro' : 'login')
            setMensaje('')
          }}
        >
          {modo === 'login'
            ? '¿Eres nuevo? Regístrate como comprador'
            : 'Ya tengo una cuenta. Iniciar sesión'}
        </button>
      </div>
    </section>
  )
}

export default Acceso
