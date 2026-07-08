export const CDN_BASE_URL = 'https://cdn.tilesview.ai/assets/'

export const SURFACE_TYPES = {
  '0': 'Glossy',
  '1': 'Matt',
}

export const PRESET_CATEGORIES = [
  { key: 'startingBrochure', label: 'Starting Brochure', icon: '📄', description: 'Cover page for your catalog' },
  { key: 'endingBrochure', label: 'Ending Brochure', icon: '📋', description: 'Closing page for your catalog' },
  { key: 'indexPage', label: 'Index Page', icon: '📑', description: 'Table of contents page' },
  { key: 'collectionSeparator', label: 'Collection Separator', icon: '🔖', description: 'Divider between collections' },
]

export const PRODUCTS_PER_PAGE = 12
export const HISTORY_PER_PAGE = 10

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  PRODUCTS: '/products',
  GENERATOR: '/generator',
  HISTORY: '/history',
}
