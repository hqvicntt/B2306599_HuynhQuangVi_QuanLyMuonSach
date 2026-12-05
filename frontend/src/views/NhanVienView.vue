<template>
  <div>
    <h3 class="text-primary mb-3">QUẢN LÝ NHÂN VIÊN</h3>

    <!-- Form Thêm / Sửa Nhân Viên -->
    <div class="card mb-4 shadow-sm">
      <div class="card-header bg-light fw-bold">
        {{ isEditing ? 'Cập nhật Thông Tin Nhân Viên' : 'Thêm Nhân Viên Mới' }}
      </div>
      <div class="card-body">
        <form @submit.prevent="saveNhanVien" class="row g-3">
          <div class="col-md-2">
            <label class="form-label">Mã Số NV</label>
            <input v-model="form.MSNV" :disabled="isEditing" type="text" class="form-control" placeholder="VD: NV02" required />
          </div>
          <div class="col-md-4">
            <label class="form-label">Họ Tên Nhân Viên</label>
            <input v-model="form.HoTenNV" type="text" class="form-control" placeholder="VD: Lê Hoàng Nam" required />
          </div>
          <div class="col-md-3">
            <label class="form-label">Mật Khẩu</label>
            <!-- Khi thêm mới thì bắt buộc nhập, khi sửa thì có thể bỏ trống để giữ mật khẩu cũ -->
            <input 
              v-model="form.Password" 
              :required="!isEditing" 
              type="password" 
              class="form-control" 
              :placeholder="isEditing ? 'Để trống nếu không đổi' : 'Nhập mật khẩu'" 
            />
          </div>
          <div class="col-md-3">
            <label class="form-label">Chức Vụ</label>
            <select v-model="form.ChucVu" class="form-select" required>
              <option value="Thủ thư">Thủ thư</option>
              <option value="Quản lý">Quản lý</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label">Số Điện Thoại</label>
            <input v-model="form.SoDienThoai" type="text" class="form-control" required />
          </div>
          <div class="col-md-8">
            <label class="form-label">Địa Chỉ</label>
            <input v-model="form.DiaChi" type="text" class="form-control" required />
          </div>
          <div class="col-12">
            <button type="submit" class="btn btn-success me-2">
              {{ isEditing ? 'Lưu Thay Đổi' : 'Thêm Nhân Viên' }}
            </button>
            <button v-if="isEditing" @click="resetForm" type="button" class="btn btn-secondary">Hủy</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Bảng Danh Sách Nhân Viên -->
    <div class="table-responsive shadow-sm">
      <table class="table table-bordered table-hover align-middle bg-white">
        <thead class="table-primary">
          <tr>
            <th>MSNV</th>
            <th>Họ Tên Nhân Viên</th>
            <th>Chức Vụ</th>
            <th>Số Điện Thoại</th>
            <th>Địa Chỉ</th>
            <th class="text-center" style="width: 160px;">Thao Tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="nv in dsNhanVien" :key="nv.MSNV">
            <td class="fw-bold">{{ nv.MSNV }}</td>
            <td>{{ nv.HoTenNV }}</td>
            <td>
              <span :class="nv.ChucVu === 'Quản lý' ? 'badge bg-danger' : 'badge bg-info text-dark'">
                {{ nv.ChucVu }}
              </span>
            </td>
            <td>{{ nv.SoDienThoai }}</td>
            <td>{{ nv.DiaChi }}</td>
            <td class="text-center">
              <button @click="editNhanVien(nv)" class="btn btn-sm btn-warning me-2">Sửa</button>
              <button @click="deleteNhanVien(nv.MSNV)" class="btn btn-sm btn-danger">Xóa</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../services/api';

const dsNhanVien = ref([]);
const isEditing = ref(false);
const form = ref({
  MSNV: '', HoTenNV: '', Password: '', ChucVu: 'Thủ thư', DiaChi: '', SoDienThoai: ''
});

const fetchNhanVien = async () => {
  try {
    const res = await api.get('/nhanvien');
    dsNhanVien.value = res.data;
  } catch (error) {
    alert('Lỗi tải danh sách nhân viên!');
  }
};

const saveNhanVien = async () => {
  try {
    if (isEditing.value) {
      await api.put(`/nhanvien/${form.value.MSNV}`, form.value);
      alert('Cập nhật nhân viên thành công!');
    } else {
      await api.post('/nhanvien', form.value);
      alert('Thêm nhân viên mới thành công!');
    }
    resetForm();
    fetchNhanVien();
  } catch (error) {
    alert(error.response?.data?.message || 'Có lỗi xảy ra!');
  }
};

const editNhanVien = (nv) => {
  form.value = { ...nv, Password: '' }; // Luôn để trống ô mật khẩu khi mở form sửa
  isEditing.value = true;
};

const deleteNhanVien = async (msnv) => {
  // Không cho phép tự xóa chính tài khoản đang đăng nhập
  const currentUser = JSON.parse(localStorage.getItem('nhanVien'));
  if (currentUser && currentUser.MSNV === msnv) {
    return alert('Không thể tự xóa tài khoản đang đăng nhập!');
  }

  if (!confirm(`Bạn có chắc muốn xóa nhân viên ${msnv}?`)) return;
  try {
    await api.delete(`/nhanvien/${msnv}`);
    fetchNhanVien();
  } catch (error) {
    alert(error.response?.data?.message || 'Lỗi khi xóa nhân viên!');
  }
};

const resetForm = () => {
  form.value = { MSNV: '', HoTenNV: '', Password: '', ChucVu: 'Thủ thư', DiaChi: '', SoDienThoai: '' };
  isEditing.value = false;
};

onMounted(fetchNhanVien);
</script>
