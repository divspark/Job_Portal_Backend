import { Router } from 'express';
import { debugToken } from '../Controller/Debug/AuthDebug';

const DebugRouter: Router = Router();

// Debug endpoint to test token parsing
DebugRouter.get('/debug/token', debugToken);

export default DebugRouter;
