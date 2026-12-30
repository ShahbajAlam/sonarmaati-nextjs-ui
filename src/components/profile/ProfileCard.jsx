import { getInitials } from "@/utils/getInitials";
import { UserRound, Mail, Pencil } from "lucide-react";

export default function ProfileCard({ user }) {
  const { name, email } = user;

  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm w-full">
      <div className="card-body px-3">
        <div className="flex items-center gap-4">
          <div className="avatar placeholder">
            <div className="w-16 rounded-full bg-primary text-primary-content">
              <p className="text-2xl font-semibold flex justify-center items-center h-full">
                {getInitials(name)}
              </p>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="card-title">{name}</h2>
            <p className="text-sm text-base-content/60">Account Profile</p>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square"
            aria-label="Edit profile"
          >
            <Pencil size={18} />
          </button>
        </div>

        <div className="divider my-1" />

        <div className="flex items-center gap-3">
          <div className="bg-base-200 rounded-lg p-2">
            <UserRound size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-base-content/50">Full Name</p>
            <p className="font-medium truncate">{name}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-2">
          <div className="bg-base-200 rounded-lg p-2">
            <Mail size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-base-content/50">Email Address</p>
            <p className="font-medium truncate">{email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
