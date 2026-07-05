<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import apiClient from '../utils/axios';

const authStore = useAuthStore();
const router = useRouter();
const items = ref([]);
const loading = ref(true);

// Form
const newItem = ref({
  name: '',
  category: 'Umum',
  description: '',
  price_per_day: 0,
  stock: 1
});
const imageFile = ref(null);
const submitting = ref(false);
const editMode = ref(false);
const editingItemId = ref(null);

const categories = ['Umum', 'Elektronik', 'Peralatan Rumah', 'Olahraga', 'Lainnya'];

const stats = ref({
  totalItems: 0,
  activeRentals: 0,
  totalEarnings: 0
});

const fetchItems = async () => {
  loading.value = true;
  try {
    const res = await apiClient.get('/items');
    items.value = res.data.data;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const transactions = ref([]);
const fetchTransactions = async () => {
  try {
    const res = await apiClient.get('/transactions/owner');
    transactions.value = res.data.data;
    
    // Calculate stats
    stats.value.activeRentals = transactions.value.filter(t => t.status === 'active').length;
    stats.value.totalEarnings = transactions.value.reduce((sum, t) => sum + t.total_price, 0);
  } catch (err) {
    console.error(err);
  }
};

const goToProfile = () => {
  router.push('/profile');
};

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};

const handleApprove = async (trxId) => {
  try {
    await apiClient.put(`/transactions/${trxId}/approve`);
    fetchTransactions();
    fetchStats();
  } catch (err) {
    console.error(err);
  }
};

const handleReject = async (trxId) => {
  try {
    if(confirm("Yakin ingin menolak pesanan ini?")) {
      await apiClient.put(`/transactions/${trxId}/reject`);
      fetchTransactions();
      fetchStats();
    }
  } catch (err) {
    console.error(err);
  }
};

const handleApproveInstallment = async (trxId) => {
  try {
    await apiClient.put(`/transactions/${trxId}/approve-installment`);
    fetchTransactions();
    fetchStats();
  } catch (err) {
    console.error(err);
  }
};

const handleImageChange = (e) => {
  if (e.target.files.length > 0) {
    imageFile.value = e.target.files[0];
  }
};

const handleSubmitItem = async () => {
  if (!newItem.value.name || !newItem.value.stock || newItem.value.price_per_day <= 0) {
    window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Nama, Stok, dan Harga harus diisi dengan benar', type: 'error' }}));
    return;
  }
  
  submitting.value = true;
  try {
    const formData = new FormData();
    formData.append('name', newItem.value.name);
    formData.append('category', newItem.value.category);
    formData.append('description', newItem.value.description);
    formData.append('price_per_day', newItem.value.price_per_day);
    formData.append('stock', newItem.value.stock);
    if (imageFile.value) {
      formData.append('image', imageFile.value);
    }

    if (editMode.value) {
      await apiClient.put(`/items/${editingItemId.value}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      window.dispatchEvent(new CustomEvent('show-toast', { 
        detail: { message: `Barang ${newItem.value.name} berhasil diperbarui`, type: 'success' }
      }));
    } else {
      await apiClient.post('/items', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      window.dispatchEvent(new CustomEvent('show-toast', { 
        detail: { message: `Barang ${newItem.value.name} berhasil ditambahkan`, type: 'success' }
      }));
    }
    
    cancelEdit();
    fetchItems();
  } catch (err) {
    // Error handled by interceptor
  } finally {
    submitting.value = false;
  }
};

const handleEdit = (item) => {
  editMode.value = true;
  editingItemId.value = item.id;
  newItem.value = { 
    name: item.name, 
    category: item.category || 'Umum',
    description: item.description, 
    price_per_day: item.price_per_day, 
    stock: item.stock 
  };
  imageFile.value = null; // Reset file input
};

const cancelEdit = () => {
  editMode.value = false;
  editingItemId.value = null;
  newItem.value = { name: '', category: 'Umum', description: '', price_per_day: 0, stock: 1 };
  imageFile.value = null;
};

const handleDelete = async (id) => {
  if (!confirm('Yakin ingin menghapus barang ini?')) return;
  try {
    await apiClient.delete(`/items/${id}`);
    window.dispatchEvent(new CustomEvent('show-toast', { 
      detail: { message: 'Barang berhasil dihapus', type: 'success' }
    }));
    fetchItems();
  } catch (err) {
    // Handled by interceptor
  }
};

onMounted(() => {
  fetchItems();
  fetchTransactions();
});
</script>

<template>
  <div class="dashboard">
    <main class="main-content">
      <div class="analytics-grid mb-4">
        <div class="glass-card stat-card">
          <div class="stat-icon">📦</div>
          <div class="stat-info">
            <span class="stat-value">{{ items.length }}</span>
            <span class="stat-label">Total Barang</span>
          </div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-icon">🔄</div>
          <div class="stat-info">
            <span class="stat-value">{{ stats.activeRentals }}</span>
            <span class="stat-label">Sedang Disewa</span>
          </div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-icon">💰</div>
          <div class="stat-info">
            <span class="stat-value">Rp {{ stats.totalEarnings.toLocaleString('id-ID') }}</span>
            <span class="stat-label">Total Pendapatan</span>
          </div>
        </div>
      </div>

      <div class="dashboard-layout">
        <!-- Sidebar / Add Form -->
        <aside class="sidebar">
          <div class="glass-card form-container">
            <h3>{{ editMode ? 'Edit Barang' : 'Tambah Barang Baru' }}</h3>
            <form @submit.prevent="handleSubmitItem" class="mt-4">
              <div class="form-group">
                <label>Foto Produk (Opsional)</label>
                <input type="file" @change="handleImageChange" accept="image/*" class="form-control" />
              </div>
              
              <div class="form-group">
                <label>Nama Barang</label>
                <input type="text" v-model="newItem.name" class="form-control" placeholder="Contoh: Bor Listrik" />
              </div>
              
              <div class="form-group">
                <label>Kategori</label>
                <select v-model="newItem.category" class="form-control">
                  <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
                </select>
              </div>

              <div class="form-group">
                <label>Deskripsi</label>
                <textarea v-model="newItem.description" class="form-control" rows="3" placeholder="Jelaskan kondisi barang..."></textarea>
              </div>

              <div class="form-group">
                <label>Harga Sewa (Rp/Hari)</label>
                <input type="number" v-model="newItem.price_per_day" class="form-control" min="0" />
              </div>
              
              <div class="form-group">
                <label>Jumlah Stok</label>
                <input type="number" v-model="newItem.stock" class="form-control" min="1" />
              </div>
              
              <button type="submit" class="btn btn-primary btn-block" :disabled="submitting">
                <span v-if="submitting">Menyimpan...</span>
                <span v-else>{{ editMode ? 'Simpan Perubahan' : 'Tambah Barang' }}</span>
              </button>
              
              <button v-if="editMode" type="button" @click="cancelEdit" class="btn btn-secondary btn-block mt-2" :disabled="submitting">
                Batal
              </button>
            </form>
          </div>
        </aside>

        <!-- Main Content / Item List -->
        <section class="main-content">
          <div class="glass-card table-container">
            <header class="section-header">
              <h3>Daftar Barang Saya</h3>
            </header>
            
            <div v-if="loading" class="text-center p-4">
              Mengambil data...
            </div>
            
            <div v-else-if="items.length === 0" class="empty-state text-center p-4">
              Belum ada barang. Mulai tambahkan barang pertama Anda!
            </div>
            
            <div v-else class="table-responsive">
              <table class="table">
                <thead>
                  <tr>
                    <th>Foto</th>
                    <th>Kategori</th>
                    <th>Nama Barang</th>
                    <th>Deskripsi</th>
                    <th>Harga/Hari</th>
                    <th>Stok</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in items" :key="item.id">
                    <td>
                      <div class="thumbnail">
                        <img :src="item.image_url ? `http://localhost:3000${item.image_url}` : 'https://placehold.co/50x50?text=No+Img'" />
                      </div>
                    </td>
                    <td><span class="category-badge">{{ item.category || 'Umum' }}</span></td>
                    <td class="font-bold">{{ item.name }}</td>
                    <td class="text-muted">{{ item.description || '-' }}</td>
                    <td class="font-bold">Rp {{ item.price_per_day?.toLocaleString('id-ID') }}</td>
                    <td>
                      <span class="badge" :class="item.stock > 1 ? 'badge-success' : (item.stock === 1 ? 'badge-warning' : 'badge-danger')">
                        {{ item.stock }}
                      </span>
                    </td>
                    <td>
                      <span v-if="item.stock > 1" style="color: #10b981;">Tersedia</span>
                      <span v-else-if="item.stock === 1" style="color: #f59e0b;">Display Only</span>
                      <span v-else style="color: #ef4444;">Habis</span>
                    </td>
                    <td class="action-buttons">
                      <button @click="handleEdit(item)" class="btn btn-secondary btn-sm" title="Edit">✏️</button>
                      <button @click="handleDelete(item.id)" class="btn btn-danger btn-sm" title="Hapus">🗑️</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="glass-card table-container mt-4">
            <header class="section-header">
              <h3>Riwayat Disewakan</h3>
            </header>
            <div v-if="transactions.length === 0" class="empty-state text-center p-4">
              Belum ada transaksi sewa.
            </div>
            <div v-else class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Penyewa</th>
                  <th>Barang</th>
                  <th>Mulai - Selesai</th>
                  <th>Pendapatan</th>
                  <th>Pembayaran</th>
                  <th>Bukti</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="trx in transactions" :key="trx.id">
                  <td class="font-bold">
                    {{ trx.renter?.name || 'User' }}
                    <div class="text-muted" style="font-size: 0.8rem; font-weight: normal;">{{ trx.renter?.phone || '-' }}</div>
                  </td>
                  <td>{{ trx.item?.name }}</td>
                  <td>
                    <div style="font-size: 0.85rem;">{{ new Date(trx.start_date).toLocaleDateString('id-ID') }}</div>
                    <div style="font-size: 0.85rem; color: var(--text-muted);">s/d {{ new Date(trx.end_date).toLocaleDateString('id-ID') }}</div>
                  </td>
                  <td class="font-bold text-primary">Rp {{ trx.total_price.toLocaleString('id-ID') }}</td>
                  <td>
                    <span class="badge" 
                      :class="{
                        'badge-success': trx.payment_status === 'paid',
                        'badge-warning': trx.payment_status === 'partial',
                        'badge-secondary': trx.payment_status === 'pending'
                      }">
                      {{ trx.payment_type === 'installment' && trx.payment_status === 'partial' ? 'DP (Cicil)' : trx.payment_status.toUpperCase() }}
                    </span>
                    <div style="font-size: 0.8rem; margin-top: 4px;" v-if="trx.paid_amount">Rp {{ trx.paid_amount.toLocaleString('id-ID') }}</div>
                  </td>
                  <td>
                    <a v-if="trx.payment_proof_url" :href="`http://localhost:3000${trx.payment_proof_url}`" target="_blank" class="btn btn-sm btn-secondary" style="font-size: 0.75rem; padding: 4px 8px;">Lihat Bukti</a>
                    <span v-else class="text-muted" style="font-size: 0.8rem;">-</span>
                  </td>
                  <td>
                    <span class="badge" 
                      :class="{
                        'badge-success': trx.status === 'active',
                        'badge-secondary': trx.status === 'returned',
                        'badge-danger': trx.status === 'overdue' || trx.status === 'rejected',
                        'badge-warning': trx.status === 'pending'
                      }">
                      {{ trx.status.toUpperCase() }}
                    </span>
                  </td>
                  <td>
                    <div class="action-buttons" style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                      <button v-if="trx.status === 'pending'" @click="handleApprove(trx.id)" class="btn btn-primary btn-sm">Terima</button>
                      <button v-if="trx.status === 'pending'" @click="handleReject(trx.id)" class="btn btn-danger btn-sm">Tolak</button>
                      
                      <button v-if="trx.status !== 'pending' && trx.payment_status === 'pending_verification'" @click="handleApproveInstallment(trx.id)" class="btn btn-warning btn-sm">ACC Cicilan</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          </div>
        </section>

      </div>
    </main>
  </div>
</template>

<style scoped>
.dashboard {
  min-height: 100vh;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  border-radius: 0;
  border-top: none;
  border-left: none;
  border-right: none;
  margin-bottom: 2rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 1.25rem;
  color: var(--secondary-color);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-greeting {
  font-weight: 500;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem 3rem;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
}

@media (min-width: 768px) {
  .dashboard-grid {
    grid-template-columns: 350px 1fr;
  }
}

.form-container h3, .section-header h3 {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 1rem;
  border-bottom: 2px solid rgba(0,0,0,0.05);
  padding-bottom: 0.5rem;
}

.mt-4 { margin-top: 1rem; }
.text-center { text-align: center; }
.p-4 { padding: 1.5rem; }
.font-bold { font-weight: 600; }
.text-muted { color: var(--text-muted); font-size: 0.9rem; }

.badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 600;
}
.badge-success { background: #d1fae5; color: #065f46; }
.badge-warning { background: #fef3c7; color: #b45309; }
.badge-danger { background: #fee2e2; color: #991b1b; }
.badge-secondary { background: #e5e7eb; color: #4b5563; }
.text-primary { color: var(--primary-color); }
.text-muted { color: var(--text-muted); }

.btn-danger { background: #ef4444; color: white; border: none; }
.btn-danger:hover { background: #dc2626; }

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.thumbnail {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  overflow: hidden;
  background: #f3f4f6;
}
.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.category-badge {
  background: rgba(0,0,0,0.05);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
}

.analytics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 1.5rem;
  gap: 1rem;
}

.stat-icon {
  font-size: 2.5rem;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-color);
}

.stat-label {
  font-size: 0.9rem;
  color: var(--text-muted);
}

/* Table Styles */
.table-responsive {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th, .table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid rgba(0,0,0,0.05);
}

.table th {
  font-weight: 600;
  color: var(--text-muted);
  background: rgba(0,0,0,0.02);
}

.table tbody tr:hover {
  background: rgba(255,255,255,0.5);
}
</style>
