<script setup>
import { ref, onMounted } from 'vue';
import { useAuthStore } from '../stores/authStore';
import apiClient from '../utils/axios';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();
const loading = ref(true);
const submitting = ref(false);

const profile = ref({
  name: '',
  email: '',
  phone: '',
  address: '',
  password: '',
  avatar_url: '',
  qris_url: ''
});

const avatarFile = ref(null);
const qrisFile = ref(null);
const avatarPreview = ref('');
const qrisPreview = ref('');

const fetchProfile = async () => {
  try {
    const res = await apiClient.get('/profile');
    const data = res.data.data;
    profile.value.name = data.name;
    profile.value.email = data.email;
    profile.value.phone = data.phone || '';
    profile.value.address = data.address || '';
    profile.value.avatar_url = data.avatar_url || '';
    profile.value.qris_url = data.qris_url || '';
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const handleAvatarChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    avatarFile.value = file;
    avatarPreview.value = URL.createObjectURL(file);
  }
};

const handleQrisChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    qrisFile.value = file;
    qrisPreview.value = URL.createObjectURL(file);
  }
};

const handleSubmit = async () => {
  submitting.value = true;
  try {
    const formData = new FormData();
    formData.append('name', profile.value.name);
    // Email sengaja tidak dikirim karena tidak boleh diubah
    formData.append('phone', profile.value.phone);
    formData.append('address', profile.value.address);
    if (profile.value.password) {
      formData.append('password', profile.value.password);
    }
    if (avatarFile.value) {
      formData.append('avatar', avatarFile.value);
    }
    if (qrisFile.value) {
      formData.append('qris', qrisFile.value);
    }

    const res = await apiClient.put('/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    
    // Update store data if needed
    if(authStore.user) {
        authStore.user.name = res.data.data.name;
    }
    
    window.dispatchEvent(new CustomEvent('show-toast', { 
      detail: { message: 'Profil berhasil diperbarui', type: 'success' }
    }));
    
    profile.value.password = '';
    await fetchProfile();
  } catch (err) {
    console.error(err);
  } finally {
    submitting.value = false;
  }
};

const goBack = () => {
  if (authStore.user.role === 'owner') router.push('/owner/dashboard');
  else router.push('/renter/dashboard');
};

onMounted(() => {
  fetchProfile();
});
</script>

<template>
  <div class="profile-layout">
    <main class="main-container">
      <div v-if="loading" class="text-center p-4">Memuat profil...</div>
      
      <div v-else class="glass-card form-container profile-card">
        <div class="avatar-section">
          <div class="avatar-preview">
            <img v-if="profile.avatar_url" :src="`http://localhost:3000${profile.avatar_url}`" alt="Avatar" />
            <div v-else class="avatar-placeholder">{{ profile.name.charAt(0).toUpperCase() }}</div>
          </div>
          <p class="role-badge">{{ authStore.user?.role?.toUpperCase() }}</p>
        </div>

        <form @submit.prevent="handleSubmit" class="mt-4" autocomplete="off">
          <div class="form-group">
            <label>Foto Profil Baru (Opsional)</label>
            <input type="file" @change="handleAvatarChange" accept="image/*" class="form-control" />
          </div>

          <div class="form-group">
            <label>Nama Lengkap</label>
            <input type="text" v-model="profile.name" class="form-control" required />
          </div>

          <div class="form-group">
            <label>Email (Permanen)</label>
            <input type="email" v-model="profile.email" class="form-control text-muted" disabled style="background-color: #f3f4f6; cursor: not-allowed;" />
            <small class="form-text text-muted" style="font-size: 0.75rem; color: #6b7280; display: block; margin-top: 4px;">*Email digunakan sebagai identitas utama login dan tidak dapat diubah secara manual.</small>
          </div>
          
          <div class="form-group">
            <label>Nomor HP</label>
            <input type="text" v-model="profile.phone" class="form-control" placeholder="Contoh: 08123456789" />
          </div>

          <div class="form-group">
            <label>Alamat Lengkap</label>
            <textarea v-model="profile.address" class="form-control" rows="3" placeholder="Masukkan alamat lengkap pengiriman/toko..."></textarea>
          </div>

          <div class="form-group">
            <label>Password Baru (Kosongkan jika tidak ingin mengubah)</label>
            <input type="password" v-model="profile.password" class="form-control" placeholder="••••••••" autocomplete="new-password" />
          </div>

          <div class="form-group" v-if="authStore.user?.role === 'owner'">
            <label>Kode QRIS Pembayaran (Untuk Owner)</label>
            <div class="qris-preview glass-card mb-2" v-if="qrisPreview || profile.qris_url">
              <img :src="qrisPreview || `http://localhost:3000${profile.qris_url}`" alt="QRIS" class="qris-img" />
            </div>
            <input type="file" @change="handleQrisChange" class="form-control" accept="image/*" />
            <small class="form-text text-muted">Upload gambar kode QRIS untuk mempermudah pembayaran penyewa.</small>
          </div>

          <button type="submit" class="btn btn-primary btn-block mt-4" :disabled="submitting">
            {{ submitting ? 'Menyimpan...' : 'Simpan Profil' }}
          </button>
        </form>
      </div>
    </main>
  </div>
</template>

<style scoped>
.profile-layout {
  min-height: calc(100vh - 100px);
  font-family: 'Inter', sans-serif;
}

.main-container {
  max-width: 600px;
  margin: 0 auto;
  padding: 0 1rem 2rem;
}

.profile-card {
  padding: 2rem;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 2rem;
}

.avatar-preview {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #10b981, #059669);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
  margin-bottom: 1rem;
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  color: white;
  font-size: 2.5rem;
  font-weight: 700;
}

.role-badge {
  background: rgba(16, 185, 129, 0.1);
  color: #059669;
  padding: 0.25rem 1rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
}

.mt-4 {
  margin-top: 1.5rem;
}

.qris-preview {
  max-width: 250px;
  height: 250px;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  margin-bottom: 1rem;
}

.qris-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
