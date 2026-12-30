import { getInitials } from "@/utils/getInitials";

export default function Avatar({ name }) {
  return (
    <div className="avatar avatar-placeholder cursor-pointer">
      <div className="bg-black text-neutral-content w-6 rounded-full flex justify-center items-center">
        <span className="text-sm">{getInitials(name)}</span>
      </div>
    </div>
  );
}
