"use client";

import { UserDetailContext } from "@/context/UserDetailContext";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";

function Provider({ children }: Readonly<{ children: React.ReactNode }>) {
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
    refreshUser();
  }, [refreshUser]);

  return (
    <UserDetailContext.Provider value={{ userDetail, setUserDetail, refreshUser }}>
      {children}
    </UserDetailContext.Provider>
  );
}

export default Provider;
