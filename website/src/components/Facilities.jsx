import { Dumbbell, Activity, Users, Fingerprint } from "lucide-react";

const facilities = [
  {
    icon: Dumbbell,
    title: "Strength Training",
    description: "Build strength and improve your performance.",
  },
  {
    icon: Activity,
    title: "Cardio Training",
    description: "Work towards better endurance and fitness.",
  },
  {
    icon: Users,
    title: "Fitness Guidance",
    description: "Stay focused and work towards your fitness goals.",
  },
  {
    icon: Fingerprint,
    title: "Biometric Attendance",
    description: "Convenient fingerprint-based attendance.",
  },
];

function Facilities() {
  return (
    <section id="facilities" className="bg-neutral-900 py-24">
      <div className="max-w-7xl mx-auto px-6">

        <p className="text-lime-400 text-sm tracking-widest font-semibold">
          OUR FACILITIES
        </p>

        <h2 className="text-4xl md:text-5xl font-black mt-4 mb-12">
          EVERYTHING YOU
          <span className="text-lime-400"> NEED.</span>
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {facilities.map((facility) => {
            const Icon = facility.icon;

            return (
              <div
                key={facility.title}
                className="bg-neutral-950 border border-white/10 p-7 hover:border-lime-400 transition-colors"
              >
                <Icon className="text-lime-400 mb-6" size={36} />

                <h3 className="text-xl font-bold mb-3">
                  {facility.title}
                </h3>

                <p className="text-neutral-400 text-sm leading-relaxed">
                  {facility.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export default Facilities;