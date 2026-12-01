import type { Metadata } from "next";
import Link from "next/link";

import { operadorComercial } from "@/components/marketing/nexio/conteudo";
import { emailDeSuporte } from "@/lib/branding/saida";
import { traduzir } from "@/lib/i18n/dicionario";
import { idiomaDoVisitante } from "@/lib/i18n/idiomaAnonimo";
import { valorDaInstalacao } from "@/lib/instalacao/config";
import { resolverOperador } from "@/lib/legal/operador";
import { createClient } from "@/lib/supabase/server";

/**
 * Fork NexioCRM: página pública de Exclusão de Dados (LGPD).
 *
 * A Meta exige uma URL de exclusão de dados para apps que usam login ou APIs
 * dela, e a vitrine comercial a linka no rodapé. Pública por entrada exata em
 * `lib/auth/public-paths.ts`, como `/legal/terms` e `/legal/privacy`.
 *
 * O nome do sistema vem da marca resolvida (`resolverOperador().sistema`), e os
 * contatos vêm da instalação (`SUPPORT_EMAIL` e `SUPPORT_WHATSAPP`). Contato
 * vazio esconde o botão, em vez de cair num endereço fixo no código.
 *
 * Textos por `t()`; o espanhol mora em `lib/i18n/vitrine-nexio.ts`. Idioma
 * resolvido como em `privacy/page.tsx` (rota pública, sessão opcional).
 *
 * O prazo de 15 dias segue o SLA de redação da doutrina LGPD do repositório
 * (redact executado em D+15).
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Exclusão de Dados" };

function numeroDeWhatsapp(valor: string | null | undefined): string | null {
  const digitos = (valor ?? "").replace(/\D/g, "");
  return digitos.length >= 10 && digitos.length <= 15 ? digitos : null;
}

export default async function ExclusaoDeDadosPage() {
  const op = await resolverOperador();
  const email = await emailDeSuporte();
  const whatsapp = numeroDeWhatsapp((await valorDaInstalacao("SUPPORT_WHATSAPP")).valor);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const idioma = await idiomaDoVisitante(
    (user?.user_metadata?.locale as string | undefined) ?? null,
  );
  const t = (texto: string) => traduzir(texto, idioma);
  // `{sistema}` e `{operador}` entram DEPOIS da tradução, como em `avisos-da-central`.
  const assunto = encodeURIComponent(
    t("Solicitação de exclusão de dados - {sistema}").replaceAll("{sistema}", op.sistema),
  );
  const mensagem = encodeURIComponent(
    t("Olá! Quero solicitar a exclusão dos meus dados no {sistema}.").replaceAll(
      "{sistema}",
      op.sistema,
    ),
  );

  return (
    <>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{t("Exclusão de Dados")}</h1>
        <p className="text-muted-foreground">
          {t(
            "Como pedir a exclusão dos seus dados pessoais tratados pelo {sistema}, plataforma operada pela {operador}, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).",
          )
            .replaceAll("{sistema}", op.sistema)
            .replaceAll("{operador}", operadorComercial.nome)}
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">{t("1. Quem pode pedir")}</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>{t("Empresas clientes")}</strong>
            {t(", que podem pedir a exclusão da conta e de todos os dados da empresa.")}
          </li>
          <li>
            <strong>{t("Pessoas que conversaram pelo WhatsApp")}</strong>{" "}
            {t(
              "com uma empresa que usa o {sistema} e querem a exclusão dos próprios dados.",
            ).replaceAll("{sistema}", op.sistema)}
          </li>
          <li>
            <strong>{t("Usuários de integrações com o Google")}</strong>{" "}
            {t("(como o Google Agenda) que querem revogar o acesso e apagar os dados vinculados.")}
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">{t("2. Como solicitar")}</h2>
        <p>{t("Envie o pedido por um dos canais abaixo, informando:")}</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>{t("Seu nome completo;")}</li>
          <li>{t("O número de WhatsApp ou o e-mail usado na conversa ou na conta;")}</li>
          <li>{t("O nome da empresa com quem você conversou, se for o caso;")}</li>
          <li>{t("Quais dados quer excluir (todos ou parte deles).")}</li>
        </ol>
        {email || whatsapp ? (
          <div className="flex flex-wrap gap-3 pt-2">
            {email ? (
              <a
                className="rounded-md border px-4 py-2 font-medium underline-offset-2 hover:underline"
                href={`mailto:${email}?subject=${assunto}`}
              >
                {email}
              </a>
            ) : null}
            {whatsapp ? (
              <a
                className="rounded-md border px-4 py-2 font-medium underline-offset-2 hover:underline"
                href={`https://wa.me/${whatsapp}?text=${mensagem}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
            ) : null}
          </div>
        ) : (
          <p className="text-muted-foreground">
            {t("Use o canal de atendimento da empresa com quem você conversou.")}
          </p>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">{t("3. O que acontece depois")}</h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            {t(
              "Confirmamos o recebimento e podemos pedir uma confirmação de identidade, para evitar que outra pessoa apague os seus dados.",
            )}
          </li>
          <li>
            {t(
              "Quando o pedido envolve conversas com uma empresa cliente, avisamos essa empresa, que também responde pelos dados do atendimento dela.",
            )}
          </li>
          <li>
            {t(
              "Concluímos a exclusão em até 15 dias e avisamos você pelo mesmo canal do pedido. Os dados de contato podem ser anonimizados em vez de apagados, preservando apenas registros sem identificação pessoal.",
            )}
          </li>
        </ol>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">{t("4. Dados que podem ser mantidos")}</h2>
        <p>
          {t(
            "Alguns dados podem ser guardados mesmo após o pedido, somente pelo tempo necessário, quando a lei exige ou permite. Por exemplo: cumprimento de obrigação legal ou fiscal, exercício de direitos em processo judicial ou administrativo e registros de acesso exigidos pelo Marco Civil da Internet. Cópias em backup são apagadas no ciclo normal de substituição dos backups.",
          )}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">{t("5. Integrações com o Google")}</h2>
        <p>
          {t(
            "Se você conectou uma conta Google, também pode revogar o acesso a qualquer momento em",
          )}{" "}
          <a
            className="underline underline-offset-2"
            href="https://myaccount.google.com/permissions"
            target="_blank"
            rel="noopener noreferrer"
          >
            myaccount.google.com/permissions
          </a>
          .{" "}
          {t(
            "Depois da revogação, os dados obtidos por essa integração são apagados conforme esta página.",
          )}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">{t("6. Mais informações")}</h2>
        <p>
          {t("Para saber como tratamos os seus dados, leia a")}{" "}
          <Link className="underline underline-offset-2" href="/legal/privacy">
            {t("Política de Privacidade")}
          </Link>
          .
        </p>
      </section>
    </>
  );
}
