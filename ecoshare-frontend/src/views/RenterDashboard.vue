<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import apiClient from '../utils/axios';
import ItemCard from '../components/ItemCard.vue';

const authStore = useAuthStore();
const router = useRouter();
const items = ref([]);
const loading = ref(false);
const searchQuery = ref('');
const selectedCategory = ref('Semua');

const categories = ['Semua', 'Elektronik', 'Peralatan Rumah', 'Olahraga', 'Lainnya'];

// Checkout State
const showCheckoutModal = ref(false);
const selectedItem = ref(null);
const rentForm = ref({
  startDate: '',
  endDate: '',
  paymentType: 'full',
  paymentProof: null
});
const paymentProofPreview = ref('');
const computedPrice = ref(0);

const calculatePrice = () => {
  if (!rentForm.value.startDate || !rentForm.value.endDate || !selectedItem.value) return;
  const start = new Date(rentForm.value.startDate);
  const end = new Date(rentForm.value.endDate);
  const diffTime = end - start;
  
  if (diffTime < 0) {
    computedPrice.value = 0;
    return;
  }
  
  const diffDays = (Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 0) + 1;
  computedPrice.value = diffDays * selectedItem.value.price_per_day;
};

const handleFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    rentForm.value.paymentProof = file;
    paymentProofPreview.value = URL.createObjectURL(file);
  }
};

const openCheckout = (item) => {
  selectedItem.value = item;
  
  // Default to today and tomorrow
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  rentForm.value = {
    startDate: today.toISOString().split('T')[0],
    endDate: tomorrow.toISOString().split('T')[0],
    paymentType: 'full',
    paymentProof: null
  };
  paymentProofPreview.value = '';
  calculatePrice();
  
  showCheckoutModal.value = true;
};

const closeCheckout = () => {
  showCheckoutModal.value = false;
  selectedItem.value = null;
};

const fetchItems = async () => {
  loading.value = true;
  try {
    const res = await apiClient.get('/items', {
      params: {
        search: searchQuery.value,
        category: selectedCategory.value
      }
    });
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
    const res = await apiClient.get('/transactions/renter');
    transactions.value = res.data.data;
  } catch (err) {
    console.error(err);
  }
};

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};

const goToProfile = () => {
  router.push('/profile');
};

const submitCheckout = async () => {
  if (!rentForm.value.paymentProof) {
    alert("Harap unggah bukti pembayaran!");
    return;
  }
  
  const start = new Date(rentForm.value.startDate);
  const end = new Date(rentForm.value.endDate);
  if (start > end) {
    alert("Tanggal selesai tidak boleh lebih awal dari tanggal mulai.");
    return;
  }

  try {
    const formData = new FormData();
    formData.append('item_id', selectedItem.value.id);
    formData.append('start_date', rentForm.value.startDate);
    formData.append('end_date', rentForm.value.endDate);
    formData.append('payment_type', rentForm.value.paymentType);
    formData.append('payment_proof', rentForm.value.paymentProof);

    await apiClient.post('/transactions', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    
    window.dispatchEvent(new CustomEvent('show-toast', { 
      detail: { message: `Pesanan dikirim. Menunggu ACC Owner.`, type: 'success' }
    }));
    
    closeCheckout();
    fetchItems();
    fetchTransactions();
  } catch (err) {
    console.error(err);
  }
};

// Installment State
const showInstallmentModal = ref(false);
const selectedTrxForInstallment = ref(null);
const installmentFile = ref(null);
const installmentProofPreview = ref('');

const openInstallmentModal = (trx) => {
  selectedTrxForInstallment.value = trx;
  installmentFile.value = null;
  installmentProofPreview.value = '';
  showInstallmentModal.value = true;
};

const closeInstallment = () => {
  showInstallmentModal.value = false;
  selectedTrxForInstallment.value = null;
};

const handleInstallmentFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    installmentFile.value = file;
    installmentProofPreview.value = URL.createObjectURL(file);
  }
};

