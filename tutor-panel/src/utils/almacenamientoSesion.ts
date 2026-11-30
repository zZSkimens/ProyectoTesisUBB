function quitarCredenciales(almacenamiento: Storage) {
  almacenamiento.removeItem('token');
  almacenamiento.removeItem('usuario');
}

export function limpiarSesionLocal() {
  quitarCredenciales(localStorage);
}

export function limpiarSesionGuardada() {
  quitarCredenciales(sessionStorage);
  limpiarSesionLocal();
}
