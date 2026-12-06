import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

function Hero() {
  return (
    <section
      id="home"
      className="relative min-h-[85vh] flex items-center bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1600&q=85')",
      }}
    >

      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/20" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full py-20">

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >

          <p className="text-lime-400 text-sm font-semibold tracking-widest mb-6">
            YOUR FITNESS JOURNEY STARTS HERE
          </p>

          <h2 className="text-5xl md:text-8xl font-black text-white leading-none">
            BUILD YOUR
            <br />
            STRONGEST
            <br />
            <span className="text-lime-400">SELF.</span>
          </h2>

          <p className="text-neutral-300 max-w-lg mt-6 text-lg leading-relaxed">
            Train with purpose. Push your limits. Become a
            stronger version of yourself at Optimum Health Gym.
          </p>

          <div className="flex flex-wrap gap-4 mt-8">

            <a
              href="#membership"
              className="bg-lime-400 text-black font-bold px-7 py-4 flex items-center gap-2 hover:bg-lime-300 transition"
            >
              Explore Plans
              <ArrowUpRight size={20} />
            </a>

            <a
              href="#enquiry"
              className="border border-white/50 text-white font-semibold px-7 py-4 hover:bg-white hover:text-black transition"
            >
              Join Now
            </a>

          </div>

        </motion.div>

      </div>
    </section>
  );
}

export default Hero;