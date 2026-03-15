import express from 'express';
import { getBalance, getStatement, transfer, getUsers } from '../controllers/accountController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);
router.get('/balance', getBalance);
router.get('/statement', getStatement);
router.post('/transfer', transfer);
router.get('/users', getUsers);

export default router;
