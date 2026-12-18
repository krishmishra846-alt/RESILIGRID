export function EnergyFlowLegend() {
  return (
    <div className="flex flex-wrap items-center gap-3.5 text-xs font-semibold text-[#172B4D]">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#E9A326]" />
        Solar
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#16A477]" />
        Battery
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#3478C8]" />
        Grid
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#D94C4C]" />
        Outage / Shortfall
      </span>
    </div>
  );
}
