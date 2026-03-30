import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import './index.css'
import { router } from './routes'
import { queryClient } from './lib/QueryClient'
import { QRConnectionPage } from './pages/QRConnectionPage'
import { ThemeProvider } from './components/providers/ThemeProvider'
import { useWaStore } from './store/WaStore'
import { useWaSocket } from './hooks/useWaSocket'
import { SyncLoadingScreen } from './components/layout/SyncLoadingScreen'
import { Toaster } from './components/ui/sonner'

const AppRunner = () => {
  useWaSocket();
  const status = useWaStore((state) => state.status);
  const isSyncing = useWaStore((state) => state.isSyncing);

  if (status === 'ready' && !isSyncing) {
    return <RouterProvider router={router} />;
  }

  if (status === 'authenticated' || status === 'connected' || isSyncing) {
    return <SyncLoadingScreen />;
  }

  return <QRConnectionPage />;
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
        <AppRunner />
        <Toaster />
      </ThemeProvider>
      { import.meta.env.NODE_ENV !== "production" && <ReactQueryDevtools initialIsOpen={false} buttonPosition='bottom-left' /> }
    </QueryClientProvider>
  </StrictMode>
)
