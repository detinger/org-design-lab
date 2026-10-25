import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { ThemeProvider } from './theme';
import { router } from './router';

export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
