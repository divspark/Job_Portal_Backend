import { Router } from 'express';
import ProfileSectionsController from '../../Controller/Trainer/ProfileSectionsController';
import { middleware } from '../../Lib/Utils/Middleware';

const ProfileSectionsRouter: Router = Router();

// All routes require authentication
ProfileSectionsRouter.use(middleware);

// TODO: Add Profile Section Routes when controller is fixed
// ProfileSectionsRouter.put('/education-details', ProfileSectionsController.updateEducationDetails);
// ProfileSectionsRouter.put('/working-details', ProfileSectionsController.updateWorkingDetails);
// ProfileSectionsRouter.put('/certificate-details', ProfileSectionsController.updateCertificateDetails);
// ProfileSectionsRouter.put('/additional-details', ProfileSectionsController.updateAdditionalDetails);
// ProfileSectionsRouter.get('/complete-profile', ProfileSectionsController.getCompleteProfile);
// ProfileSectionsRouter.put('/section-status', ProfileSectionsController.updateProfileSectionStatus);

export default ProfileSectionsRouter;


