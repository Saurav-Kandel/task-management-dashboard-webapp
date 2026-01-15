# Task Management Dashboard WebApp

A modern, responsive task management dashboard built with **React** and **TypeScript**, demonstrating clean architecture, performance optimization, and maintainable code patterns.

---

## Project Overview

This application is a client-side task management system that allows users to efficiently organize, track, and manage their tasks. The application features a clean, intuitive interface with comprehensive task management capabilities, statistics visualization, and persistent local storage.

### Key Features

- **Task Management**: Create, edit, delete, and organize tasks
- **Task Filtering & Sorting**: Filter by status, priority, and search by title/description
- **Statistics Dashboard**: Visual analytics with bar charts showing task distribution
- **Dark/Light Mode**: Theme toggle between light and dark mode
- **User preference persistance**: Persist themes and filters
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Client-Side Persistence**: All data stored locally using browser localStorage
- **Export Functionality**: Export tasks to JSON or CSV format
- **Bulk Cleanup Functionality**: Clean up whole dashboard
- **Virtual Scrolling**: Efficient rendering of large task lists using `react-window`

---

## Technology Stack and Justification

### Core Framework
- **React 19.2.3**: Modern React with latest features and performance improvements and free from recent vulnerabilities CVE-2025-55182
- **TypeScript 5.9.3**: Type safety and enhanced developer experience
- **Vite 7.1.7**: Fast build tool with excellent HMR for development and optimized production builds

### UI Library
- **Material-UI (MUI) 7.3.5**: Comprehensive component library with consistent design system
  - **Justification**: Reduces development time, provides accessibility out-of-the-box, and offers extensive customization as well as personal familiarity
- **MUI X Date Pickers 7.20.0**: Professional date selection components
- **MUI Icons**: Consistent iconography

### State Management
- **Zustand 5.0.2**: Lightweight state management
  - **Justification**: Minimal boilerplate, excellent TypeScript support, and simpler than Redux for this use case

### Routing
- **React Router DOM 7.11.0**: Client-side routing with lazy loading support
  - **Justification**: Industry standard, supports code splitting and nested routes

### Form Management
- **React Hook Form 7.66.0**: Performant form library with minimal re-renders
- **Yup 1.6.1**: Schema validation
  - **Justification**: Declarative validation, integrates seamlessly with React Hook Form

### Data Visualization
- **Recharts 3.6.0**: Composable charting library
  - **Justification**: Lightweight, React-friendly, provides all necessary chart types and easy to integrate

### Performance Optimization
- **React Window 1.8.10**: Virtual scrolling for large lists
  - **Justification**: Significantly improves performance when rendering hundreds of tasks
- **Lazy Loading**: Code splitting for stats page via lazy load

### Testing
- **Vitest 4.0.9**: Fast unit test runner
- **React Testing Library**: Component testing with user-centric approach
- **Storybook 8.6.15**: Component development and documentation

### Build & Development Tools
- **ESLint**: Code quality and consistency
- **Prettier**: Code formatting
- **TypeScript**: Static type checking
- **Vite Plugin Checker**: Real-time type checking and linting during development

---

## Live Demo

The application is live and available at:

