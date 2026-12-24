import { NextRequest, NextResponse } from "next/server";
import {
  constantTimeEqual,
  createSessionToken,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  const expectedUser = process.env.SITE_AUTH_USER;
  const expectedPass = process.env.SITE_AUTH_PASSWORD;

  if (!expectedUser || !expectedPass) {
    return NextResponse.json(
      { error: "Identifiants serveur non configurés (SITE_AUTH_USER / SITE_AUTH_PASSWORD)." },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };
    const username = (body.username ?? "").trim();
    const password = body.password ?? "";

    const userOk = constantTimeEqual(username, expectedUser);
    const passOk = constantTimeEqual(password, expectedPass);

    if (!userOk || !passOk) {
      return NextResponse.json(
        { error: "Identifiant ou mot de passe incorrect." },
        { status: 401 }
      );
    }

    const token = await createSessionToken(username);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
}
