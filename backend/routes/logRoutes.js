import express from 'express';
import { createLog, deleteLog, getLogByDate, getLogs, updateLog } from '../controllers/logController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.post('/', createLog);
router.get('/', getLogs);
router.get('/:date', getLogByDate);
router.put('/:id', updateLog);
router.delete('/:id', deleteLog);

export default router;
