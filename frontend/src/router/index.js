import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import SachView from '../views/SachView.vue';
import NhaXuatBanView from '../views/NhaXuatBanView.vue';
import DocGiaView from '../views/DocGiaView.vue';
import MuonSachView from '../views/MuonSachView.vue';
import DashboardView from '../views/DashboardView.vue';
import NhanVienView from '../views/NhanVienView.vue';
import UserView from '../views/UserView.vue';

const routes = [
    { path: '/', redirect: '/dashboard' },
    { path: '/dashboard', component: DashboardView, meta: { requiresAuth: true } },
    { path: '/login', component: LoginView },
    { path: '/sach', component: SachView, meta: { requiresAuth: true } },
    { path: '/nxb', component: NhaXuatBanView, meta: { requiresAuth: true } },
    { path: '/docgia', component: DocGiaView, meta: { requiresAuth: true } },
    { path: '/muonsach', component: MuonSachView, meta: { requiresAuth: true } },
    { path: '/nhanvien', component: NhanVienView, meta: { requiresAuth: true } },
    { path: '/user', component: UserView, meta: { role: 'docgia' } }
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

router.beforeEach((to, from, next) => {
    const nhanVien = localStorage.getItem('nhanVien');
    const docGia = localStorage.getItem('docGia');

    if (to.meta.role === 'nhanvien' && !nhanVien) {
        next('/login');
    } else if (to.meta.role === 'docgia' && !docGia) {
        next('/login');
    } else {
        next();
    }
});

export default router;