**[View Live Demo on Netlify](https://task-management-saurav.netlify.app/)**

You can explore all features including task management, statistics dashboard, dark/light mode, and more without any setup.

---

## Setup and Running Instructions Locally

### Prerequisites

- **Node.js**: v18 or higher (development version: 20.19.5)
- **Yarn**: Package manager

### Installation

1. Clone the repository:
```bash
git clone <repo-url>
cd task-management-dashboard-webapp
```

2. Install dependencies:
```bash
yarn install
```

3. Start the development server:
```bash
yarn dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
yarn build
```

The production build will be in the `dist/` directory.

### Preview Production Build

```bash
yarn preview
```

### Starting the storybook development server:
```bash
yarn storybook
```

The storybook application will be available at `http://localhost:6006`

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `yarn dev` | Start development server with HMR |
| `yarn build` | Create optimized production build |
| `yarn preview` | Preview production build locally |
| `yarn test` | Run unit tests |
| `yarn test:ui` | Run tests with Vitest UI |
| `yarn test:coverage` | Generate test coverage report |
| `yarn test:watch` | Run tests in watch mode |
| `yarn lint` | Check code for linting errors |
| `yarn lint:fix` | Auto-fix linting errors |
| `yarn format` | Format code with Prettier |
| `yarn format:check` | Check code formatting |
| `yarn fix` | Format and fix linting issues |
| `yarn storybook` | Start Storybook development server |
| `yarn build-storybook` | Build static Storybook site |

---

## Design Decisions and Trade-offs

### Architecture

**Feature-Based Folder Structure**
- **Decision**: Organize code by features rather than by file type
- **Rationale**: Improves scalability, makes features self-contained, and easier to locate related code
- **Trade-off**: Slightly more complex for small projects, but pays off as the codebase grows

**Separation of Concerns**
- **Decision**: Separate domain logic (types, validation) from UI components and store logic
- **Rationale**: Better testability, reusability, and maintainability
- **Trade-off**: More files to navigate, but clearer responsibilities

### State Management

**Zustand over Redux**
- **Decision**: Use Zustand for global state management
- **Rationale**: Less boilerplate, simpler API, sufficient for application needs
- **Trade-off**: Less ecosystem support than Redux, but adequate for this project

**Local Storage Persistence**
- **Decision**: Store tasks and preferences in browser localStorage
- **Rationale**: No backend required, works offline, simple implementation
- **Trade-off**: Data limited to single browser/device, no sync across devices

### Performance

**Lazy Loading**
- **Decision**: Lazy load StatsPage
- **Rationale**: Reduces initial bundle size, improves time-to-interactive
- **Trade-off**: Slight delay when navigating to stats page

**Virtual Scrolling**
- **Decision**: Use `react-window` for task list rendering
- **Rationale**: Maintains performance with hundreds of tasks
- **Trade-off**: Slightly more complex implementation especially for responsive layouts, but necessary for scalability


### UI/UX

**Material-UI Components**
- **Decision**: Use MUI component library
- **Rationale**: Consistent design, accessibility, reduced development time
- **Trade-off**: Larger bundle size, but acceptable given benefits

**Form Validation**
- **Decision**: Client-side validation with Yup schemas
- **Rationale**: Immediate feedback, better UX
- **Trade-off**: Validation logic duplicated if backend is added later

**Error Handling**
- **Decision**: Global error boundary with user-friendly error page
- **Rationale**: Prevents white screen of death, better error recovery
- **Trade-off**: May hide some development errors necessary for debug, but improves production UX

### Testing

**Vitest over Jest**
- **Decision**: Use Vitest as test runner
- **Rationale**: Faster execution, native ESM support, better Vite integration
- **Trade-off**: Less mature ecosystem than Jest, but sufficient for needs

**Component Testing Strategy**
- **Decision**: Test user interactions and outcomes rather than implementation details
- **Rationale**: More resilient to refactoring, tests what matters to users
- **Trade-off**: May miss some edge cases, but tests are more maintainable

**Storybook for Component Documentation**
- **Decision**: Use Storybook for component development and documentation
- **Rationale**: Isolated component development, visual regression testing, documentation
- **Trade-off**: Additional setup and maintenance, but valuable for team collaboration

---

## Known Limitations

1. **No Backend Integration**: All data is stored locally in browser localStorage
   - Data is lost if browser data is cleared
   - No synchronization across devices
   - No user authentication or multi-user support

2. **Browser Storage Limits**: localStorage has size limitations (~5MB)
   - May become an issue with thousands of tasks
   - No automatic data cleanup or archiving

3. **Limited Export Options**: Only JSON and CSV export formats available
   - No PDF, Excel, or other format support

4. **No Task Dependencies**: Tasks cannot reference or depend on other tasks
   - No project management features like Gantt charts or task relationships

5. **No Task History/Audit Trail**: No tracking of task changes over time
   - Cannot see who changed what and when (Not important for single-user, but relevant for future multi-user)

6. **No Data Import**: Cannot import tasks from external sources
    - Only manual creation or JSON import via export/import workflow

---

## Future Improvements

1. **Backend Integration**
   - REST API or GraphQL backend
   - User authentication and authorization
   - Data synchronization across devices
   - **Estimated Time**: 2-3 weeks

2. **Import CSV and JSON**
   - Import tasks via CSV or JSON
   - **Estimated Time**: 2-3 days

3. **Task Attachments**
   - File upload and attachment support
   - Image previews
   - **Estimated Time**: 3-4 days

4. **Improved Statistics**
   - More chart types (pie, line, area)
   - Time-based analytics (Like Jira does for sprint boards)
   - Export statistics as images
   - **Estimated Time**: 1 week

5. **Task Dependencies & Projects**
   - Task relationships and dependencies
   - Project grouping
   - **Estimated Time**: 2-3 weeks

6. **Reminders & Notifications**
   - Browser push notifications
   - Email reminders
   - Custom reminder schedules
   - **Estimated Time**: 2-3 weeks

7. **Collaboration Features**
   - Task assignment to users
   - Comments and discussions
   - Activity feed
   - **Estimated Time**: 3-4 weeks

---

## Time Spent Per Section

### Initial Development
- **Project Setup & Configuration**: 2-3 hours
  - Vite configuration, TypeScript setup, ESLint/Prettier
- **Core Architecture**: 1-2 hours
  - Folder structure, routing, state management setup
- **UI Components (Common)**: 8-9 hours
  - Header, Layout, Dialogs, Snackbars, Loading indicators
- **Task Management Features**: 11-12 hours
  - Task CRUD operations, filtering, sorting, search
- **Statistics Page**: 2-3 hours
  - Chart implementation, data aggregation
- **Export and Cleanup Feature**: 1-2 hours
  - Export tasks via json or csv
  - Delete all tasks using clean up dashboard
- **Styling & Theming**: 4-5 hours
  - Dark/light mode, responsive design, UI polish

### Testing & Quality Assurance
- **Unit Tests**: 8-9 hours
  - Component tests, store tests, utility tests
- **Test Fixes & Refactoring**: 1.5-2 hours
  - Test leakage fixes, async handling, mocking strategies
- **Coverage Improvements**: 1-2 hours
  - Edge cases, lazy loading coverage

### Performance Optimization
- **Code Splitting & Lazy Loading**: 1-2 hours
  - component lazy loading
- **Virtual Scrolling**: 1-2 hours
  - React Window integration

### Documentation & Tooling
- **Storybook Setup**: 2-3 hours
  - Configuration, stories for common components
- **Storybook Stories**: 2-3 hours
  - TaskCard, TaskForm
- **README Documentation**: 1.5-2 hours
  - Comprehensive project documentation
- **User Guide Documentation**: 1-2 hours
  - User flow documentation

### Bug Fixes & Maintenance
- **Bug Fixes**: 1-2 hours
  - MUI Menu Fragment issues, localization context, nested Router errors, css responsive behaviours
- **Code Quality**: 0-1 hours
  - Linting fixes, formatting, type improvements

**Total Estimated Time**: ~49-66 hours (for a single developer)

---

## License

Task Management Dashboard is **[MIT Licensed.](https://opensource.org/license/mit)**
