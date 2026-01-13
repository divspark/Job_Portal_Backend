"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Middleware_1 = require("../../Lib/Utils/Middleware");
const ProfileSectionsRouter = (0, express_1.Router)();
// All routes require authentication
ProfileSectionsRouter.use(Middleware_1.middleware);
// TODO: Add Profile Section Routes when controller is fixed
// ProfileSectionsRouter.put('/education-details', ProfileSectionsController.updateEducationDetails);
// ProfileSectionsRouter.put('/working-details', ProfileSectionsController.updateWorkingDetails);
// ProfileSectionsRouter.put('/certificate-details', ProfileSectionsController.updateCertificateDetails);
// ProfileSectionsRouter.put('/additional-details', ProfileSectionsController.updateAdditionalDetails);
// ProfileSectionsRouter.get('/complete-profile', ProfileSectionsController.getCompleteProfile);
// ProfileSectionsRouter.put('/section-status', ProfileSectionsController.updateProfileSectionStatus);
exports.default = ProfileSectionsRouter;
