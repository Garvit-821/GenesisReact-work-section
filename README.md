# React Work Section & Interactive Canvas Animation

An interactive, high-performance work showcase section featuring smooth Lenis scrolling, GSAP ScrollTrigger timeline bindings, and dynamic Three.js 3D text path animations.

## Features

- **Lenis Smooth Scroll Integration**: Delivers fluid scrolling behavior across browsers.
- **GSAP ScrollTrigger**: Pins and scrubs the horizontal project showcase cards and background canvas grid.
- **Three.js 3D Typography**: Dynamic text rendered along 3D Catmull-Rom spline curves.
- **Dual Component Support**: Available both as a standalone HTML/vanilla JS implementation (`index.html` / `script.js`) and a modular React component (`WorkSection.jsx`).

## Getting Started

### Prerequisites

Ensure you have a modern WebGL-compatible web browser and a standard node environment if integrating the React component.

### Usage

#### Vanilla JS
Open `index.html` directly in any web server or live browser preview.

#### React Component
Import `WorkSection` into your React application:

```jsx
import WorkSection from './WorkSection';

const customCards = [
  { id: "01", title: "Project Alpha", img: "/assets/img1.jpeg" },
  { id: "02", title: "Project Beta", img: "/assets/img2.jpeg" },
];

function App() {
  return <WorkSection cards={customCards} />;
}
```

## Technologies Used

- **React**: Declarative component architecture
- **Three.js**: 3D scene creation, camera setup, and WebGL rendering
- **GSAP & ScrollTrigger**: Animation orchestration and scroll pin management
- **Lenis**: Inertial scroll smoothing
