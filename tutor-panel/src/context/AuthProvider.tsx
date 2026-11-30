import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { authApi } from '../api/auth.api';
import { useFotoPerfil } from '../hooks/useFotoPerfil';
import type { Usuario, AuthContextType } from '../types/index';
import { limpiarSesionGuardada, limpiarSesionLocal } from '../utils/almacenamientoSesion';
import { AuthContext } from './AuthContext';

export interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const usuarioGuardado = sessionStorage.getItem('usuario');
    if (usuarioGuardado) {
      try {
        return JSON.parse(usuarioGuardado) as Usuario;
      } catch {
        return null;
      }
    } else {
      return null;
    }
  });

  const [token, setToken] = useState<string | null>(() => {
    const tokenGuardado = sessionStorage.getItem('token');
    if (tokenGuardado) {
      return tokenGuardado;
    } else {
      return null;
    }
  });

  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const limpiarSesion = useCallback(() => {
    setUsuario(null);
    setToken(null);
    setError(null);
    limpiarSesionGuardada();
  }, []);

  useEffect(() => {
    limpiarSesionLocal();
    const controlador = new AbortController();
    const { signal } = controlador;

    async function verificarSesion() {
      const tokenGuardado = sessionStorage.getItem('token');

      if (!tokenGuardado) {
        setCargando(false);
        return;
      }

      try {
        const data = await authApi.obtenerPerfil(signal);
        if (signal.aborted) return;
        setUsuario(data.usuario);
        sessionStorage.setItem('usuario', JSON.stringify(data.usuario));
      } catch (err) {
        if (signal.aborted) return;
        console.warn('[AUTH] Sesion expirada o invalida:', err instanceof Error ? err.message : err);
        limpiarSesion();
      } finally {
        if (!signal.aborted) setCargando(false);
      }
    }

    void verificarSesion();
    return () => controlador.abort();
  }, [limpiarSesion]);

  const iniciarSesion = async (email: string, password: string): Promise<Usuario> => {
    setError(null);
    try {
      const data = await authApi.login(email, password);

      setToken(data.token);
      setUsuario(data.usuario);

      sessionStorage.setItem('token', data.token);
      sessionStorage.setItem('usuario', JSON.stringify(data.usuario));

      return data.usuario;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const cerrarSesion = async () => {
    if (!token || sessionStorage.getItem('token') !== token) return;
    setError(null);

    try {
      await authApi.cerrarSesion();
      if (sessionStorage.getItem('token') === token) limpiarSesion();
    } catch {
      if (sessionStorage.getItem('token') === token) {
        setError('No se pudo cerrar la sesión en el servidor. Intenta nuevamente.');
      }
    }
  };

  let estaAutenticado = false;
  if (token && usuario) {
    estaAutenticado = true;
  }

  let esTutor = false;
  if (usuario && usuario.rol === 'tutor') {
    esTutor = true;
  }

  let esAdmin = false;
  if (usuario && usuario.rol === 'admin') {
    esAdmin = true;
  }

  const fotoPerfil = useFotoPerfil(!cargando && (esTutor || esAdmin) ? token : null);

  const valor: AuthContextType = {
    usuario,
    token,
    cargando,
    error,
    estaAutenticado,
    esTutor,
    esAdmin,
    fotoPerfil,
    iniciarSesion,
    cerrarSesion,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
};

