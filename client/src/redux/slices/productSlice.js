import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  selectedProducts: [], // Products selected for catalog generation
  searchQuery: '',
  surfaceFilter: '',    // "" | "0" (Glossy) | "1" (Matt)
  categoryFilter: '',
  currentPage: 1,
}

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    selectProduct: (state, action) => {
      const exists = state.selectedProducts.find((p) => p.id === action.payload.id)
      if (!exists) {
        state.selectedProducts.push({ ...action.payload, order: state.selectedProducts.length })
      }
    },
    deselectProduct: (state, action) => {
      state.selectedProducts = state.selectedProducts.filter((p) => p.id !== action.payload)
    },
    toggleProduct: (state, action) => {
      const exists = state.selectedProducts.find((p) => p.id === action.payload.id)
      if (exists) {
        state.selectedProducts = state.selectedProducts.filter((p) => p.id !== action.payload.id)
      } else {
        state.selectedProducts.push({ ...action.payload, order: state.selectedProducts.length })
      }
    },
    selectAllProducts: (state, action) => {
      const toAdd = action.payload.filter(
        (p) => !state.selectedProducts.find((sp) => sp.id === p.id)
      )
      state.selectedProducts = [
        ...state.selectedProducts,
        ...toAdd.map((p, i) => ({ ...p, order: state.selectedProducts.length + i })),
      ]
    },
    clearSelectedProducts: (state) => {
      state.selectedProducts = []
    },
    reorderProducts: (state, action) => {
      state.selectedProducts = action.payload.map((p, i) => ({ ...p, order: i }))
    },
    removeSelectedProduct: (state, action) => {
      state.selectedProducts = state.selectedProducts
        .filter((p) => p.id !== action.payload)
        .map((p, i) => ({ ...p, order: i }))
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload
      state.currentPage = 1
    },
    setSurfaceFilter: (state, action) => {
      state.surfaceFilter = action.payload
      state.currentPage = 1
    },
    setCategoryFilter: (state, action) => {
      state.categoryFilter = action.payload
      state.currentPage = 1
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload
    },
    loadSelectedProducts: (state, action) => {
      // Load products from an existing catalog (for editing)
      state.selectedProducts = action.payload.map((p, i) => ({ ...p, order: p.order ?? i }))
    },
  },
})

export const {
  selectProduct,
  deselectProduct,
  toggleProduct,
  selectAllProducts,
  clearSelectedProducts,
  reorderProducts,
  removeSelectedProduct,
  setSearchQuery,
  setSurfaceFilter,
  setCategoryFilter,
  setCurrentPage,
  loadSelectedProducts,
} = productSlice.actions

export default productSlice.reducer
