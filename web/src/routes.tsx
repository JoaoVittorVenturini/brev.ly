import { createBrowserRouter, Outlet } from 'react-router-dom'
import { Home } from './pages/home'
import { NotFoundPage } from './pages/not-found'
import { RedirectPage } from './pages/redirect'

export const router = createBrowserRouter([
  {
    element: <Outlet />,
    errorElement: <NotFoundPage />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/:shortUrl', element: <RedirectPage /> },
    ],
  },
])
