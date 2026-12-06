import { Menu } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function Header({ onMenuClick }) {
  const { user } = useAuth();

  const initials = user?.name
    ?.split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 h-20 bg-neutral-950/95
    backdrop-blur border-b border-white/10
    px-5 md:px-8 flex items-center justify-between">

      <div className="flex items-center gap-4">

        <button
          onClick={onMenuClick}
          className="lg:hidden text-neutral-300"
          aria-label="Open sidebar"
        >
          <Menu size={25} />
        </button>

        <div>
          <h2 className="font-semibold">
            Management Console
          </h2>

          <p className="text-xs text-neutral-500 mt-1">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

      </div>

      <div className="flex items-center gap-3">

        <div className="hidden sm:block text-right">
          <p className="text-sm font-medium">
            {user?.name}
          </p>

          <p className="text-xs text-neutral-500 capitalize">
            {user?.role?.replaceAll("_", " ")}
          </p>
        </div>

        <div className="w-10 h-10 rounded-full
        bg-lime-400 text-black font-bold
        flex items-center justify-center">
          {initials || "U"}
        </div>

      </div>
    </header>
  );
}

export default Header;