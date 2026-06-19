import Navbar from './Navbar';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
    return (
        <div className="min-h-screen bg-[#fbf8ff] dark:bg-[#1b1b20] transition-colors duration-300">
            <Sidebar />
            <Navbar />
            <main className="ml-[280px] pt-16 p-6">
                {children}
            </main>
        </div>
    );
};

export default Layout;