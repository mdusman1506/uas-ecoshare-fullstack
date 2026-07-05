<script setup>
import { defineProps, ref } from 'vue';

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  actionText: {
    type: String,
    default: 'Pinjam'
  }
});

const emit = defineEmits(['action']);
</script>

<template>
  <div class="item-card glass-card">
    <div class="item-image-wrapper">
      <img :src="item.image_url ? `http://localhost:3000${item.image_url}` : 'https://placehold.co/400x300?text=No+Image'" alt="Item Image" class="item-image" />
      <div class="item-category-badge">{{ item.category || 'Umum' }}</div>
    </div>
    <div class="item-content">
      <h3 class="item-title">{{ item.name }}</h3>
      <p class="item-desc">{{ item.description || 'Tidak ada deskripsi' }}</p>
      
      <div class="item-meta mt-2">
        <span class="badge" :class="item.stock > 1 ? 'badge-success' : (item.stock === 1 ? 'badge-warning' : 'badge-danger')">
          Stok: {{ item.stock }}
        </span>
      </div>
      
      <div class="item-meta mt-2">
        <span class="font-bold text-primary">Rp {{ item.price_per_day?.toLocaleString('id-ID') }} / hari</span>
      </div>
      
      <div class="rent-action mt-3" v-if="item.stock > 1">
        <button 
          class="btn btn-primary btn-block mt-2" 
          @click="emit('action', item)"
        >
          {{ actionText }}
        </button>
      </div>
      <div v-else class="mt-3">
        <button class="btn btn-secondary btn-block" disabled>
          {{ item.stock === 1 ? 'Hanya Display' : 'Habis' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.item-card {
  padding: 0;
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
}

.item-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 40px rgba(31, 38, 135, 0.15);
}

.item-image-wrapper {
  position: relative;
  width: 100%;
  height: 200px;
  overflow: hidden;
}

.item-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.glass-card:hover .item-image {
  transform: scale(1.05);
}

.item-category-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(255, 255, 255, 0.9);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--primary-color);
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.item-content {
  padding: 1.5rem;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.item-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.item-desc {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-bottom: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.badge {
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
}

.badge-success {
  background: #d1fae5;
  color: #065f46;
}

.badge-warning {
  background: #fef3c7;
  color: #b45309;
}

.badge-danger {
  background: #fee2e2;
  color: #991b1b;
}

.mt-3 {
  margin-top: 1rem;
}
.mt-2 {
  margin-top: 0.5rem;
}
.text-primary {
  color: var(--primary-color);
}
.font-bold {
  font-weight: 700;
}
.duration-input {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}
.input-sm {
  width: 70px;
  padding: 0.25rem 0.5rem;
  text-align: center;
}
</style>
