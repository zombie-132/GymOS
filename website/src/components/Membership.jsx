import { useState } from "react";
import { Check, X, ArrowUpRight } from "lucide-react";

const durations = [
  { months: 1, name: "Monthly" },
  { months: 3, name: "Quarterly" },
  { months: 6, name: "Half-Yearly" },
  { months: 12, name: "Annual" },
];

const features = [
  "Weight Training",
  "Cardio",
  "Personal Trainer",
  "Diet Guidance",
];

const packages = [
  {
    id: 1,
    name: "Basic Strength",
    description: "Focus on strength and muscle building.",
    features: [true, false, false, false],
  },
  {
    id: 2,
    name: "Strength + Cardio",
    description: "Build strength and improve endurance.",
    features: [true, true, false, false],
  },
  {
    id: 3,
    name: "Personal Training",
    description: "Train with personalized guidance.",
    features: [true, true, true, false],
  },
  {
    id: 4,
    name: "Training + Diet",
    description: "Combine workouts with nutrition guidance.",
    features: [true, true, false, true],
  },
  {
    id: 5,
    name: "Complete Fitness",
    description: "A complete training and nutrition package.",
    features: [true, true, true, true],
  },
];

function Membership() {
  const [duration, setDuration] = useState(1);
  const [selectedPackage, setSelectedPackage] = useState(1);

  const currentPackage = packages.find(
    (plan) => plan.id === selectedPackage
  );

  const message = `Hello Optimum Health Gym!

I am interested in the following membership:

Package: ${currentPackage.name}
Duration: ${duration} month(s)

Please share the pricing and other details.`;

  const whatsappLink =
    `https://wa.me/919584098143?text=${encodeURIComponent(message)}`;

  return (
    <section
      id="membership"
      className="bg-neutral-950 py-24"
    >
      <div className="max-w-7xl mx-auto px-6">

        {/* Section Heading */}

        <div className="text-center mb-12">
          <p className="text-lime-400 text-sm tracking-widest">
            MEMBERSHIP
          </p>

          <h2 className="text-4xl md:text-5xl font-black mt-4">
            BUILD YOUR{" "}
            <span className="text-lime-400">
              MEMBERSHIP.
            </span>
          </h2>

          <p className="text-neutral-400 mt-4">
            Choose a plan that matches your fitness goals.
          </p>
        </div>

        {/* Duration Selection */}

        <h3 className="text-xl font-bold mb-5">
          01. Select Membership Duration
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">

          {durations.map((item) => (
            <button
              key={item.months}
              onClick={() => setDuration(item.months)}
              aria-pressed={duration === item.months}
              className={`p-5 border cursor-pointer transition ${
                duration === item.months
                  ? "bg-lime-400 text-black border-lime-400"
                  : "bg-neutral-900 border-white/10 hover:border-lime-400"
              }`}
            >
              <p className="text-3xl font-black">
                {item.months}
              </p>

              <p className="text-sm mt-1">
                {item.months === 1 ? "Month" : "Months"}
              </p>

              <p className="font-semibold mt-2">
                {item.name}
              </p>
            </button>
          ))}

        </div>

        {/* Package Selection */}

        <h3 className="text-xl font-bold mb-5">
          02. Select Training Package
        </h3>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">

          {packages.map((plan) => (
            <button
              key={plan.id}
              onClick={() => setSelectedPackage(plan.id)}
              aria-pressed={selectedPackage === plan.id}
              className={`text-left p-7 border cursor-pointer transition ${
                selectedPackage === plan.id
                  ? "border-lime-400 bg-lime-400/5"
                  : "border-white/10 bg-neutral-900 hover:border-neutral-500"
              }`}
            >

              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold">
                  {plan.name}
                </h3>

                {selectedPackage === plan.id && (
                  <Check className="text-lime-400" />
                )}
              </div>

              <p className="text-neutral-400 text-sm mt-3 mb-6">
                {plan.description}
              </p>

              <div className="space-y-4">

                {features.map((feature, index) => (
                  <div
                    key={feature}
                    className="flex items-center gap-3"
                  >
                    {plan.features[index] ? (
                      <Check
                        size={18}
                        className="text-lime-400"
                      />
                    ) : (
                      <X
                        size={18}
                        className="text-neutral-600"
                      />
                    )}

                    <span
                      className={
                        plan.features[index]
                          ? "text-neutral-200"
                          : "text-neutral-500"
                      }
                    >
                      {feature}
                    </span>
                  </div>
                ))}

              </div>

            </button>
          ))}

        </div>

        {/* Membership Summary */}

        <div className="mt-10 border border-lime-400 bg-neutral-900 p-8 flex flex-col md:flex-row items-center justify-between gap-6">

          <div>
            <p className="text-lime-400 text-xs tracking-widest">
              YOUR SELECTED MEMBERSHIP
            </p>

            <h3 className="text-2xl font-bold mt-3">
              {currentPackage.name}
            </h3>

            <p className="text-neutral-400 mt-2">
              {duration} {duration === 1 ? "Month" : "Months"}
              {" "}Membership
            </p>
          </div>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-lime-400 text-black px-7 py-4 font-bold flex items-center justify-center gap-2 hover:bg-lime-300 transition"
          >
            Enquire on WhatsApp
            <ArrowUpRight size={20} />
          </a>

        </div>

      </div>
    </section>
  );
}

export default Membership;