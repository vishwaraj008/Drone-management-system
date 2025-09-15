import { useNavigate } from "react-router-dom";

export function Navbar() {
  const navigate = useNavigate();

  function handleLogout() {
    // Clear auth token
    localStorage.removeItem("token");

    // Redirect to signin
    navigate("/signin");

    // Force reload so auth state updates everywhere
    window.location.reload();
  }

  return (
    <nav className="flex items-center justify-between bg-white dark:bg-gray-900 shadow px-6 py-3">
      {/* Left side - App Name */}
      <h1 className="text-xl font-bold text-gray-800 dark:text-white">
        Drone Survey System
      </h1>

      {/* Right side - User actions */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-md bg-red-600 text-white font-medium hover:bg-red-700 transition-colors"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
