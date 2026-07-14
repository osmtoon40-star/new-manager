import React from 'react'
import { Toaster } from 'react-hot-toast'
import AppRoutes from './routes'

export const App: React.FC = () => {
  return (
    <>
      <AppRoutes />
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
    </>
  )
}

export default App

