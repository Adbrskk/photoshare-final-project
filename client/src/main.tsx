import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationsProvider } from './context/NotificationsContext';
import { SearchProvider } from './context/SearchContext';
import { PostModalProvider } from './context/PostModalContext';
import { MessagesProvider } from './context/MessagesContext';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <NotificationsProvider>
          <SearchProvider>
            <PostModalProvider>
              <MessagesProvider>
                <App />
              </MessagesProvider>
            </PostModalProvider>
          </SearchProvider>
        </NotificationsProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