const submitInstallment = async () => {
  if(!installmentFile.value) return;
  try {
    const formData = new FormData();
    formData.append('payment_proof', installmentFile.value);
    
    await apiClient.put(`/transactions/${selectedTrxForInstallment.value.id}/pay-installment`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    
    window.dispatchEvent(new CustomEvent('show-toast', { 
      detail: { message: `Bukti cicilan dikirim. Menunggu ACC Owner.`, type: 'success' }
    }));
    
    closeInstallment();
    fetchTransactions();
  } catch(err) {
    console.error(err);
  }
};

const handleReturn = async (trxId) => {
  try {
    await apiClient.put(`/transactions/${trxId}/return`);
    window.dispatchEvent(new CustomEvent('show-toast', { 
      detail: { message: 'Barang berhasil dikembalikan', type: 'success' }
    }));
    fetchItems();
    fetchTransactions();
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
      <header class="page-header">
        <h2>Katalog Barang Sewaan</h2>
        <p>Temukan barang yang kamu butuhkan dan sewa dengan mudah.</p>
      </header>

      <div class="filter-section glass-card mb-4">
        <div class="search-box">
          <input 
            type="text" 
            v-model="searchQuery" 
            @input="fetchItems"
            class="form-control" 
            placeholder="Cari nama barang..." 
          />
        </div>
        <div class="category-filters">
          <button 
            v-for="cat in categories" 
            :key="cat"
            @click="selectedCategory = cat; fetchItems()"
            class="btn btn-sm"
            :class="selectedCategory === cat ? 'btn-primary' : 'btn-secondary'"
          >
            {{ cat }}
          </button>
        </div>
      </div>

      <div v-if="loading" class="grid mb-5">
        <div v-for="i in 4" :key="i" class="skeleton-card glass-card">
          <div class="skeleton img-skeleton"></div>
          <div class="skeleton title-skeleton"></div>
          <div class="skeleton text-skeleton"></div>
        </div>
      </div>
      
      <div v-else-if="items.length === 0" class="empty-state">
        <div class="empty-icon">📦</div>
        <h3>Belum ada barang tersedia</h3>
        <p>Silakan periksa lagi nanti.</p>
      </div>

      <div v-else class="grid mb-5">
        <ItemCard 
          v-for="item in items" 
          :key="item.id" 
          :item="item" 
          actionText="Sewa Sekarang"
          @action="openCheckout"
        />
      </div>

      <header class="page-header mt-5">
        <h2>Riwayat Peminjaman Saya</h2>
      </header>

      <div class="glass-card table-container">
        <div v-if="transactions.length === 0" class="empty-state">
          <p>Anda belum meminjam barang apapun.</p>
        </div>
        <div v-else class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Barang</th>
                <th>Mulai</th>
                <th>Selesai</th>
                <th>Total Pembayaran</th>
                <th>Status Sewa</th>
                <th>Status Bayar</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="trx in transactions" :key="trx.id">
                <td class="font-bold">{{ trx.item?.name }}</td>
                <td>{{ new Date(trx.start_date).toLocaleDateString('id-ID') }}</td>
                <td>{{ new Date(trx.end_date).toLocaleDateString('id-ID') }}</td>
                <td class="font-bold text-primary">Rp {{ trx.total_price.toLocaleString('id-ID') }}</td>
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
                  <span class="badge" 
                    :class="{
                      'badge-success': trx.payment_status === 'paid',
                      'badge-warning': trx.payment_status === 'partial',
                      'badge-secondary': trx.payment_status === 'pending'
                    }">
                    {{ trx.payment_type === 'installment' && trx.payment_status === 'partial' ? 'DP (Cicilan)' : trx.payment_status.toUpperCase() }}
                  </span>
                </td>
                <td>
                  <div class="action-buttons" style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    <button 
                      v-if="trx.status === 'active' || trx.status === 'overdue'" 
                      @click="handleReturn(trx.id)"
                      class="btn btn-secondary btn-sm"
                    >
                      Kembalikan
                    </button>
                    
                    <button 
                      v-if="trx.payment_type === 'installment' && trx.payment_status === 'partial' && trx.status === 'active'" 
                      @click="openInstallmentModal(trx)"
                      class="btn btn-warning btn-sm"
                    >
                      Bayar Cicilan
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Checkout Modal -->
      <div v-if="showCheckoutModal" class="modal-backdrop">
        <div class="modal glass-card">
          <div class="modal-header">
            <h3>Checkout Sewa Barang</h3>
            <button @click="closeCheckout" class="close-btn">&times;</button>
          </div>
          
          <div class="modal-body" v-if="selectedItem">
            <div class="checkout-grid">
              <div class="item-summary glass-card p-3 mb-3">
                <h4>{{ selectedItem.name }}</h4>
                <p class="text-primary font-bold">Rp {{ selectedItem.price_per_day.toLocaleString('id-ID') }} / Hari</p>
              </div>

              <div class="form-group mb-3">
                <label>Tanggal Mulai</label>
                <input type="date" v-model="rentForm.startDate" @change="calculatePrice" class="form-control" :min="new Date().toISOString().split('T')[0]" />
              </div>

              <div class="form-group mb-3">
                <label>Tanggal Selesai (Jatuh Tempo)</label>
                <input type="date" v-model="rentForm.endDate" @change="calculatePrice" class="form-control" :min="rentForm.startDate" />
              </div>
              
              <div class="total-box glass-card mb-4 text-center">
                <p>Total Biaya Sewa:</p>
                <h2 class="text-primary m-0 font-bold">Rp {{ computedPrice.toLocaleString('id-ID') }}</h2>
              </div>
              
              <hr class="mb-3" />
              
              <div class="payment-section">
                <h4>Metode Pembayaran (QRIS)</h4>
                
                <div v-if="selectedItem.owner?.qris_url" class="qris-box text-center mb-3">
                  <img :src="`http://localhost:3000${selectedItem.owner.qris_url}`" alt="QRIS Owner" class="qris-img" />
                  <p class="text-muted mt-2"><small>Scan QRIS di atas untuk membayar ke {{ selectedItem.owner?.name }}</small></p>
                </div>
                <div v-else class="alert alert-warning mb-3">
                  Owner belum mengunggah QRIS. Silakan hubungi owner.
                </div>

                <div class="form-group mb-3">
                  <label>Opsi Pembayaran</label>
                  <select v-model="rentForm.paymentType" class="form-control">
                    <option value="full">Bayar Lunas (100%)</option>
                    <option value="installment">Cicil Harian (Bayar DP 1 Hari = Rp {{ selectedItem.price_per_day.toLocaleString('id-ID') }})</option>
                  </select>
                </div>

                <div class="form-group mb-3">
                  <label>Unggah Bukti Transfer</label>
                  <input type="file" @change="handleFileChange" accept="image/*" class="form-control" />
                  <div class="preview-box mt-2" v-if="paymentProofPreview">
                    <img :src="paymentProofPreview" alt="Preview Bukti" class="img-preview" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="modal-footer">
            <button @click="closeCheckout" class="btn btn-secondary">Batal</button>
            <button @click="submitCheckout" class="btn btn-primary" :disabled="!rentForm.paymentProof || computedPrice <= 0">Proses Sewa</button>
          </div>
        </div>
      </div>

      <!-- Installment Modal -->
      <div v-if="showInstallmentModal" class="modal-backdrop">
        <div class="modal glass-card">
          <div class="modal-header">
            <h3>Bayar Cicilan Harian</h3>
            <button @click="closeInstallment" class="close-btn">&times;</button>
          </div>
          
          <div class="modal-body" v-if="selectedTrxForInstallment">
            <p>Silakan bayar cicilan hari ini sebesar: 
              <strong class="text-primary">Rp {{ selectedTrxForInstallment.item.price_per_day.toLocaleString('id-ID') }}</strong>
            </p>
            
            <div class="payment-section mt-3 mb-3">
              <div v-if="selectedTrxForInstallment.item.owner?.qris_url" class="qris-box text-center mb-3">
                <img :src="`http://localhost:3000${selectedTrxForInstallment.item.owner.qris_url}`" alt="QRIS Owner" class="qris-img" />
                <p class="text-muted mt-2"><small>Scan QRIS di atas untuk membayar ke {{ selectedTrxForInstallment.item.owner?.name }}</small></p>
              </div>
              <div v-else class="alert alert-warning mb-3">
                Owner belum mengunggah QRIS. Silakan hubungi owner.
              </div>
            </div>
            
            <div class="form-group mb-3">
              <label>Unggah Bukti Transfer Cicilan</label>
              <input type="file" @change="handleInstallmentFileChange" accept="image/*" class="form-control" />
              <div class="preview-box mt-2" v-if="installmentProofPreview">
                <img :src="installmentProofPreview" alt="Preview Bukti" class="img-preview" />
              </div>
            </div>
          </div>
          
          <div class="modal-footer">
            <button @click="closeInstallment" class="btn btn-secondary">Batal</button>
            <button @click="submitInstallment" class="btn btn-primary" :disabled="!installmentFile">Kirim Bukti Pembayaran</button>
          </div>
        </div>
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
  color: var(--primary-color);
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

.page-header {
  margin-bottom: 2rem;
}

.page-header h2 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.page-header p {
  color: var(--text-muted);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2rem;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: var(--glass-bg);
  border-radius: 16px;
  backdrop-filter: blur(16px);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

/* Skeletons */
.skeleton-card {
  padding: 1.5rem;
}
.img-skeleton {
  height: 150px;
  margin-bottom: 1rem;
  border-radius: 8px;
}
.title-skeleton {
  height: 24px;
  width: 70%;
  margin-bottom: 1rem;
}
.text-skeleton {
  height: 40px;
  width: 100%;
}

.filter-section {
  padding: 1.5rem;
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}
.search-box {
  flex: 1;
  min-width: 250px;
}
.category-filters {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.mt-5 { margin-top: 3rem; }
.mb-4 { margin-bottom: 2rem; }
.mb-5 { margin-bottom: 3rem; }
.font-bold { font-weight: 600; }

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

/* Modal Styles */
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.5);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1050;
}
.modal {
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  background: white;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
}
.modal-header {
  padding: 1.5rem;
  border-bottom: 1px solid rgba(0,0,0,0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.modal-header h3 {
  margin: 0;
}
.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: var(--text-muted);
}
.modal-body {
  padding: 1.5rem;
}
.modal-footer {
  padding: 1.5rem;
  border-top: 1px solid rgba(0,0,0,0.05);
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}
.total-box {
  padding: 1rem;
  background: rgba(16, 185, 129, 0.1);
  border: 1px solid rgba(16, 185, 129, 0.2);
}
.qris-box {
  padding: 1rem;
  background: white;
  border-radius: 8px;
  border: 1px dashed #ccc;
}
.qris-img {
  max-width: 100%;
  max-height: 250px;
  object-fit: contain;
}
.img-preview {
  max-width: 100%;
  max-height: 150px;
  border-radius: 8px;
}
.alert-warning {
  background: #fffbeb;
  color: #b45309;
  padding: 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
}
.p-3 { padding: 1rem; }
.mb-3 { margin-bottom: 1rem; }
.m-0 { margin: 0; }
</style>
