import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { useGym } from "../context/GymContext";

function Footer() {
  const { gym } = useGym();

  const brandColor = gym.primaryColor || "#a3e635";

  const phone = String(gym.phone || "").replace(/\D/g, "");

  const whatsappNumber =
    phone.length === 10 ? `91${phone}` : phone;

  const validPhone = /^91[6-9]\d{9}$/.test(whatsappNumber);

  return (
    <footer className="bg-black border-t border-white/10 pt-16 pb-6">

      <div className="max-w-7xl mx-auto px-6">

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10">

          {/* Gym Branding */}

          <div>

            <div className="flex items-center gap-3">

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

              <h2 className="text-xl font-black">
                {gym.name.toUpperCase()}
              </h2>

            </div>

            <p className="text-neutral-400 mt-5 leading-relaxed">
              Build strength, stay consistent and become
              the strongest version of yourself.
            </p>

          </div>

          {/* Quick Links */}

          <div>

            <h3 className="font-bold text-lg mb-5">
              Quick Links
            </h3>

            <div className="flex flex-col gap-3 text-neutral-400">

              {[
                "Home",
                "About",
                "Facilities",
                "Membership",
                "Gallery",
                "Contact",
              ].map((link) => (

                <a
                  key={link}
                  href={`#${link.toLowerCase()}`}
                  className="hover:text-white transition"
                >
                  {link}
                </a>

              ))}

              <a
                href="/member/login"
                className="hover:text-white transition"
              >
                Member Login
              </a>

            </div>

          </div>

          {/* Contact Information */}

          <div>

            <h3 className="font-bold text-lg mb-5">
              Contact Information
            </h3>

            <div className="space-y-4 text-neutral-400 text-sm">

              <div className="flex gap-3">

                <MapPin
                  size={18}
                  style={{ color: brandColor }}
                  className="shrink-0"
                />

                <span>{gym.address}</span>

              </div>

              {validPhone && (

                <a
                  href={`tel:+${whatsappNumber}`}
                  className="flex gap-3 hover:text-white"
                >

                  <Phone
                    size={18}
                    style={{ color: brandColor }}
                    className="shrink-0"
                  />

                  +91 {whatsappNumber.slice(2)}

                </a>

              )}

              <a
                href={`mailto:${gym.email}`}
                className="flex gap-3 break-all hover:text-white"
              >

                <Mail
                  size={18}
                  style={{ color: brandColor }}
                  className="shrink-0"
                />

                {gym.email}

              </a>

              {validPhone && (

                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex gap-3 hover:text-white"
                >

                  <MessageCircle
                    size={18}
                    style={{ color: brandColor }}
                    className="shrink-0"
                  />

                  Contact on WhatsApp

                </a>

              )}

            </div>

          </div>

        </div>

        {/* Copyright */}

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col md:flex-row justify-between gap-4 text-neutral-500 text-sm">

          <p>
            © {new Date().getFullYear()} {gym.name}.
            All rights reserved.
          </p>

          <p>
            Powered by{" "}
            <span style={{ color: brandColor }}>
              GymOS
            </span>
          </p>

        </div>

      </div>

    </footer>
  );
}

export default Footer;