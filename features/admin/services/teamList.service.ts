/**
 * Service: teamList — resolve administradores permitidos em `ADMIN_EMAILS` contra `auth.users`.
 *
 * Reutiliza `getAdminEmails()` como fonte única da verdade e retorna exclusivamente campos
 * mínimos seguros dos e-mails na allowlist (sem expor usuários comuns, tokens ou metadados).
 *
 * Usado em: src/app/admin/(app)/team/page.tsx e TeamClient.tsx.
 */
import type { User } from "@supabase/supabase-js";
import { getAdminEmails } from "@shared/lib/auth/admin";
import { logSystemError } from "@shared/lib/errorLog";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export interface AdminTeamMember {
  email: string;
  registered: boolean;
  userId: string | null;
  createdAt: string | null;
  lastSignInAt: string | null;
  mfaEnabled: boolean;
  emailConfirmed: boolean;
}

export interface AdminTeamResult {
  members: AdminTeamMember[];
  listError: boolean;
}

const USERS_PER_PAGE = 200;
const MAX_AUTH_PAGES = 10;

function hasVerifiedMfa(user: User): boolean {
  return Boolean(user.factors?.some((factor) => factor.status === "verified"));
}

export async function getAdminTeamMembers(): Promise<AdminTeamResult> {
  const allowlist = Array.from(new Set(getAdminEmails()));
  if (allowlist.length === 0) {
    return { members: [], listError: false };
  }

  const allowSet = new Set(allowlist);
  const matched = new Map<string, User>();
  let listError = false;

  try {
    const supabase = getSupabaseServer();
    for (let page = 1; page <= MAX_AUTH_PAGES; page++) {
      const { data, error } = await supabase.auth.admin.listUsers({
        page,
        perPage: USERS_PER_PAGE,
      });

      if (error) {
        listError = true;
        await logSystemError({
          source: "admin/team",
          eventType: "auth_error",
          severity: "error",
          message: "Falha ao consultar usuários no Auth Admin para /admin/team",
          error,
          context: { page },
        });
        break;
      }

      const users = data?.users ?? [];
      for (const user of users) {
        const email = user.email?.trim().toLowerCase();
        if (email && allowSet.has(email)) {
          matched.set(email, user);
        }
      }

      if (matched.size >= allowSet.size || users.length < USERS_PER_PAGE) {
        break;
      }
    }
  } catch (err) {
    listError = true;
    await logSystemError({
      source: "admin/team",
      eventType: "auth_error",
      severity: "error",
      message: "Exceção ao cruzar allowlist ADMIN_EMAILS com auth.users",
      error: err,
    });
  }

  const members: AdminTeamMember[] = allowlist.map((email) => {
    const user = matched.get(email);
    if (!user) {
      return {
        email,
        registered: false,
        userId: null,
        createdAt: null,
        lastSignInAt: null,
        mfaEnabled: false,
        emailConfirmed: false,
      };
    }

    return {
      email,
      registered: true,
      userId: user.id,
      createdAt: user.created_at ?? null,
      lastSignInAt: user.last_sign_in_at ?? null,
      mfaEnabled: hasVerifiedMfa(user),
      emailConfirmed: Boolean(user.email_confirmed_at),
    };
  });

  return { members, listError };
}
