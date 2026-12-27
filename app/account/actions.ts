"use server";

import { signOut } from "@/auth";

export async function signOutOfAccount() {
  await signOut({ redirectTo: "/login" });
}
