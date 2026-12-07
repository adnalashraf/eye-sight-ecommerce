
import { Link } from "react-router-dom";

function Hero() {
  return (
    <section className="bg-blue-50 overflow-hidden">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="min-h-[500px] md:min-h-[580px] flex flex-col md:flex-row items-center justify-between gap-10 py-12 md:py-16">

          {/* Hero Content */}

          <div className="w-full md:w-1/2 text-center md:text-left">

            <p className="text-blue-600 uppercase tracking-[3px] font-semibold text-xs sm:text-sm mb-5">
              Discover Your Style
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
              See The World
              <span className="block text-blue-600">
                In A New Style.
              </span>
            </h1>

            <p className="text-gray-600 text-base sm:text-lg mt-6 max-w-lg mx-auto md:mx-0 leading-8">
              Explore premium eyewear designed for comfort,
              confidence and timeless style. Find the perfect
              frames that express your personality.
            </p>

            <div className="mt-8 flex justify-center md:justify-start">

              <Link
                to="/eyeglasses"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-lg transition duration-300 shadow-md hover:shadow-lg"
              >
                Shop Now →
              </Link>

            </div>

            {/* Features */}

            <div className="mt-10 flex flex-wrap justify-center md:justify-start gap-6 sm:gap-8">

              <div>
                <p className="text-xl font-bold text-gray-900">
                  Premium
                </p>
                <p className="text-sm text-gray-500">
                  Quality Frames
                </p>
              </div>

              <div>
                <p className="text-xl font-bold text-gray-900">
                  Stylish
                </p>
                <p className="text-sm text-gray-500">
                  Modern Designs
                </p>
              </div>

              <div>
                <p className="text-xl font-bold text-gray-900">
                  Comfort
                </p>
                <p className="text-sm text-gray-500">
                  Everyday Wear
                </p>
              </div>

            </div>

          </div>

          {/* Hero Image */}

          <div className="w-full md:w-1/2 flex justify-center">

            <div className="w-full max-w-[550px]">

              <img
                src="https://placehold.co/550x400/e0edff/2563eb?text=Premium+Eyewear"
                alt="Premium Eye Sight eyewear collection"
                className="w-full h-auto object-cover rounded-2xl shadow-xl"
              />

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}

export default Hero;
