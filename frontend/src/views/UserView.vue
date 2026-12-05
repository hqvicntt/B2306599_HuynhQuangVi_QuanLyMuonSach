<template>
  <div>
    <!-- Thanh tiêu đề + Nút mở form cập nhật thông tin -->
    <div class="d-flex justify-content-between align-items-center mb-3 gap-2">
      <h3 class="text-primary mb-0">THƯ VIỆN SÁCH TRỰC TUYẾN</h3>
      <div class="d-flex gap-2 w-50">
        <input v-model="searchQuery" @input="loadData" type="text" class="form-control" placeholder="Tìm tên sách muốn mượn..." />
        <button @click="showProfile = !showProfile" class="btn btn-outline-primary text-nowrap">
          {{ showProfile ? 'Đóng Hồ Sơ' : 'Hồ Sơ Cá Nhân' }}
        </button>
      </div>
    </div>

    <!-- Form tự cập nhật thông tin cá nhân & đổi mật khẩu (Tình huống 3) -->
    <div v-if="showProfile" class="card mb-4 border-primary shadow-sm">
      <div class="card-header bg-primary text-white fw-bold">CẬP NHẬT THÔNG TIN CÁ NHÂN & ĐỔI MẬT KHẨU</div>
      <div class="card-body">
        <form @submit.prevent="capNhatHoSo" class="row g-3">
          <div class="col-md-4">
            <label class="form-label">Số Điện Thoại</label>
            <input v-model="profileForm.DienThoai" type="text" class="form-control" required />
          </div>
          <div class="col-md-5">
            <label class="form-label">Địa Chỉ</label>
            <input v-model="profileForm.DiaChi" type="text" class="form-control" required />
          </div>
          <div class="col-md-3">
            <label class="form-label">Mật Khẩu Mới</label>
            <input v-model="profileForm.Password" type="password" class="form-control" placeholder="Để trống nếu không đổi" />
          </div>
          <div class="col-12">
            <button type="submit" class="btn btn-success">Lưu Thay Đổi</button>
          </div>
        </form>
      </div>
    </div>

    <div class="row g-3 mb-5">
      <div v-for="sach in dsSach" :key="sach.MaSach" class="col-md-4">
        <div class="card h-100 shadow-sm">
          <div class="card-body d-flex flex-column">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <span class="badge bg-secondary">{{ sach.MaSach }}</span>
              <span :class="sach.SoQuyen > 0 ? 'badge bg-success' : 'badge bg-danger'">
                {{ sach.SoQuyen > 0 ? `Còn ${sach.SoQuyen} quyển` : 'Hết sách' }}
              </span>
            </div>
            <h5 class="card-title text-primary">{{ sach.TenSach }}</h5>
            <p class="card-text text-muted small mb-1"><strong>Tác giả:</strong> {{ sach.NguonGocTacGia }}</p>
            <p class="card-text text-muted small mb-3"><strong>Năm XB:</strong> {{ sach.NamXuatBan }}</p>
            
            <button 
              @click="datMuonSach(sach)" 
              :disabled="sach.SoQuyen <= 0" 
              class="btn btn-primary mt-auto w-100"
            >
              {{ sach.SoQuyen > 0 ? 'Đặt Mượn Sách Này' : 'Tạm Hết Hàng' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Phần 2: Lịch sử mượn sách cá nhân của Độc giả đang đăng nhập -->
    <h4 class="text-primary mb-3">LỊCH SỬ MƯỢN SÁCH CỦA TÔI</h4>
    <div class="table-responsive shadow-sm">
            <table class="table table-bordered align-middle bg-white">
        <thead class="table-primary">
          <tr>
            <th>Mã Sách</th>
            <th>Tên Sách</th>
            <th>Ngày Mượn</th>
            <th>Hạn Trả (14 ngày)</th>
            <th>Ngày Trả</th>
            <th>Trạng Thái</th>
            <th class="text-center">Thao Tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="phieu in lichSuCuaToi" :key="phieu._id">
            <td class="fw-bold">{{ phieu.MaSach }}</td>
            <td>{{ getTenSach(phieu.MaSach) }}</td>
            <td>{{ new Date(phieu.NgayMuon).toLocaleDateString('vi-VN') }}</td>
            <td class="fw-bold text-primary">{{ tinhHanTra(phieu.NgayMuon) }}</td>
            <td>{{ phieu.NgayTra ? new Date(phieu.NgayTra).toLocaleDateString('vi-VN') : '---' }}</td>
            <td>
              <span v-if="phieu.NgayTra" class="badge bg-success">Đã trả</span>
              <span v-else-if="isQuaHan(phieu.NgayMuon)" class="badge bg-danger">Quá hạn trả!</span>
              <span v-else class="badge bg-warning text-dark">Đang mượn</span>
            </td>
            <td class="text-center">
              <!-- Tình huống 1: Chỉ cho phép tự hủy nếu chưa trả VÀ là phiếu đặt online (!phieu.MSNV) -->
              <button 
                v-if="!phieu.NgayTra && !phieu.MSNV" 
                @click="huyDatMuon(phieu._id)" 
                class="btn btn-sm btn-outline-danger"
              >
                Hủy đặt
              </button>
              <span v-else class="text-muted small">---</span>
            </td>
          </tr>
          <tr v-if="lichSuCuaToi.length === 0">
            <td colspan="7" class="text-center text-muted py-3">Bạn chưa có giao dịch mượn sách nào</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import api from '../services/api';

const dsSach = ref([]);
const dsMuon = ref([]);
const searchQuery = ref('');
const docGia = JSON.parse(localStorage.getItem('docGia'));

const loadData = async () => {
  try {
    const [resSach, resMuon] = await Promise.all([
      api.get('/sach', { params: { search: searchQuery.value } }),
      api.get('/muonsach')
    ]);
    dsSach.value = resSach.data;
    dsMuon.value = resMuon.data;
  } catch (error) {
    alert('Lỗi tải dữ liệu thư viện!');
  }
};

// Chỉ lọc ra các phiếu mượn của chính độc giả đang đăng nhập
const lichSuCuaToi = computed(() => {
  if (!docGia) return [];
  return dsMuon.value.filter(p => p.MaDocGia === docGia.MaDocGia);
});

const getTenSach = (maSach) => {
  const s = dsSach.value.find(item => item.MaSach === maSach);
  return s ? s.TenSach : maSach;
};

// Gửi yêu cầu đặt mượn sách (không truyền MSNV -> Backend hiểu là độc giả tự đặt online)
const datMuonSach = async (sach) => {
  if (!confirm(`Xác nhận đặt mượn cuốn "${sach.TenSach}"?`)) return;
  try {
    await api.post('/muonsach', {
      MaDocGia: docGia.MaDocGia,
      MaSach: sach.MaSach
    });
    alert('Đặt mượn sách thành công! Vui lòng đến thư viện nhận sách.');
    loadData();
  } catch (error) {
    alert(error.response?.data?.message || 'Không thể đặt mượn sách!');
  }
};

const showProfile = ref(false);
const profileForm = ref({
  DienThoai: docGia?.DienThoai || '',
  DiaChi: docGia?.DiaChi || '',
  Password: ''
});

// Tính hạn trả = Ngày mượn + 14 ngày (Tình huống 2)
const tinhHanTra = (ngayMuon) => {
  const hanTra = new Date(new Date(ngayMuon).getTime() + 14 * 24 * 60 * 60 * 1000);
  return hanTra.toLocaleDateString('vi-VN');
};

const isQuaHan = (ngayMuon) => {
  const soNgay = Math.floor((new Date() - new Date(ngayMuon)) / (1000 * 60 * 60 * 24));
  return soNgay > 14;
};

// Hủy phiếu đặt mượn online (Tình huống 1 - tận dụng API DELETE đã tự hoàn kho)
const huyDatMuon = async (id) => {
  if (!confirm('Bạn muốn hủy yêu cầu đặt mượn sách này?')) return;
  try {
    await api.delete(`/muonsach/${id}`);
    alert('Đã hủy đặt mượn thành công!');
    loadData();
  } catch (error) {
    alert('Lỗi khi hủy đặt mượn!');
  }
};

// Lưu cập nhật thông tin cá nhân & mật khẩu (Tình huống 3)
const capNhatHoSo = async () => {
  try {
    const res = await api.put(`/docgia/${docGia.MaDocGia}`, profileForm.value);
    localStorage.setItem('docGia', JSON.stringify(res.data.data));
    profileForm.value.Password = '';
    showProfile.value = false;
    alert('Cập nhật thông tin cá nhân thành công!');
  } catch (error) {
    alert(error.response?.data?.message || 'Lỗi cập nhật thông tin!');
  }
};

onMounted(loadData);
</script>
