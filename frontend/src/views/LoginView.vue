<template>
  <div class="row justify-content-center mt-5">
    <div class="col-md-5">
      <div class="card shadow">
        <div class="card-header bg-primary text-white text-center">
          <h4 class="mb-0">ĐĂNG NHẬP THỦ THƯ</h4>
        </div>
        <div class="card-body p-4">
          <div v-if="errorMessage" class="alert alert-danger">{{ errorMessage }}</div>

          <!-- Chọn vai trò đăng nhập -->
          <div class="btn-group w-100 mb-3">
            <button type="button" @click="role = 'nhanvien'" :class="role === 'nhanvien' ? 'btn btn-primary' : 'btn btn-outline-primary'">
              Nhân Viên (Thủ Thư)
            </button>
            <button type="button" @click="role = 'docgia'" :class="role === 'docgia' ? 'btn btn-primary' : 'btn btn-outline-primary'">
              Độc Giả (Người Mượn)
            </button>
          </div>

          <form @submit.prevent="handleLogin">
            <div class="mb-3">
              <label class="form-label fw-bold">
                {{ role === 'nhanvien' ? 'Mã số nhân viên' : 'Mã độc giả' }}
              </label>
              <input v-model="form.ma" type="text" class="form-control" :placeholder="role === 'nhanvien' ? 'VD: NV01' : 'VD: DG01'" required />
            </div>

            <div class="mb-3">
              <label class="form-label fw-bold">Mật khẩu</label>
              <input v-model="form.Password" type="password" class="form-control" placeholder="Nhập mật khẩu" required />
            </div>

            <button type="submit" class="btn btn-primary w-100">Đăng nhập</button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';

const router = useRouter();
const role = ref('nhanvien');
const form = ref({ ma: '', Password: '' });
const errorMessage = ref('');

const handleLogin = async () => {
  try {
    errorMessage.value = '';
    localStorage.removeItem('nhanVien');
    localStorage.removeItem('docGia');

    if (role.value === 'nhanvien') {
      const res = await api.post('/nhanvien/login', { MSNV: form.value.ma, Password: form.value.Password });
      localStorage.setItem('nhanVien', JSON.stringify(res.data.nhanVien));
      window.dispatchEvent(new Event('auth-change'));
      router.push('/dashboard');
    } else {
      const res = await api.post('/docgia/login', { MaDocGia: form.value.ma, Password: form.value.Password });
      localStorage.setItem('docGia', JSON.stringify(res.data.docGia));
      window.dispatchEvent(new Event('auth-change'));
      router.push('/user');
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Đăng nhập thất bại!';
  }
};
</script>
