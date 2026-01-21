import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx'; 

const MainLayout = () => {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Navbar />

            <main className="flex-1 container mx-auto px-4 py-6">
                <Outlet />
            </main>
        </div>
    );
};

export default MainLayout;