import { NavLink } from "react-router-dom";
import { Wallet, Home, History } from "lucide-react";

function Header() {
  const navItems = [
    { name: "Home", path: "/", icon: Home },
    { name: "History", path: "/history", icon: History },
  ];

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <Wallet size={22} className="text-[#2d5636]" />
        <span className="font-bold text-[#1b2b20]">Tracker</span>
      </div>

      {/* Navigation */}
      <nav className="flex items-center gap-2">
        {navItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                isActive
                  ? "bg-[#e7efe6] text-[#2d5636] font-semibold"
                  : "text-gray-500 hover:bg-gray-100"
              }`
            }
          >
            <Icon size={18} />
            {name}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

export default Header;
