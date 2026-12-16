import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import dogtorIcon from '../images/dogtorIcon.png'

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const handleSignOut = () => {
        logout();
        navigate('/login', { replace: true });
    };

    const canView = (allowedRoles) => user && allowedRoles.includes(user.role);

    const isActive = (path) => location.pathname === path;

    const navLinkClass = (path) =>
        `hover:opacity-75 px-3 py-2 rounded-md text-sm font-medium ${
            isActive(path) ? 'bg-driedThyme text-white' : ''
        }`;

    const mobileNavLinkClass = (path) =>
        `block hover:opacity-75 px-3 py-2 rounded-md text-base font-medium w-full text-left ${
            isActive(path) ? 'bg-driedThyme text-white' : ''
        }`;

    return (
        <nav className="bg-paleOregano border-b-1 border-shade-grown">
            <div className="max-w-full mx-auto px-4">
                <div className="flex justify-between items-center py-4">
                    <div className="flex items-center">
                        <img src={dogtorIcon} alt="Dogtor Note Icon" className="w-16 h-12 -mr-4" style={{filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3))'}} />
                        <h1 className="text-2xl font-bold" style={{filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3))'}}>Dogtor Note</h1>
                    </div>
                    <div className="hidden md:flex items-center space-x-8">
                        <button
                            onClick={() => navigate("/dashboard")}
                            className={navLinkClass("/dashboard")}
                        >
                            Dashboard
                        </button>
                        {canView(['RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN']) && (
                            <button
                                onClick={() => navigate("/clients")}
                                className={navLinkClass("/clients")}
                            >
                                Client Search
                            </button>
                        )}
                        {canView(['RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN']) && (
                            <button
                                onClick={() => navigate("/patients")}
                                className={navLinkClass("/patients")}
                            >
                                Patient Search
                            </button>
                        )}
                        {canView(['RECEPTIONIST', 'ADMIN', 'TECHNICIAN']) && (
                            <button
                                onClick={() => navigate("/checkin")}
                                className={navLinkClass("/checkin")}
                            >
                                Patient Check-in
                            </button>
                        )}
                        {canView(['VETERINARIAN', 'ADMIN','TECHNICIAN']) && (
                            <button
                                onClick={() => navigate("/pharmacy")}
                                className={navLinkClass("/pharmacy")}
                            >
                                Pharmacy
                            </button>
                        )}
                        {canView(['VETERINARIAN', 'ADMIN', 'TECHNICIAN']) && (
                            <button
                                onClick={() => { navigate("/procedures"); setIsMobileMenuOpen(false); }}
                                className={navLinkClass("/procedures")}
                            >
                                Procedures
                            </button>
                        )}
                        {canView(['VETERINARIAN', 'ADMIN', 'TECHNICIAN', 'OFFICE_MANAGER', 'RECEPTIONIST']) && (
                            <button
                                onClick={() => { navigate("/billing"); setIsMobileMenuOpen(false); }}
                                className={navLinkClass("/billing")}
                            >
                                Billing
                            </button>
                        )}
                        {canView(['VETERINARIAN', 'ADMIN', 'TECHNICIAN', 'OFFICE_MANAGER', 'RECEPTIONIST']) && (
                            <button
                                onClick={() => { navigate("/scheduling"); setIsMobileMenuOpen(false); }}
                                className={navLinkClass("/scheduling")}
                            >
                                Scheduling
                            </button>
                        )}
                        <button
                            onClick={handleSignOut}
                            className="bg-brick hover:bg-brick text-white px-4 py-2 rounded-md text-sm font-medium ml-4"
                        >
                            Sign Out
                        </button>
                    </div>
                    {/* Mobile menu button */}
                    <div className="md:hidden">
                        <button onClick={toggleMobileMenu} className="hover:opacity-75 focus:outline-none">
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <div className="md:hidden">
                        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-paleOregano border-t">
                            <button
                                onClick={() => { navigate("/dashboard"); setIsMobileMenuOpen(false); }}
                                className={mobileNavLinkClass("/dashboard")}
                            >
                                Dashboard
                            </button>
                            {canView(['RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN']) && (
                                <button
                                    onClick={() => { navigate("/clients"); setIsMobileMenuOpen(false); }}
                                    className={mobileNavLinkClass("/clients")}
                                >
                                    Client Search
                                </button>
                            )}
                            {canView(['RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN']) && (
                                <button
                                    onClick={() => { navigate("/patients"); setIsMobileMenuOpen(false); }}
                                    className={mobileNavLinkClass("/patients")}
                                >
                                    Patient Search
                                </button>
                            )}
                            {canView(['RECEPTIONIST', 'ADMIN', 'TECHNICIAN']) && (
                                <button
                                    onClick={() => { navigate("/checkin"); setIsMobileMenuOpen(false); }}
                                    className={mobileNavLinkClass("/checkin")}
                                >
                                    Patient Check-in
                                </button>
                            )}
                            {canView(['VETERINARIAN', 'ADMIN', 'TECHNICIAN']) && (
                                <button
                                    onClick={() => { navigate("/pharmacy"); setIsMobileMenuOpen(false); }}
                                    className={mobileNavLinkClass("/pharmacy")}
                                >
                                    Pharmacy
                                </button>
                            )}
                            {canView(['VETERINARIAN', 'ADMIN', 'TECHNICIAN']) && (
                                <button
                                    onClick={() => { navigate("/procedures"); setIsMobileMenuOpen(false); }}
                                    className={mobileNavLinkClass("/procedures")}
                                >
                                    Procedures
                                </button>
                            )}
                            {canView(['VETERINARIAN', 'ADMIN', 'TECHNICIAN', 'RECEPTIONIST', 'OFFICE_MANAGER']) && (
                                <button
                                    onClick={() => { navigate("/billing"); setIsMobileMenuOpen(false); }}
                                    className={mobileNavLinkClass("/billing")}
                                >
                                    Billing
                                </button>
                            )}
                            {canView(['VETERINARIAN', 'ADMIN', 'TECHNICIAN', 'RECEPTIONIST', 'OFFICE_MANAGER']) && (
                                <button
                                    onClick={() => { navigate("/scheduling"); setIsMobileMenuOpen(false); }}
                                    className={mobileNavLinkClass("/scheduling")}
                                >
                                    Scheduling
                                </button>
                            )}
                            <button
                                onClick={() => { handleSignOut(); setIsMobileMenuOpen(false); }}
                                className="block bg-brick hover:opacity-75 text-white px-3 py-2 rounded-md text-base font-medium w-full text-left"
                            >
                                Sign Out
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar