import { Router } from 'express';
import { tutoresController } from '../controllers/tutores.controller.js';
import { verificarToken, requiereRol } from '../middlewares/auth.middleware.js';
import {
  validarIdEstudiante,
  validarNuevaObservacion,
  validarNuevoEstudiante,
  validarHorarioConsultas,
} from '../validations/tutores.validation.js';

const router = Router();

router.use(verificarToken, requiereRol('tutor', 'admin'));

router.get('/dashboard', tutoresController.dashboard);
router.get('/actividades', tutoresController.listarActividades);

// Estudiantes (Listar con filtros dinamicos y crear)
router.get('/estudiantes', tutoresController.listarEstudiantes);
router.post('/estudiantes', validarNuevoEstudiante, tutoresController.crearEstudiante);
router.delete('/estudiantes/:id', validarIdEstudiante, tutoresController.eliminarEstudiante);
router.get('/estudiantes/:id', validarIdEstudiante, tutoresController.detalleEstudiante);

// Observaciones de tutoria
router.get('/estudiantes/:id/observaciones', validarIdEstudiante, tutoresController.obtenerObservaciones);
router.post(
  '/estudiantes/:id/observaciones',
  validarIdEstudiante,
  validarNuevaObservacion,
  tutoresController.crearObservacion
);

// Horario de atencion para consultas del tutor
router.get('/centros-atencion', tutoresController.obtenerHorarioConsultas);
router.put('/centros-atencion', validarHorarioConsultas, tutoresController.actualizarHorarioConsultas);

export default router;
