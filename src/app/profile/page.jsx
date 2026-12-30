"use client";

import AddressSection from "@/components/profile/AddressSection";
import ProfileCard from "@/components/profile/ProfileCard";
import { useAuthStore } from "@/store/useAuthStore";
import { Loader } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Page() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);

  if (isLoading)
    return (
      <div className="px-5 py-10 flex justify-center">
        <Loader className="animate-spin" />
      </div>
    );

  if (!isLoading && !user) {
    router.push("/login");
  }

  return (
    <div className="px-5 py-10 flex flex-col gap-4 justify-center">
      <ProfileCard user={user} />
      <AddressSection />
    </div>
  );
}
