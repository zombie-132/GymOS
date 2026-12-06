import { ArrowUpRight } from "lucide-react";

function About() {
  return (
    <section id="about" className="bg-neutral-950 py-24">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">

        <img
          src="https://images.unsplash.com/photo-1534258936925-c58bed479fcb?w=1000&q=85"
          alt="Gym training area"
          className="w-full h-[420px] object-cover"
          loading="lazy"
        />

        <div>
          <p className="text-lime-400 tracking-widest text-sm font-semibold mb-4">
            ABOUT US
          </p>

          <h2 className="text-4xl md:text-5xl font-black text-white">
            MORE THAN
            <br />
            JUST A <span className="text-lime-400">GYM.</span>
          </h2>

          <p className="text-neutral-400 mt-6 leading-relaxed">
            At Optimum Health Gym, fitness is about building
            strength, confidence and consistency. Whether you
            are starting your journey or pushing your limits,
            we believe every workout counts.
          </p>

          <p className="text-neutral-400 mt-4 leading-relaxed">
            Take the first step towards a healthier and
            stronger lifestyle with us in Bhawarkua, Indore.
          </p>

          <a
            href="#contact"
            className="inline-flex items-center gap-2 text-lime-400 font-semibold mt-8"
          >
            Visit Our Gym <ArrowUpRight size={18} />
          </a>
        </div>

      </div>
    </section>
  );
}

export default About;