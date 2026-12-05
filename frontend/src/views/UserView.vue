<template>
  <div>
    <!-- Phần 1: Tìm kiếm và Danh mục Sách -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="text-primary mb-0">THƯ VIỆN SÁCH TRỰC TUYẾN</h3>
      <div class="w-50">
        <input v-model="searchQuery" @input="loadData" type="text" class="form-control" placeholder="Tìm tên sách muốn mượn..." />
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
            <th>Ngày Trả</th>
            <th>Hình Thức</th>
            <th>Trạng Thái</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="phieu in lichSuCuaToi" :key="phieu._id">
            <td class="fw-bold">{{ phieu.MaSach }}</td>
            <td>{{ getTenSach(phieu.MaSach) }}</td>
            <td>{{ new Date(phieu.NgayMuon).toLocaleString('vi-VN') }}</td>
            <td>{{ phieu.NgayTra ? new Date(phieu.NgayTra).toLocaleString('vi-VN') : '---' }}</td>
            <td>{{ phieu.MSNV ? `Tại quầy (${phieu.MSNV})` : 'Đặt online' }}</td>
            <td>
              <span v-if="phieu.NgayTra" class="badge bg-success">Đã trả</span>
              <span v-else class="badge bg-warning text-dark">Đang mượn</span>
            </td>
          </tr>
          <tr v-if="lichSuCuaToi.length === 0">
            <td colspan="6" class="text-center text-muted py-3">Bạn chưa có giao dịch mượn sách nào</td>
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

onMounted(loadData);
</script>
