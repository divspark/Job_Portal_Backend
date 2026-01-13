import express from 'express';
import SkillController from '../../Controller/SuperAdmin/SkillController';

const router = express.Router();

router.post('/create', SkillController.create);
router.get('/list', SkillController.getAll);
router.get('/:id', SkillController.getById);
router.put('/:id', SkillController.update);
router.delete('/:id', SkillController.delete);
router.patch('/:id/toggle-status', SkillController.toggleStatus);

export default router;