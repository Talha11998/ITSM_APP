import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Layout = () => {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen bg-gray-100">
      
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md p-4">
        <h2 className="text-xl font-bold mb-6">ITSM</h2>

        <nav className="space-y-3">
          <Link to="/dashboard" className="block hover:text-blue-600">
            Dashboard
          </Link>

          <Link to="/tickets" className="block hover:text-blue-600">
            Tickets
          </Link>

          {user?.role === "admin" && (
            <Link to="/admin/categories" className="block hover:text-blue-600">
              Categories
            </Link>
          )}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        
        {/* Navbar */}
        <header className="bg-white shadow p-4 flex justify-between">
          <h1 className="font-semibold">ITSM Platform</h1>

          <div>
            <span className="text-sm text-gray-600">
              {user?.name} ({user?.role})
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;