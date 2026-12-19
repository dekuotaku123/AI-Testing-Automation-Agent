"use client";

import { UserDetailContext } from "@/context/UserDetailContext";
import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";

/** Reloads the user whenever Clerk's signed-in user changes (sign-in and sign-out happen without a full page load). */
function ClerkUserSync({ onChange }: { onChange: () => void }) {
  const { isLoaded, userId } = useAuth();
  useEffect(() => {
    if (isLoaded) onChange();
  }, [isLoaded, userId, onChange]);
  return null;
}

function Provider({
  children,
  clerkEnabled = false,
}: Readonly<{ children: React.ReactNode; clerkEnabled?: boolean }>) {
  const [userDetail, setUserDetail] = useState<any>();

  const refreshUser = useCallback(async () => {
    try {
      const result = await axios.post("/api/users", {});
      setUserDetail(result.data?.user);
    } catch {
      // Signed out (401) or the database is not configured yet.
      setUserDetail(undefined);
    }
  }, []);

  useEffect(() => {
    if (!clerkEnabled) refreshUser();
  }, [clerkEnabled, refreshUser]);

  return (
    <UserDetailContext.Provider value={{ userDetail, setUserDetail, refreshUser }}>
      {clerkEnabled && <ClerkUserSync onChange={refreshUser} />}
      {children}
    </UserDetailContext.Provider>
  );
}

export default Provider;
