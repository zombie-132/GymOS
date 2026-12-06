import { useState } from "react";

import {
  ArrowRight,
  CheckCircle,
  Dumbbell,
  Phone,
  Clock,
} from "lucide-react";

import api from "../services/api";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  fitnessGoal: "",
  interestedPlan: "",
  duration: "",
  message: "",
};

const inputClass =
  "w-full bg-neutral-900 border border-white/10 rounded-lg px-4 py-3 text-white outline-none focus:border-lime-400 transition-colors";

function EnquirySection() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      await api.post(
        "/public/enquiries",
        {
          ...form,
          duration: form.duration
            ? Number(form.duration)
            : null,
        },
        {
          withCredentials: false,
        }
      );

      setSuccess(true);
      setForm(initialForm);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="enquiry"
      className="bg-neutral-950 text-white py-24 px-5"
    >

      <div className="max-w-7xl mx-auto grid
      lg:grid-cols-2 gap-14 items-start">

        {/* Left Section */}

        <div>

          <p className="text-lime-400 text-sm
          font-semibold tracking-widest mb-5">
            START YOUR FITNESS JOURNEY
          </p>

          <h2 className="text-4xl md:text-6xl
          font-bold leading-tight">

            Your Goals.

            <span className="block text-lime-400">
              Our Commitment.
            </span>

          </h2>

          <p className="text-neutral-400 mt-6
          max-w-lg leading-relaxed">

            Looking for the right gym membership?
            Tell us about your fitness goals and our
            team will help you find a suitable plan.

          </p>

          <div className="space-y-7 mt-10">

            {[
              {
                icon: Dumbbell,
                title: "Personalized Fitness Plans",
                description:
                  "Choose a package that fits your fitness goals.",
              },
              {
                icon: Phone,
                title: "Speak With Our Team",
                description:
                  "Get your questions answered before joining.",
              },
              {
                icon: Clock,
                title: "Flexible Memberships",
                description:
                  "Choose from 1, 3, 6 or 12-month memberships.",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4"
                >

                  <div className="bg-lime-400/10
                  p-4 rounded-xl shrink-0">

                    <Icon
                      size={23}
                      className="text-lime-400"
                    />

                  </div>

                  <div>
                    <h3 className="font-semibold">
                      {item.title}
                    </h3>

                    <p className="text-neutral-400
                    text-sm mt-2">
                      {item.description}
                    </p>
                  </div>

                </div>
              );
            })}

          </div>

        </div>

        {/* Right Section */}

        <div className="bg-neutral-900/50 border
        border-white/10 rounded-2xl p-6 md:p-9">

          {success ? (

            <div className="min-h-[450px] flex
            flex-col items-center justify-center
            text-center gap-5">

              <CheckCircle
                size={65}
                className="text-lime-400"
              />

              <h3 className="text-2xl font-bold">
                Enquiry Received!
              </h3>

              <p className="text-neutral-400
              max-w-sm leading-relaxed">

                Thank you for your interest.
                Our gym team will contact you to discuss
                your membership requirements.

              </p>

              <button
                onClick={() => setSuccess(false)}
                className="bg-lime-400 text-black
                font-bold px-6 py-3 rounded-lg mt-3"
              >
                Submit Another Enquiry
              </button>

            </div>

          ) : (

            <>

              <h3 className="text-2xl font-bold">
                Membership Enquiry
              </h3>

              <p className="text-neutral-400
              text-sm mt-2 mb-7">
                Fill in your details to get started.
              </p>

              {error && (
                <p role="alert"
                  className="text-red-400
                  bg-red-500/10 rounded-lg p-3 mb-5">
                  {error}
                </p>
              )}

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >

                <div className="grid sm:grid-cols-2 gap-4">

                  <div>
                    <label className="block text-sm mb-2">
                      Full Name *
                    </label>

                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className={inputClass}
                      required
                      maxLength={100}
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-2">
                      Mobile Number *
                    </label>

                    <input
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="10-digit mobile"
                      pattern="[6-9][0-9]{9}"
                      maxLength={10}
                      className={inputClass}
                      required
                    />
                  </div>

                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Email Address
                  </label>

                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Your email (optional)"
                    className={inputClass}
                    maxLength={254}
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Fitness Goal
                  </label>

                  <select
                    name="fitnessGoal"
                    value={form.fitnessGoal}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select your goal</option>
                    <option>Weight Loss</option>
                    <option>Muscle Gain</option>
                    <option>General Fitness</option>
                    <option>Strength Training</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Interested Package
                  </label>

                  <select
                    name="interestedPlan"
                    value={form.interestedPlan}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Not decided yet</option>
                    <option>Weight Training</option>
                    <option>Weight Training + Cardio</option>
                    <option>Personal Training</option>
                    <option>Diet Guidance</option>
                    <option>Complete Fitness Package</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Membership Duration
                  </label>

                  <div className="grid grid-cols-4 gap-2">

                    {[1, 3, 6, 12].map((month) => (

                      <button
                        key={month}
                        type="button"
                        aria-pressed={
                          Number(form.duration) === month
                        }
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            duration:
                              Number(prev.duration) === month
                                ? ""
                                : String(month),
                          }))
                        }
                        className={`rounded-lg border
                        py-3 text-sm transition-colors ${
                          Number(form.duration) === month
                            ? "bg-lime-400 text-black border-lime-400 font-bold"
                            : "border-white/10 bg-neutral-900 text-neutral-300"
                        }`}
                      >
                        {month}M
                      </button>

                    ))}

                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Additional Message
                  </label>

                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Anything you would like us to know?"
                    rows={3}
                    maxLength={1000}
                    className={inputClass}
                  />
                </div>

                <p className="text-neutral-500 text-xs
                leading-relaxed">

                  By submitting this form, you agree
                  to be contacted by our gym team
                  regarding your membership enquiry.

                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-lime-400 text-black
                  font-bold py-4 rounded-lg flex
                  items-center justify-center gap-3
                  hover:bg-lime-300 disabled:opacity-50
                  transition-colors"
                >

                  {loading
                    ? "Submitting..."
                    : "Submit Enquiry"}

                  {!loading && <ArrowRight size={20} />}

                </button>

              </form>

            </>

          )}

        </div>

      </div>

    </section>
  );
}

export default EnquirySection;