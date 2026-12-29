export interface RegisterPayload {
  fullName: string; 
  email: string;
  password: string;
}

export async function registerUser(payload: RegisterPayload) {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      (data && typeof data.message === "string" && data.message) ||
        `Request failed (${res.status})`
    );
  }

  return data;
}