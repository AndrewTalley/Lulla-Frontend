import React from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import '../index.css'

interface LayoutProps {
  children: React.ReactNode
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation()
  const hideNavbar = ['/login', '/register'].includes(location.pathname)

  return (
    <>
      {!hideNavbar && <Navbar />}
      {children}
    </>
  )
}

export default Layout
