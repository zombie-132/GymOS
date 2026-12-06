import { useState } from "react";
import { X, Expand } from "lucide-react";

const images = [
  {
    src: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=900&q=85",
    title: "Training Floor",
  },
  {
    src: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?w=900&q=85",
    title: "Strength Training",
  },
  {
    src: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=900&q=85",
    title: "Personal Training",
  },
  {
    src: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=900&q=85",
    title: "Fitness Equipment",
  },
];

function Gallery() {
  const [selectedImage, setSelectedImage] = useState(null);

  return (
    <section id="gallery" className="bg-neutral-900 py-24">
      <div className="max-w-7xl mx-auto px-6">

        <p className="text-lime-400 text-sm tracking-widest">
          INSIDE THE GYM
        </p>

        <h2 className="text-4xl md:text-5xl font-black mt-4 mb-10">
          YOUR SPACE.
          <span className="text-lime-400"> YOUR STRENGTH.</span>
        </h2>

        <div className="grid sm:grid-cols-2 gap-5">
          {images.map((image) => (
            <button
              key={image.title}
              onClick={() => setSelectedImage(image)}
              className="relative group overflow-hidden cursor-pointer text-left"
            >
              <img
                src={image.src}
                alt={image.title}
                loading="lazy"
                className="w-full h-72 object-cover group-hover:scale-105 transition duration-500"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />

              <div className="absolute bottom-5 left-5 right-5 flex justify-between items-center">
                <h3 className="text-xl font-bold">
                  {image.title}
                </h3>

                <Expand size={22} className="text-lime-400" />
              </div>
            </button>
          ))}
        </div>

        <p className="text-neutral-500 text-xs mt-4">
          Illustrative photos for demonstration.
        </p>

      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-6"
          onClick={() => setSelectedImage(null)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setSelectedImage(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image preview"
        >
          <button
            autoFocus
            className="absolute top-6 right-6 text-white"
            onClick={() => setSelectedImage(null)}
            aria-label="Close image"
          >
            <X size={32} />
          </button>

          <img
            src={selectedImage.src}
            alt={selectedImage.title}
            className="max-w-full max-h-[85vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}

export default Gallery;