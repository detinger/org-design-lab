# OrgLearn

OrgLearn is an interactive, static educational platform designed to help students and professionals understand the fundamentals of organizational types, design, structures, and culture. 

## Features

- **100% Static & Free:** No backend, no API keys, and no ongoing costs. All educational data is bundled within the application.
- **Interactive Navigation:** A clean, modern sidebar (with a mobile-friendly hamburger menu) for seamless switching between learning modules.
- **Legal Types Module:** Learn about Sole Proprietorships, Partnerships, Corporations, and LLCs, including their respective advantages and disadvantages.
- **Org Design Module:** Explore core concepts such as Work Specialization, Departmentalization, Chain of Command, Span of Control, Centralization, and Formalization.
- **Org Structures Module:** Detailed breakdowns of Functional, Divisional, Matrix, Flat, and Network structures, complete with custom CSS/SVG visual diagrams and mental models.
- **Org Culture Module:** Understand the "invisible glue" of organizations through Schein's Iceberg Model (Levels of Culture) and the Competing Values Framework (Types of Culture).
- **Comparisons Module:** A side-by-side comparison table of primary structures across key dimensions like resource efficiency and responsiveness.
- **Modern UI:** Built with Tailwind CSS, utilizing a clean "utility/minimal" design with the Inter font, subtle shadows, and smooth page transitions using Framer Motion.

## Tech Stack

- **Framework:** React 19
- **Build Tool:** Vite
- **Styling:** Tailwind CSS (v4)
- **Animations:** Framer Motion (`motion/react`)
- **Icons:** Lucide React
- **Typography:** Inter (Google Fonts)

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Clone the repository (if applicable) or download the source code.
2. Navigate to the project directory.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:3000` (or the port specified in your terminal).

### Building for Production

To create a production-ready build:

```bash
npm run build
```

The compiled assets will be available in the `dist` directory, ready to be deployed to any static hosting service (e.g., Vercel, Netlify, GitHub Pages).

## Project Structure

- `src/App.tsx`: The main application component containing the layout, navigation, and all view components (Overview, Types, Design, Structures, Culture, Comparisons).
- `src/data.ts`: The central repository for all the educational content and data used throughout the app.
- `src/index.css`: Global styles and Tailwind CSS configuration.
- `src/main.tsx`: The entry point for the React application.

## License

This project is open-source and available under the MIT License.
