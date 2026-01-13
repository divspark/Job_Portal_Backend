import { Router } from 'express';
import SectorSpecializationRouter from './SectorSpecialization';
import SkillRouter from './Skill';

const SuperAdminRouter: Router = Router();

// Add all super admin routes here
SuperAdminRouter.use('/sector-specialization', SectorSpecializationRouter);
SuperAdminRouter.use('/skill', SkillRouter);

export default SuperAdminRouter;
