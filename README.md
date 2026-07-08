# CatalogAI - PDF Catalog Generator

A production-ready full-stack application for generating PDF product catalogs using React.js, Node.js, and MongoDB. 

## Features

- **Product Library**: Browse, search, and filter tile products with pagination.
- **Multi-Selection**: Select and manage products for catalog generation.
- **Preset System**: Dynamically load PDF, PNG, and JPG presets from the filesystem for different catalog sections (Starting Brochure, Index Page, Collection Separator, Ending Brochure).
- **Drag & Drop**: Reorder selected products intuitively before generating the catalog.
- **Server-Side PDF Generation**: Generate high-quality PDFs on the backend using `pdf-lib`.
- **PDF Preview**: Built-in React PDF viewer with zoom controls.
- **Catalog History**: Save, edit, download, and delete previously generated catalogs.
- **Authentication**: Secure JWT-based authentication.

## Tech Stack

**Frontend:**
- React 19 + Vite
- TailwindCSS (Dark Mode Glassmorphism Theme)
- Redux Toolkit (State Management)
- React Query (Data Fetching & Caching)
- React Router DOM
- Framer Motion (Animations)
- @dnd-kit (Drag and Drop)
- React Hook Form (Form Validation)
- react-pdf (PDF Preview)

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose
- pdf-lib (PDF Manipulation)
- jsonwebtoken (Auth)
- bcrypt (Password Hashing)

## Folder Structure

```
/
├── Backend/                 # Node.js Express server
│   ├── controller/          # API Controllers
│   ├── Model/               # Mongoose Models
│   ├── Router/              # Express Routes
│   ├── Middleware/          # Auth Middlewares
│   ├── presets/             # Directory for catalog preset templates
│   ├── uploads/catalogs/    # Directory for generated PDF catalogs
│   ├── data/                # Seed scripts and JSON data
│   ├── app.js               # Entry point
│   ├── db.js                # MongoDB Connection
│   └── .env                 # Environment variables
│
└── client/                  # React Frontend
    ├── src/
    │   ├── components/      # Reusable UI components
    │   ├── pages/           # Page views (Auth, Products, Generator, History)
    │   ├── layouts/         # Layout wrappers
    │   ├── redux/           # Redux slices and store
    │   ├── services/        # Axios API configurations
    │   ├── utils/           # Helper functions
    │   └── constants/       # App-wide constants
    ├── index.html           # HTML template
    ├── tailwind.config.js   # Tailwind configuration
    └── vite.config.js       # Vite configuration
```

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas URI)

### 1. Backend Setup

1. Navigate to the `Backend` directory:
   ```bash
   cd Backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables (`Backend/.env`):
   ```env
   PORT=4000
   MONGO_URL=mongodb://localhost:27017/catalogdb  # Replace with your MongoDB URL
   JWT_SECRET_KEY=your_secret_key
   CLIENT_URL=http://localhost:5173
   ```

4. Seed the database with product data:
   ```bash
   npm run seed
   ```
   *This imports the sample tile data from `data/productData.json` into MongoDB.*

5. Run the backend server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup

1. Navigate to the `client` directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables (`client/.env` - Create this file if needed):
   ```env
   VITE_API_URL=http://localhost:4000/api/v1
   ```

4. Run the frontend development server:
   ```bash
   npm run dev
   ```

## Preset Configuration

The system automatically detects preset files placed in the `Backend/presets/` directory. Supported formats are `.pdf`, `.png`, `.jpg`, and `.jpeg`.

Place your templates in the respective folders:
- `Backend/presets/starting-brochure/`
- `Backend/presets/ending-brochure/`
- `Backend/presets/index-page/`
- `Backend/presets/collection-separator/`

## PDF Generation Flow

1. User selects products from the **Product Library**.
2. User navigates to the **Generator** and selects presets for the catalog.
3. User drags and drops to reorder products.
4. User clicks **Generate PDF**.
5. Frontend sends the selected configuration to the backend `POST /api/v1/catalog`.
6. Backend uses `pdf-lib` to create a new document.
7. Backend dynamically adds product pages and merges any selected PDF presets. (For image presets, a placeholder page is added).
8. The generated PDF is saved to `Backend/uploads/catalogs/` and the URL is returned.
9. Frontend displays the PDF in the preview modal.

# catelog
