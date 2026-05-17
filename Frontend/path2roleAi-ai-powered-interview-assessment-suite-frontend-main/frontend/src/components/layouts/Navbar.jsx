import React from 'react'
import { Link } from 'react-router-dom'

import ProfileInfoCard from '../cards/ProfileInfoCard'

const Navbar = () => {
  return (
    <div className="h-16 bg-white border border-b border-gray-200/50 backdrop-blur-[2px] py-2.5 px-4 md:px-0 sticky top-0 z-30">
        <div className="container mx-auto flex items-center justify-between gap-5">
            <div className="flex items-center gap-8">
              <Link to="/dashboard">
                  <h2 className="text-lg md:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-red-500 leading-5">
                      Path2Role AI
                  </h2>
              </Link>
              <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-600">
                <Link to="/dashboard" className="hover:text-orange-500 transition-colors">Dashboard</Link>
              </nav>
            </div>
            <ProfileInfoCard />
        </div>
    </div>
  )
}

export default Navbar