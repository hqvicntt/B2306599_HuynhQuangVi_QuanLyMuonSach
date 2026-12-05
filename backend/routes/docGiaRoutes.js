import express from 'express';
import { getAllDocGia, createDocGia, updateDocGia, deleteDocGia, loginDocGia } from '../controllers/docGiaController.js';

const router = express.Router();

router.get('/', getAllDocGia);
router.post('/', createDocGia);
router.put('/:maDocGia', updateDocGia);
router.delete('/:maDocGia', deleteDocGia);
router.post('/login', loginDocGia);

export default router;
