import { NextResponse } from "next/server";
import { liveTurnsAvailable, luzmoAgentConfigured, openaiConfigured } from "@/lib/env";
import { CURRENT_USER } from "@/lib/crm/mock-accounts";

export async function GET() {
  return NextResponse.json({
    demoMode: !liveTurnsAvailable(),
    liveLuzmo: liveTurnsAvailable(),
    openaiConfigured: openaiConfigured(),
    agentConfigured: luzmoAgentConfigured(),
    currentUser: {
      name: CURRENT_USER.name,
      email: CURRENT_USER.email,
    },
  });
}
