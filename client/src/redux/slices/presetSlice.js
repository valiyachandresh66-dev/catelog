import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  selectedPresets: {
    startingBrochure: null,
    endingBrochure: null,
    indexPage: null,
    collectionSeparator: null,
  },
}

const presetSlice = createSlice({
  name: 'presets',
  initialState,
  reducers: {
    selectPreset: (state, action) => {
      const { category, preset } = action.payload
      // Toggle: if same preset clicked again, deselect it
      if (state.selectedPresets[category]?.id === preset.id) {
        state.selectedPresets[category] = null
      } else {
        state.selectedPresets[category] = preset
      }
    },
    clearPresets: (state) => {
      state.selectedPresets = {
        startingBrochure: null,
        endingBrochure: null,
        indexPage: null,
        collectionSeparator: null,
      }
    },
    loadSelectedPresets: (state, action) => {
      state.selectedPresets = { ...state.selectedPresets, ...action.payload }
    },
  },
})

export const { selectPreset, clearPresets, loadSelectedPresets } = presetSlice.actions
export default presetSlice.reducer
