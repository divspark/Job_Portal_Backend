import { Router } from 'express';
import CorporateProfileController from '../../Controller/Corporate/CorporateProfileController';

const CorporateProfileRouter: Router = Router();

// Note: Middleware is applied at the main routes level

// Get corporate profile
CorporateProfileRouter.get('/profile', CorporateProfileController.getProfile);

// Update corporate profile (comprehensive - includes password update if provided)
CorporateProfileRouter.put('/profile', CorporateProfileController.updateProfile);

export default CorporateProfileRouter;
