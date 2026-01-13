import { Router } from 'express';
import CorporateMultiStageAuthController from '../../Controller/Auth/CorporateMultiStage';
import { middleware } from '../../Lib/Utils/Middleware';

const CorporateMultiStageAuthRouter: Router = Router();

// Public routes (no authentication required)
CorporateMultiStageAuthRouter.post('/signup/stage1', CorporateMultiStageAuthController.signupStage1);
CorporateMultiStageAuthRouter.post('/login', CorporateMultiStageAuthController.login);

// Protected routes (require authentication)
CorporateMultiStageAuthRouter.use(middleware);
CorporateMultiStageAuthRouter.post('/signup/stage2', CorporateMultiStageAuthController.signupStage2);

export default CorporateMultiStageAuthRouter;
