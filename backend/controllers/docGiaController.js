import DocGia from '../models/DocGia.js';
import TheoDoiMuonSach from '../models/TheoDoiMuonSach.js';
import bcrypt from 'bcryptjs';

export const getAllDocGia = async (req, res) => {
    try {
        const dsDocGia = await DocGia.find();
        res.status(200).json(dsDocGia);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server: ' + error.message });
    }
};

export const createDocGia = async (req, res) => {
    try {
        const { MaDocGia, HoLot, Ten, NgaySinh, Phai, DiaChi, DienThoai } = req.body;

        // Kiểm tra trùng mã độc giả
        const tonTai = await DocGia.findOne({ MaDocGia });
        if (tonTai) {
            return res.status(400).json({ message: 'Mã độc giả này đã tồn tại!' });
        }

        const docGiaMoi = new DocGia({ MaDocGia, HoLot, Ten, NgaySinh, Phai, DiaChi, DienThoai });
        await docGiaMoi.save();

        res.status(201).json({ message: 'Thêm độc giả thành công!', data: docGiaMoi });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi thêm độc giả: ' + error.message });
    }
};

export const updateDocGia = async (req, res) => {
    try {
        const { maDocGia } = req.params;
        const duLieuCapNhat = { ...req.body };

        // Nếu có nhập mật khẩu mới thì mã hóa bằng bcrypt, ngược lại xóa trường Password để không ghi đè rỗng
        if (duLieuCapNhat.Password && duLieuCapNhat.Password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            duLieuCapNhat.Password = await bcrypt.hash(duLieuCapNhat.Password, salt);
        } else {
            delete duLieuCapNhat.Password;
        }

        const docGiaCapNhat = await DocGia.findOneAndUpdate(
            { MaDocGia: maDocGia },
            duLieuCapNhat,
            { new: true, runValidators: true }
        ).select('-Password');

        if (!docGiaCapNhat) {
            return res.status(404).json({ message: 'Không tìm thấy độc giả!' });
        }

        res.status(200).json({ message: 'Cập nhật thông tin thành công!', data: docGiaCapNhat });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi cập nhật: ' + error.message });
    }
};

export const deleteDocGia = async (req, res) => {
    try {
        const { maDocGia } = req.params;
        const dangMuonSach = await TheoDoiMuonSach.findOne({ MaDocGia: maDocGia, NgayTra: null });
        if (dangMuonSach) {
            return res.status(400).json({
                message: `Không thể xóa! Độc giả này đang giữ sách (${dangMuonSach.MaSach}) chưa trả.`
            });
        }
        const docGiaDaXoa = await DocGia.findOneAndDelete({ MaDocGia: maDocGia });

        if (!docGiaDaXoa) {
            return res.status(404).json({ message: 'Không tìm thấy độc giả để xóa!' });
        }

        res.status(200).json({ message: 'Đã xóa độc giả thành công!' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi xóa độc giả: ' + error.message });
    }
};

// 5. Đăng nhập dành cho Độc giả (POST)
export const loginDocGia = async (req, res) => {
    try {
        const { MaDocGia, Password } = req.body;
        const docGia = await DocGia.findOne({ MaDocGia });
        if (!docGia) {
            return res.status(404).json({ message: 'Mã độc giả không tồn tại!' });
        }

        // Hỗ trợ cả mật khẩu đã mã hóa bcrypt lẫn mật khẩu mặc định '123' của dữ liệu cũ
        const isMatch = docGia.Password.startsWith('$2')
            ? await bcrypt.compare(Password, docGia.Password)
            : docGia.Password === Password;

        if (!isMatch) {
            return res.status(401).json({ message: 'Mật khẩu không chính xác!' });
        }

        res.status(200).json({
            message: 'Đăng nhập thành công!',
            docGia: {
                MaDocGia: docGia.MaDocGia,
                HoLot: docGia.HoLot,
                Ten: docGia.Ten,
                DiaChi: docGia.DiaChi,
                DienThoai: docGia.DienThoai
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi đăng nhập: ' + error.message });
    }
};

