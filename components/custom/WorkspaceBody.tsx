"use client";

import { UserDetailContext } from "@/context/UserDetailContext";
import Image from "next/image";
import { useContext, useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import EmptyWorkspace from "./EmptyWorkspace";
import axios from "axios";
import { useRouter } from "next/navigation";
import RepoDialog from "./RepoDialog";

function WorkspaceBody() {
  const [token, setToken] = useState("");
  const { userDetail } = useContext(UserDetailContext);
  const router = useRouter();

  useEffect(() => {
    GetGithubUserToken();
  }, []);

  useEffect(() => {
    userDetail && GetUserAddedRepoList();
  }, [userDetail]);

  const GetGithubUserToken = async () => {
    const result = await axios.get("/api/github/token");
    console.log("result.data.token", result.data.token);
    setToken(result.data.token);
  };

  const OnAddRep = async () => {
    router.push("/api/github");
  };

  const GetUserAddedRepoList = async () => {
    const result = await axios.get(`/api/user-repo?userId=${userDetail?.id}`);
    console.log("User-added repos:", result.data);
  };

  return (
    <div>
      <div className="flex justify-between items-center">
        <h2 className="text-4xl font-medium">Workspace</h2>
        <h2 className="text-blue-800 bg-blue-100 px-2 rounded-lg">
          Remaining credits: {userDetail?.credits}
        </h2>
      </div>

      <Card className="mt-5 flex flex-row items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-gray-300 hover:shadow-md dark:border-gray-800 dark:bg-gray-950">
        <div className="flex items-center gap-4">
          <Image
            src={"/github.png"}
            alt="GitHub Logo"
            width={40}
            height={40}
            className="rounded-lg"
          />
          <h2 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100">
            Connect Github
          </h2>
        </div>

        <div>
          {!token ? (
            <Button
              onClick={OnAddRep}
              className="rounded-lg px-4 font-medium transition-all duration-200 hover:shadow-sm"
            >
              SetUp
            </Button>
          ) : (
            <RepoDialog
              setRefreshPage={(refresh: boolean) => console.log(refresh)}
            />
          )}
        </div>
      </Card>

      <Card className="mt-10 flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-gray-300 hover:shadow-md dark:border-gray-800 dark:bg-gray-950">
        <CardContent>
          <EmptyWorkspace />
        </CardContent>
      </Card>
    </div>
  );
}

export default WorkspaceBody;
