import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import store from './redux/store';
import App from './App';

import { createRoot } from 'react-dom/client'
import './index.css'

const originalFetch = window.fetch.bind(window);
window.fetch = (input, init = {}) => {
  const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
  const userInfoRaw = localStorage.getItem('userInfo');

  if (userInfoRaw) {
    try {
      const activeUser = JSON.parse(userInfoRaw);
      if (activeUser?._id) {
        headers.set('x-test-user-id', activeUser._id);
        headers.set('x-test-user-name', activeUser.name || `${activeUser.firstName || ''} ${activeUser.lastName || ''}`.trim());
        headers.set('x-test-user-email', activeUser.email || '');
      }
    } catch (error) {
      // Ignore invalid local user payload and continue request.
    }
  }

  return originalFetch(input, {
    ...init,
    headers
  });
};

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
