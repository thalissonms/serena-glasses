"use client";
/**
 * Component: TeamClient — listagem real dos e-mails autorizados em `ADMIN_EMAILS`.
 *
 * Exibe status de cadastro no Supabase Auth, confirmação de e-mail, último acesso e estado
 * do fator MFA TOTP sem ações fictícias nem exposição de usuários não administrativos.
 *
 * Usado em: src/app/admin/(app)/team/page.tsx.
 */
import { AlertTriangle, CheckCircle2, Clock, Info, ShieldAlert, ShieldCheck } from "lucide-react";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import type { AdminTeamMember } from "@features/admin/services/teamList.service";
import { fmtDateTime } from "@features/admin/utils/formatDate";

interface TeamClientProps {
  members: AdminTeamMember[];
  listError: boolean;
}

function getInitials(email: string): string {
  const prefix = email.split("@")[0] ?? email;
  return prefix.slice(0, 2).toUpperCase();
}

export function TeamClient({ members, listError }: TeamClientProps) {
  const registeredCount = members.filter((m) => m.registered).length;
  const pendingCount = members.length - registeredCount;
  const mfaCount = members.filter((m) => m.mfaEnabled).length;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ShieldCheck}
        title="Equipe & Acesso"
        subtitle={`${members.length} e-mail${members.length === 1 ? "" : "s"} na allowlist ADMIN_EMAILS`}
      />

      {listError && (
        <div className="border border-red-500/30 bg-red-500/5 p-4 flex items-start gap-3">
          <AlertTriangle size={16} className="text-red-400 shrink-0 mt-0.5" />
          <p className="font-mono text-[12px] text-red-300/80 leading-relaxed">
            Não foi possível consultar todos os dados em <span className="text-white">auth.users</span>.
            A lista abaixo reflete apenas os e-mails configurados em <span className="text-white">ADMIN_EMAILS</span>.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Allowlist", value: members.length, color: "text-white/85" },
          { label: "Cadastrados", value: registeredCount, color: "text-[#00EE88]" },
          { label: "Pendentes", value: pendingCount, color: "text-brand-yellow" },
          { label: "MFA Ativo", value: mfaCount, color: "text-brand-pink" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="border border-brand-pink/30 bg-[#050505] px-5 py-4 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/30 mb-1">
              {`// ${kpi.label}`}
            </p>
            <p className={`font-mono text-2xl ${kpi.color}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {members.length === 0 ? (
        <AsciiEmpty
          message="Allowlist ADMIN_EMAILS vazia"
          description="Configure a variável de ambiente ADMIN_EMAILS no servidor para autorizar administradores"
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => (
            <div
              key={member.email}
              className="border border-white/10 bg-[#050505] p-5 hover:border-brand-pink/30 hover:shadow-[inset_0_0_15px_rgba(255,0,182,0.05)] transition-colors flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 border border-brand-pink/30 bg-brand-pink/5 flex items-center justify-center font-mono text-[13px] text-brand-pink font-bold shrink-0">
                  {getInitials(member.email)}
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  <span
                    className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest border whitespace-nowrap ${
                      member.registered
                        ? "border-[#00EE88]/30 bg-[#00EE88]/8 text-[#00EE88]"
                        : "border-brand-yellow/30 bg-brand-yellow/8 text-brand-yellow"
                    }`}
                  >
                    {member.registered ? "Cadastrado" : "Pendente"}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest border whitespace-nowrap ${
                      member.mfaEnabled
                        ? "border-brand-pink/40 bg-brand-pink/10 text-brand-pink"
                        : "border-white/15 bg-white/5 text-white/40"
                    }`}
                  >
                    {member.mfaEnabled ? <ShieldCheck size={11} /> : <ShieldAlert size={11} />}
                    {member.mfaEnabled ? "MFA Ativo" : "MFA Inativo"}
                  </span>
                </div>
              </div>

              <div className="min-w-0 space-y-1">
                <p className="font-mono text-[13px] text-white font-bold truncate" title={member.email}>
                  {member.email}
                </p>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-white/40">
                  <CheckCircle2
                    size={12}
                    className={member.emailConfirmed ? "text-[#00EE88]" : "text-white/20"}
                  />
                  <span>
                    {member.registered
                      ? member.emailConfirmed
                        ? "E-mail confirmado"
                        : "E-mail não confirmado"
                      : "Conta ainda não criada no Auth"}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 space-y-1.5 font-mono text-[10px] uppercase tracking-wider text-white/35">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-white/25">
                    <Clock size={12} />
                    Último acesso
                  </span>
                  <span className="text-white/60">
                    {member.lastSignInAt ? fmtDateTime(member.lastSignInAt) : "Nunca"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white/25">Criado em</span>
                  <span className="text-white/50">
                    {member.createdAt ? fmtDateTime(member.createdAt) : "—"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="border border-brand-yellow/20 bg-brand-yellow/5 p-4 flex items-start gap-3">
        <Info size={16} className="text-brand-yellow shrink-0 mt-0.5" />
        <p className="font-mono text-[11px] text-white/50 leading-relaxed">
          O acesso ao painel é controlado exclusivamente pela variável de ambiente{" "}
          <span className="text-brand-pink">ADMIN_EMAILS</span> no servidor (separada por vírgula).
          Para conceder ou revogar acesso, atualize a env no ambiente de hospedagem e execute novo deploy.
        </p>
      </div>
    </div>
  );
}
