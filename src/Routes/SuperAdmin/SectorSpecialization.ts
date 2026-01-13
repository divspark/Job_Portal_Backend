import { Router, type RequestHandler } from 'express';
import SectorSpecializationController from '../../Controller/SuperAdmin/SectorSpecialization';

const SectorSpecializationRouter: Router = Router();

// CRUD routes for sector specialization
SectorSpecializationRouter.post('/', SectorSpecializationController.create);
SectorSpecializationRouter.get('/', SectorSpecializationController.getAll);
SectorSpecializationRouter.put('/:id', SectorSpecializationController.update);
SectorSpecializationRouter.put('/status/:id', SectorSpecializationController.toggleStatus);
SectorSpecializationRouter.delete('/:id', SectorSpecializationController.delete);

export default SectorSpecializationRouter;
