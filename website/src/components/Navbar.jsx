import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useGym } from "../context/GymContext";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { gym } = useGym();

  const links = [
    { name: "Home", href: "#home" },
    { name: "About", href: "#about" },
    { name: "Facilities", href: "#facilities" },
    { name: "Membership", href: "#membership" },
    { name: "Gallery", href: "#gallery" },
    { name: "Contact", href: "#contact" },
    { name: "Member Login", href: "/member/login" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-neutral-950 border-b border-white/10">

      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">

        {/* Gym Logo */}

        <a href="#home" className="flex items-center gap-3 shrink-0">

          <img
            src={gym.logo || "/optimum-logo.png"}
            alt={gym.name}
            className="w-14 h-14 rounded-full object-contain"
            onError={(e) => {
              if (!e.currentTarget.src.endsWith("/optimum-logo.png")) {
                e.currentTarget.src = "/optimum-logo.png";
              }
            }}
          />

          <div>
            <h1 className="text-white font-black text-lg max-w-44 leading-tight">
              {gym.name.toUpperCase()}
            </h1>
          </div>

        </a>

        {/* Desktop Navigation */}

        <div className="hidden xl:flex items-center gap-6">

          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-sm text-neutral-300 hover:text-white transition-colors whitespace-nowrap"
            >
              {link.name}
            </a>
          ))}

        </div>

        {/* Desktop Join Now */}

        <a
          href="#enquiry"
          style={{
            backgroundColor: gym.primaryColor,
          }}
          className="hidden xl:block text-black font-bold px-6 py-3 hover:opacity-90 transition whitespace-nowrap"
        >
          Join Now
        </a>

        {/* Mobile Menu Button */}

        <button
          className="xl:hidden text-white"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle navigation"
          aria-expanded={isOpen}
        >
          {isOpen ? <X /> : <Menu />}
        </button>

      </div>

      {/* Mobile Navigation */}

      {isOpen && (
        <div className="xl:hidden px-6 pb-6 flex flex-col gap-5">

          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="text-neutral-300 hover:text-white"
            >
              {link.name}
            </a>
          ))}

          <a
            href="#enquiry"
            onClick={() => setIsOpen(false)}
            style={{
              backgroundColor: gym.primaryColor,
            }}
            className="text-black font-bold px-6 py-3 text-center hover:opacity-90 transition"
          >
            Join Now
          </a>

        </div>
      )}

    </nav>
  );
}

export default Navbar;