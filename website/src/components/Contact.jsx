import { useState } from "react";

import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Navigation,
  ExternalLink,
} from "lucide-react";

import { useGym } from "../context/GymContext";

function Contact() {
  const { gym } = useGym();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    goal: "",
    message: "",
  });

  const phone = String(gym.phone || "").replace(/\D/g, "");

  const whatsappNumber =
    phone.length === 10 ? `91${phone}` : phone;

  const validPhone = /^91[6-9]\d{9}$/.test(whatsappNumber);

  const brandColor = gym.primaryColor || "#a3e635";

  const mapQuery = encodeURIComponent(
    `${gym.name}, ${gym.address}`
  );

  const mapUrl =
    `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  const directionsUrl =
    `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`;

  function handleChange(e) {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!validPhone) {
      alert("Gym contact number is currently unavailable.");
      return;
    }

    const message = `
Hello ${gym.name}!

I would like to enquire about membership.

Name: ${form.name}
Phone: ${form.phone}
Fitness Goal: ${form.goal}
Message: ${form.message}
    `;

    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message.trim())}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <section id="contact" className="bg-neutral-950 py-24">

      <div className="max-w-7xl mx-auto px-6">

        <p
          style={{ color: brandColor }}
          className="text-sm tracking-widest"
        >
          GET IN TOUCH
        </p>

        <h2 className="text-4xl md:text-5xl font-black mt-4 mb-12">

          YOUR JOURNEY

          <span style={{ color: brandColor }}>
            {" "}STARTS HERE.
          </span>

        </h2>

        <div className="grid lg:grid-cols-2 gap-12">

          {/* Contact Information */}

          <div className="space-y-8">

            {/* Address */}

            <div className="flex items-start gap-4">

              <MapPin
                style={{ color: brandColor }}
                className="shrink-0"
              />

              <div>

                <h3 className="font-bold text-lg">
                  Visit Our Gym
                </h3>

                <p className="text-neutral-400 mt-2">
                  {gym.address}
                </p>

              </div>

            </div>

            {/* Phone */}

            <div className="flex items-start gap-4">

              <Phone
                style={{ color: brandColor }}
                className="shrink-0"
              />

              <div>

                <h3 className="font-bold text-lg">
                  Call Us
                </h3>

                {validPhone ? (

                  <a
                    href={`tel:+${whatsappNumber}`}
                    className="text-neutral-400 hover:text-white"
                  >
                    +91 {whatsappNumber.slice(2)}
                  </a>

                ) : (

                  <p className="text-neutral-400">
                    Contact number unavailable
                  </p>

                )}

              </div>

            </div>

            {/* Email */}

            <div className="flex items-start gap-4">

              <Mail
                style={{ color: brandColor }}
                className="shrink-0"
              />

              <div>

                <h3 className="font-bold text-lg">
                  Email Us
                </h3>

                <a
                  href={`mailto:${gym.email}`}
                  className="text-neutral-400 break-all hover:text-white"
                >
                  {gym.email}
                </a>

              </div>

            </div>

            {/* Google Maps */}

            <div className="overflow-hidden rounded-xl
            border border-white/10 bg-neutral-900">

              <iframe
                title={`${gym.name} location`}
                src={`https://maps.google.com/maps?q=${mapQuery}&t=m&z=16&output=embed`}
                className="w-full h-72 border-0"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />

              {/* Map Information */}

              <div className="p-4 space-y-4">

                <div className="flex items-start gap-3">

                  <MapPin
                    size={20}
                    style={{ color: brandColor }}
                    className="shrink-0 mt-1"
                  />

                  <div>

                    <h3 className="font-semibold">
                      {gym.name}
                    </h3>

                    <p className="text-neutral-400 text-sm mt-1">
                      {gym.address}
                    </p>

                  </div>

                </div>

                {/* Map Actions */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ backgroundColor: brandColor }}
                    className="flex items-center justify-center gap-2
                    text-black font-bold text-sm py-3 px-4
                    rounded-lg hover:opacity-90 transition"
                  >

                    <Navigation size={17} />

                    Get Directions

                  </a>

                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2
                    border border-white/10 text-white
                    text-sm py-3 px-4 rounded-lg
                    hover:bg-white/5 transition"
                  >

                    <ExternalLink size={17} />

                    Open in Maps

                  </a>

                </div>

              </div>

            </div>

          </div>

          {/* Enquiry Form */}

          <form
            onSubmit={handleSubmit}
            className="bg-neutral-900 border border-white/10
            p-6 md:p-8 space-y-5 h-fit rounded-xl"
          >

            <h3 className="text-2xl font-bold">
              Membership Enquiry
            </h3>

            <p className="text-neutral-400 text-sm">
              Tell us about yourself and your fitness goals.
            </p>

            {/* Name */}

            <div>

              <label
                htmlFor="contact-name"
                className="block text-sm mb-2"
              >
                Full Name
              </label>

              <input
                id="contact-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                maxLength={100}
                placeholder="Enter your name"
                className="w-full bg-neutral-950 border
                border-white/10 p-3 outline-none
                focus:border-neutral-500 rounded-md"
              />

            </div>

            {/* Phone Number */}

            <div>

              <label
                htmlFor="contact-phone"
                className="block text-sm mb-2"
              >
                Phone Number
              </label>

              <input
                id="contact-phone"
                name="phone"
                type="tel"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                value={form.phone}
                onChange={handleChange}
                required
                placeholder="Enter 10-digit mobile number"
                className="w-full bg-neutral-950 border
                border-white/10 p-3 outline-none
                focus:border-neutral-500 rounded-md"
              />

            </div>

            {/* Fitness Goal */}

            <div>

              <label
                htmlFor="contact-goal"
                className="block text-sm mb-2"
              >
                Fitness Goal
              </label>

              <select
                id="contact-goal"
                name="goal"
                value={form.goal}
                onChange={handleChange}
                required
                className="w-full bg-neutral-950 border
                border-white/10 p-3 outline-none
                focus:border-neutral-500 rounded-md"
              >

                <option value="">Select your goal</option>
                <option>Weight Loss</option>
                <option>Muscle Building</option>
                <option>Strength Training</option>
                <option>General Fitness</option>
                <option>Personal Training</option>

              </select>

            </div>

            {/* Message */}

            <div>

              <label
                htmlFor="contact-message"
                className="block text-sm mb-2"
              >
                Additional Message
              </label>

              <textarea
                id="contact-message"
                name="message"
                value={form.message}
                onChange={handleChange}
                rows={4}
                maxLength={1000}
                placeholder="Any questions?"
                className="w-full bg-neutral-950 border
                border-white/10 p-3 outline-none
                focus:border-neutral-500 resize-none rounded-md"
              />

            </div>

            {/* WhatsApp Button */}

            <button
              type="submit"
              disabled={!validPhone}
              style={{ backgroundColor: brandColor }}
              className="w-full text-black font-bold py-4
              flex items-center justify-center gap-3
              hover:opacity-90 transition cursor-pointer
              disabled:opacity-50 rounded-lg"
            >

              <MessageCircle size={20} />

              Enquire on WhatsApp

            </button>

          </form>

        </div>

      </div>

    </section>
  );
}

export default Contact;