import { Router } from 'express';
import RecruiterProfileController from '../../Controller/Recruiter/Profile';

const RecruiterProfileRouter: Router = Router();

RecruiterProfileRouter.get('/', RecruiterProfileController.getOwnProfile);

RecruiterProfileRouter.post(
    '/add-professional-info',
    RecruiterProfileController.addProfessionalInfo
);
RecruiterProfileRouter.post('/add-kyc-info', RecruiterProfileController.addKycInfo);



export default RecruiterProfileRouter;
