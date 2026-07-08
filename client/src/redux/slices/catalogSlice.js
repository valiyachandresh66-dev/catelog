import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  editingCatalog: null, // Catalog being edited
  generatedPdfUrl: null,
  generatedPageCount: 0,
  generating: false,
  generationError: null,
  historyPage: 1,
  historySearch: '',
}

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    setEditingCatalog: (state, action) => {
      state.editingCatalog = action.payload
    },
    clearEditingCatalog: (state) => {
      state.editingCatalog = null
    },
    setGeneratedPdf: (state, action) => {
      state.generatedPdfUrl = action.payload.pdfUrl
      state.generatedPageCount = action.payload.pageCount
    },
    clearGeneratedPdf: (state) => {
      state.generatedPdfUrl = null
      state.generatedPageCount = 0
    },
    setGenerating: (state, action) => {
      state.generating = action.payload
    },
    setGenerationError: (state, action) => {
      state.generationError = action.payload
    },
    setHistoryPage: (state, action) => {
      state.historyPage = action.payload
    },
    setHistorySearch: (state, action) => {
      state.historySearch = action.payload
      state.historyPage = 1
    },
  },
})

export const {
  setEditingCatalog,
  clearEditingCatalog,
  setGeneratedPdf,
  clearGeneratedPdf,
  setGenerating,
  setGenerationError,
  setHistoryPage,
  setHistorySearch,
} = catalogSlice.actions

export default catalogSlice.reducer
