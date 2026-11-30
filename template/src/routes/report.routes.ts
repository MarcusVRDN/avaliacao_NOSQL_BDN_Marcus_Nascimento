import { Router } from 'express';
import { asyncHandler } from '../utils/async-handler';
import { report } from '../controllers/product.controller';

const router = Router();
router.get('/stock-by-category', asyncHandler(report));
export default router;
