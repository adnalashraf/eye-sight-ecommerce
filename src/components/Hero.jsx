
import { Link } from "react-router-dom";

function Hero() {
  return (
    <section
      className="relative min-h-[650px] md:min-h-[720px] flex items-center overflow-hidden"
      style={{
        backgroundColor: "#0F3D33",
        backgroundImage: "url('/images/hero-banner.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      }}
    >
      {/* Dark Overlay for Text Visibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(10,43,36,0.94) 0%, rgba(10,43,36,0.78) 50%, rgba(10,43,36,0.35) 100%)"
        }}
      />

      {/* Hero Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20">

        <div className="max-w-3xl text-center md:text-left">

          <div className="flex items-center justify-center md:justify-start gap-3 mb-6">
            <span
              className="w-10 h-px"
              style={{ backgroundColor: "#C9A961" }}
            />

            <p
              className="uppercase tracking-[0.3em] font-semibold text-xs sm:text-sm"
              style={{ color: "#C9A961" }}
            >
              Discover Your Style
            </p>
          </div>

          <h1
            className="text-4xl sm:text-5xl lg:text-7xl font-serif font-bold leading-tight"
            style={{ color: "#F6F3EA" }}
          >
            See The World

            <span
              className="block mt-2"
              style={{ color: "#C9A961" }}
            >
              In A New Style.
            </span>
          </h1>

          <p
            className="text-base sm:text-lg mt-7 max-w-xl mx-auto md:mx-0 leading-8"
            style={{ color: "#F6F3EA" }}
          >
            Explore premium eyewear designed for comfort,
            confidence and timeless style. Find the perfect
            frames that express your personality.
          </p>

          {/* Shopping Buttons */}
          <div className="mt-9 flex flex-wrap justify-center md:justify-start gap-4">

            <Link
              to="/eyeglasses"
              className="inline-flex items-center justify-center px-8 py-4 rounded-lg font-semibold transition duration-300 shadow-lg hover:-translate-y-1"
              style={{
                backgroundColor: "#C9A961",
                color: "#0A2B24"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#D8BC78";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#C9A961";
              }}
            >
              Shop Eyeglasses →
            </Link>

            <Link
              to="/sunglasses"
              className="inline-flex items-center justify-center px-8 py-4 rounded-lg font-semibold transition duration-300"
              style={{
                color: "#F6F3EA",
                border: "1px solid #C9A961"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#0A2B24";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              Explore Sunglasses
            </Link>

          </div>

          {/* Features */}
          <div className="mt-14 pt-7 flex flex-wrap justify-center md:justify-start gap-8 sm:gap-12 border-t border-white/30">

            <div>
              <p
                className="text-xl font-serif font-bold"
                style={{ color: "#C9A961" }}
              >
                Premium
              </p>
              <p className="text-sm mt-1 text-white">
                Quality Frames
              </p>
            </div>

            <div>
              <p
                className="text-xl font-serif font-bold"
                style={{ color: "#C9A961" }}
              >
                Stylish
              </p>
              <p className="text-sm mt-1 text-white">
                Modern Designs
              </p>
            </div>

            <div>
              <p
                className="text-xl font-serif font-bold"
                style={{ color: "#C9A961" }}
              >
                Comfort
              </p>
              <p className="text-sm mt-1 text-white">
                Everyday Wear
              </p>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}

export default Hero;
