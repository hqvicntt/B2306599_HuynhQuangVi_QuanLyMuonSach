import express from 'express';
import { getAllNhanVien, createNhanVien, loginNhanVien, updateNhanVien, deleteNhanVien } from '../controllers/nhanVienController.js';

const router = express.Router();

router.get('/', getAllNhanVien);
router.post('/', createNhanVien);
router.post('/login', loginNhanVien); // POST /api/nhanvien/login
router.put('/:msnv', updateNhanVien);
router.delete('/:msnv', deleteNhanVien);

export default router;
