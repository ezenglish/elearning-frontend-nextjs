export default function Hero() {
  return (
    <div className="bg-[#1C1E21] text-white py-[80px]">
      <div className="max-w-[1440px] mx-auto px-8 grid md:grid-cols-2 gap-12 items-center">
        
        <div>
          <h1 className="text-[48px] md:text-[64px] font-medium leading-tight mb-6">
            Learn English<br />Like Never Before
          </h1>

          <p className="text-[#5D6C7B] text-[18px] mb-8 max-w-lg">
            Interactive courses, real conversations, and AI-powered learning.
          </p>

          <button className="bg-[#0064E0] px-8 py-3 rounded-full text-[14px] hover:scale-105 transition">
            Start Learning
          </button>
        </div>

        <div className="rounded-[24px] overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1584697964403-1e4f1e92f7c9"
            className="w-full h-[400px] object-cover"
          />
        </div>
      </div>
    </div>
  );
}