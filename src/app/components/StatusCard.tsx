import { FC } from "react";
import {
  HiOutlineShieldCheck,
  HiOutlineBeaker,
  HiOutlineViewfinderCircle,
} from "react-icons/hi2";

interface StatusCardProps {
  type: "igd" | "lab" | "rad";
  title: string;
  subtitle: string;
  time: string;
}

const StatusCard: FC<StatusCardProps> = ({ type, title, subtitle, time }) => {
  const renderIcon = () => {
    switch (type) {
      case "igd":
        return <HiOutlineShieldCheck className="h-5 w-5" />;
      case "lab":
        return <HiOutlineBeaker className="h-5 w-5" />;
      case "rad":
        return <HiOutlineViewfinderCircle className="h-5 w-5" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex items-start gap-3 py-4 first:pt-1 last:pb-1">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cusblue/10 text-cusblue">
        {renderIcon()}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          <p className="shrink-0 text-xs font-semibold tabular-nums text-gray-500">{time}</p>
        </div>
        <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>
      </div>
    </div>
  );
};

export default StatusCard;
