import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Add error boundary logging
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});

try {
  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error('Root element not found');
  }
  
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
} catch (error) {
  console.error('Failed to render app:', error);
  // Show fallback UI
  const rootElement = document.getElementById('root');
  if (rootElement) {
    rootElement.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; text-align: center; font-family: system-ui;">
        <div>
          <h1 style="color: #991b1b; margin-bottom: 16px;">Unable to load CasaFinder</h1>
          <p style="color: #6b7280; margin-bottom: 16px;">Please try:</p>
          <ul style="color: #6b7280; list-style: none; padding: 0;">
            <li>• Clearing your browser cache</li>
            <li>• Using a different browser (Chrome recommended)</li>
            <li>• Checking your internet connection</li>
          </ul>
          <button onclick="location.reload()" style="margin-top: 24px; padding: 12px 24px; background: #7c3aed; color: white; border: none; border-radius: 8px; cursor: pointer;">
            Reload Page
          </button>
        </div>
      </div>
    `;
  }
}
