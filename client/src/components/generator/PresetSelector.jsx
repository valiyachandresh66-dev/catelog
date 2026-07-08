import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PRESET_CATEGORIES } from '../../constants'

export default function PresetSelector({ presetsData, selectedPresets, onSelectPreset }) {
  const [openCategory, setOpenCategory] = useState('startingBrochure')

  const getPresetsForCategory = (categoryKey) => presetsData?.[categoryKey] || []

  return (
    <div className="space-y-3">
      {PRESET_CATEGORIES.map((category) => {
        const isOpen = openCategory === category.key
        const presets = getPresetsForCategory(category.key)
        const selectedId = selectedPresets[category.key]?.id

        return (
          <div key={category.key} style={{ backgroundColor: 'var(--card-bg)', border: '1px solid rgba(184,204,187,0.5)', borderRadius: '0.75rem', overflow: 'hidden' }}>
            <button
              onClick={() => setOpenCategory(isOpen ? '' : category.key)}
              className="w-full flex items-center justify-between p-4 transition-colors"
              style={{ backgroundColor: isOpen ? 'rgba(31,163,126,0.05)' : 'var(--card-bg)' }}
              onMouseEnter={e => { if (!isOpen) e.currentTarget.style.backgroundColor = '#f5f9f5'; }}
              onMouseLeave={e => { if (!isOpen) e.currentTarget.style.backgroundColor = 'var(--card-bg)'; }}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{category.icon}</span>
                <div className="text-left">
                  <h3 className="font-semibold text-sm" style={{ color: '#1e2922' }}>{category.label}</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{category.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {selectedId && (
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--primary-teal)', backgroundColor: 'rgba(31,163,126,0.1)', border: '1px solid rgba(31,163,126,0.25)', padding: '2px 8px', borderRadius: 9999 }}>
                    ✓ Selected
                  </span>
                )}
                <motion.div
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  style={{ color: isOpen ? 'var(--primary-teal)' : 'var(--text-muted)' }}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </motion.div>
              </div>
            </button>

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="p-4" style={{ borderTop: '1px solid rgba(184,204,187,0.4)' }}>
                    {presets.length === 0 ? (
                      <div className="text-center py-6 text-sm" style={{ color: 'var(--text-muted)' }}>
                        No presets found in this category.
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        {presets.map((preset) => {
                          const isSelected = selectedId === preset.id
                          return (
                            <div
                              key={preset.id}
                              onClick={() => onSelectPreset(category.key, preset)}
                              className="group cursor-pointer rounded-lg p-2 flex flex-col items-center gap-2 transition-all"
                              style={{
                                border: isSelected ? '2px solid var(--primary-teal)' : '1.5px solid rgba(184,204,187,0.5)',
                                backgroundColor: isSelected ? 'rgba(31,163,126,0.05)' : 'var(--card-bg)',
                                boxShadow: isSelected ? '0 0 0 3px rgba(31,163,126,0.1)' : 'none',
                                borderRadius: '0.5rem',
                              }}
                              onMouseEnter={e => { if (!isSelected) e.currentTarget.style.borderColor = 'var(--primary-teal)'; }}
                              onMouseLeave={e => { if (!isSelected) e.currentTarget.style.borderColor = 'rgba(184,204,187,0.5)'; }}
                            >
                              <div className="w-full aspect-[3/4] rounded flex items-center justify-center overflow-hidden relative" style={{ backgroundColor: '#e4ebe5' }}>
                                {preset.fileType !== 'pdf' ? (
                                  <img
                                    src={preset.previewUrl}
                                    alt={preset.label}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    onError={(e) => { e.target.style.display = 'none' }}
                                  />
                                ) : (
                                  <div style={{ color: 'var(--primary-teal)', opacity: 0.6 }} className="group-hover:scale-110 transition-transform duration-300">
                                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                  </div>
                                )}
                                {isSelected && (
                                  <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(31,163,126,0.15)' }} />
                                )}
                              </div>
                              <span
                                className="text-xs font-medium text-center w-full truncate px-1"
                                style={{ color: isSelected ? 'var(--primary-teal)' : '#334039' }}
                              >
                                {preset.label}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
