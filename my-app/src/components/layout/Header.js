import { Bell, ChevronDown, Search } from "lucide-react";

export default function Header() {
  return (
    <header className="topbar">
      <div className="hidden items-center gap-2 text-[13px] text-[#9292a2] sm:flex">
        <span>Workspace</span>
        <span className="text-[#d4d3dd]">/</span>
        <span className="font-medium text-[#55556a]">Overview</span>
      </div>
      <div className="flex items-center gap-3 sm:gap-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg text-[#77788b]" aria-hidden="true">
          <Search size={18} />
        </div>
        <div className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#77788b]" aria-hidden="true">
          <Bell size={18} />
          <span className="absolute right-[8px] top-[7px] h-[6px] w-[6px] rounded-full border border-white bg-violet-500" />
        </div>
        <div className="h-8 w-px bg-[#ececf2]" />
        <div className="flex items-center gap-2.5 text-left">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8defc] text-[12px] font-bold text-[#6046b8]">
            K
          </div>
          <span className="hidden sm:block">
            <span className="block text-[12px] font-semibold text-[#323247]">
              Kreya
            </span>
            <span className="mt-0.5 block text-[10px] text-[#9393a3]">
              Freelancer
            </span>
          </span>
          <ChevronDown className="hidden text-[#9999a8] sm:block" size={14} />
        </div>
      </div>
    </header>
  );
}
