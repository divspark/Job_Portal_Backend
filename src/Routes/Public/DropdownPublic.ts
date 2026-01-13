import { Router } from 'express';
import DropdownPublicController from '../../Controller/Public/DropdownPublic';

const DropdownPublicRouter: Router = Router();

// Public route for getting dropdown values (no authentication required)
DropdownPublicRouter.get('/:dropdownId/values', DropdownPublicController.getDropdownValues);

export default DropdownPublicRouter;
