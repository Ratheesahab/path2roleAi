import React, { useContext } from 'react'
import { useNavigate } from 'react-router-dom';

import { UserContext } from '../../context/userContext'
import Navbar from './Navbar';

const DashboardLayout = ({ children }) => {
    const { user, loading } = useContext(UserContext);
    const navigate = useNavigate();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-orange-400 border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm text-gray-500">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        // Redirect to landing page if not authenticated
        navigate('/');
        return null;
    }

    return (
        <div className="bg-gray-50 min-h-screen">
            <Navbar />
            <div>{children}</div>
        </div>
    )
}

export default DashboardLayout