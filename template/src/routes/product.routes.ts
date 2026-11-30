import { Router } from 'express';
import * as controller from '../controllers/product.controller';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

// Rotas REST para o recurso Product.
router.post('/', asyncHandler(controller.create));
router.get('/', asyncHandler(controller.list));
router.get('/:id', asyncHandler(controller.getById));
router.patch('/:id', asyncHandler(controller.update));
router.delete('/:id', asyncHandler(controller.remove));

export default router;
