export default function Navbar() {
  return (
    <div className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-[#DEE3E9]">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between px-8 py-4">
        <h1 className="text-[18px] font-medium text-[#1C2B33]">
          EZE English
        </h1>

        <div className="hidden md:flex gap-8 text-[16px] font-medium text-[#1C2B33]">
          <a href="#">Courses</a>
          <a href="#">Practice</a>
          <a href="#">About</a>
        </div>

        <button className="bg-[#0064E0] text-white px-6 py-2 rounded-full text-[14px] hover:bg-[#0143B5] transition">
          Get Started
        </button>
      </div>
    </div>
  );
}