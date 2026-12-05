import NhanVien from '../models/NhanVien.js';
import bcrypt from 'bcryptjs';
import TheoDoiMuonSach from '../models/TheoDoiMuonSach.js';

export const getAllNhanVien = async (req, res) => {
    try {
        const dsNhanVien = await NhanVien.find().select('-Password');
        res.status(200).json(dsNhanVien);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server: ' + error.message });
    }
};

export const createNhanVien = async (req, res) => {
    try {
        const { MSNV, HoTenNV, Password, ChucVu, DiaChi, SoDienThoai } = req.body;

        const tonTai = await NhanVien.findOne({ MSNV });
        if (tonTai) {
            return res.status(400).json({ message: 'Mã số nhân viên này đã tồn tại!' });
        }

        // Tạo chuỗi muối (salt) ngẫu nhiên gồm 10 vòng lặp để tăng độ bảo mật
        const salt = await bcrypt.genSalt(10);
        // Băm (hash) mật khẩu gốc kết hợp với salt thành chuỗi ký tự mã hóa
        const hashedPassword = await bcrypt.hash(Password, salt);

        // Lưu chuỗi đã mã hóa (hashedPassword) vào database thay vì Password gốc
        const nvMoi = new NhanVien({
            MSNV,
            HoTenNV,
            Password: hashedPassword,
            ChucVu,
            DiaChi,
            SoDienThoai
        });
        await nvMoi.save();

        res.status(201).json({ message: 'Tạo nhân viên thành công!', data: nvMoi });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi tạo nhân viên: ' + error.message });
    }
};

export const loginNhanVien = async (req, res) => {
    try {
        const { MSNV, Password } = req.body;

        const nhanVien = await NhanVien.findOne({ MSNV });
        if (!nhanVien) {
            return res.status(404).json({ message: 'Mã số nhân viên không tồn tại!' });
        }

        // Dùng bcrypt.compare để đối chiếu mật khẩu thô người dùng nhập với chuỗi hash trong DB
        const isMatch = await bcrypt.compare(Password, nhanVien.Password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Mật khẩu không chính xác!' });
        }

        res.status(200).json({
            message: 'Đăng nhập thành công!',
            nhanVien: {
                MSNV: nhanVien.MSNV,
                HoTenNV: nhanVien.HoTenNV,
                ChucVu: nhanVien.ChucVu,
                DiaChi: nhanVien.DiaChi,
                SoDienThoai: nhanVien.SoDienThoai
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi đăng nhập: ' + error.message });
    }
};

// 4. Cập nhật thông tin Nhân viên (PUT)
export const updateNhanVien = async (req, res) => {
    try {
        const { msnv } = req.params;
        const { HoTenNV, Password, ChucVu, DiaChi, SoDienThoai } = req.body;

        const duLieuCapNhat = { HoTenNV, ChucVu, DiaChi, SoDienThoai };

        // Nếu người dùng có nhập mật khẩu mới thì mới mã hóa và cập nhật, bỏ trống thì giữ nguyên mật khẩu cũ
        if (Password && Password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            duLieuCapNhat.Password = await bcrypt.hash(Password, salt);
        }

        const nvCapNhat = await NhanVien.findOneAndUpdate(
            { MSNV: msnv },
            duLieuCapNhat,
            { new: true, runValidators: true }
        ).select('-Password');

        if (!nvCapNhat) {
            return res.status(404).json({ message: 'Không tìm thấy nhân viên!' });
        }

        res.status(200).json({ message: 'Cập nhật nhân viên thành công!', data: nvCapNhat });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi cập nhật nhân viên: ' + error.message });
    }
};

// 5. Xóa Nhân viên (DELETE)
export const deleteNhanVien = async (req, res) => {
    try {
        const { msnv } = req.params;

        // Chặn xóa nhân viên đã từng lập phiếu mượn để bảo toàn lịch sử dữ liệu
        const coPhieuMuon = await TheoDoiMuonSach.findOne({ MSNV: msnv });
        if (coPhieuMuon) {
            return res.status(400).json({
                message: 'Không thể xóa! Nhân viên này đã từng lập phiếu mượn sách trong hệ thống.'
            });
        }

        const nvDaXoa = await NhanVien.findOneAndDelete({ MSNV: msnv });
        if (!nvDaXoa) {
            return res.status(404).json({ message: 'Không tìm thấy nhân viên để xóa!' });
        }

        res.status(200).json({ message: 'Đã xóa nhân viên thành công!' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi xóa nhân viên: ' + error.message });
    }
};

