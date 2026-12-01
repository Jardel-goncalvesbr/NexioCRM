import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";

import type { MarcaDeSaida } from "@/lib/branding/saida";
import { traduzir } from "@/lib/i18n/dicionario";
import type { Idioma } from "@/lib/i18n/idiomas";

import { AbasDoProduto } from "./AbasDoProduto";
import {
  cenario,
  comparativo,
  garantias,
  operadorComercial,
  passosDaImplantacao,
  perguntasFrequentes,
  planos,
  promocaoVigente,
  reais,
  recursos,
  segmentos,
  seguranca,
} from "./conteudo";

import "./vitrine-comercial.css";

/**
 * Vitrine comercial da Nexio Digital, renderizada em `/` para quem não tem
 * sessão (ver `app/page.tsx`). Conteúdo em `./conteudo.ts`.
 *
 * Mantém os mesmos contratos da vitrine padrão do produto, cobrados por
 * `app/page.test.tsx`:
 * - o h1 é o nome da marca resolvida, nunca texto fixo;
 * - Política de Privacidade, Termos de Uso e Entrar sempre presentes;
 * - a seção "Dados do Google", exigida pela verificação do OAuth do Google;
 * - contato vazio na instalação esconde o botão (nenhum `wa.me` nem `mailto:`
 *   de um número fixo no código);
 * - todo texto passa por `t()`; o espanhol mora em `lib/i18n/vitrine-nexio.ts`.
 */

type Props = {
  marca: Pick<MarcaDeSaida, "nome" | "logoUrl" | "logoDarkUrl" | "accent" | "accentFg">;
  /** Só dígitos, com DDI, ou `null` quando a instalação não tem WhatsApp. */
  whatsapp: string | null;
  email: string;
  ano: number;
  /** Idioma do visitante; `pt-BR` devolve o texto original byte a byte. */
  idioma: Idioma;
  /** Momento da visita; decide se a promoção do plano ainda vale. */
  agora?: Date;
};

function linkDoWhatsapp(numero: string, mensagem: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

function IconeWhatsapp() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.43 9.44-9.43a9.38 9.38 0 0 1 9.43 9.44c0 5.2-4.24 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.8.72.71 5.8.71 12.05c0 2 .52 3.95 1.52 5.66L.62 23.6l6.02-1.58a11.3 11.3 0 0 0 5.41 1.38h.01c6.25 0 11.34-5.09 11.34-11.34 0-3.03-1.18-5.88-3.32-8.02" />
    </svg>
  );
}

function Cabeca({ sobre, titulo, apoio }: { sobre: string; titulo: ReactNode; apoio?: ReactNode }) {
  return (
    <div className="vc-cabeca">
      <span className="vc-sobre">{sobre}</span>
      <h2 className="vc-h2">{titulo}</h2>
      {apoio ? <p className="vc-apoio">{apoio}</p> : null}
    </div>
  );
}

export function VitrineComercial({
  marca,
  whatsapp,
  email,
  ano,
  idioma,
  // `/` é `force-dynamic`: a data é a de cada visita, não a do build.
  agora = new Date(),
}: Props) {
  const t = (texto: string) => traduzir(texto, idioma);
  // `{marca}` (e `{plano}`) entram DEPOIS da tradução, como em `avisos-da-central`.
  const logo = marca.logoDarkUrl || marca.logoUrl;
  const inicial = Array.from(marca.nome.trim())[0]?.toUpperCase() ?? "";
  const zap = (mensagem: string) => (whatsapp ? linkDoWhatsapp(whatsapp, mensagem) : null);

  const demonstracao = zap(
    t("Olá! Quero agendar uma demonstração do {marca}.").replaceAll("{marca}", marca.nome),
  );
  const implantacao = zap(
    t("Olá! Quero entender como funciona a implantação do {marca}.").replaceAll(
      "{marca}",
      marca.nome,
    ),
  );
  const duvida = zap(t("Olá! Tenho uma dúvida sobre o {marca}.").replaceAll("{marca}", marca.nome));
  const flutuante = zap(t("Olá! Vim pela página do {marca}.").replaceAll("{marca}", marca.nome));
  const perguntas = perguntasFrequentes(t);

  const estilo = {
    "--vc-acento": marca.accent,
    "--vc-acento-fg": marca.accentFg,
  } as CSSProperties;

  const logoDaMarca = logo ? (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- URL da marca vem do banco, fora do domínio de imagens do next/image */}
      <img src={logo} alt="" className="vc-logoImg" />
      <span className="sr-only">{marca.nome}</span>
    </>
  ) : (
    <>
      <span className="vc-logoInicial" aria-hidden="true">
        {inicial}
      </span>
      <span>{marca.nome}</span>
    </>
  );

  const botaoDemo = (rotulo: string, extra = "") =>
    demonstracao ? (
      <a
        className={`vc-btn vc-btnWa ${extra}`}
        href={demonstracao}
        target="_blank"
        rel="noopener noreferrer"
      >
        <IconeWhatsapp />
        {rotulo}
      </a>
    ) : null;

  return (
    <div className="vc-pagina" style={estilo}>
      {demonstracao ? (
        <div className="vc-barraDemo">
          {t("Demonstração ao vivo de 30 min pelo WhatsApp, com alguém da nossa equipe.")}{" "}
          <a href={demonstracao} target="_blank" rel="noopener noreferrer">
            {t("Agendar agora")}
          </a>
        </div>
      ) : null}

      <header className="vc-topo">
        <div className="vc-wrap vc-nav">
          <Link href="/" className="vc-logo" aria-label={marca.nome}>
            {logoDaMarca}
          </Link>
          <nav className="vc-links" aria-label={t("Principal")}>
            <a href="#produto">{t("Produto")}</a>
            <a href="#como-funciona">{t("Como funciona")}</a>
            <a href="#segmentos">{t("Segmentos")}</a>
            <a href="#planos">{t("Planos")}</a>
            <a href="#duvidas">{t("Dúvidas")}</a>
          </nav>
          <div className="vc-navAcoes">
            <Link href="/login" className="vc-entrar">
              {t("Entrar")}
            </Link>
            {demonstracao ? (
              <a
                className="vc-btn vc-btnWa vc-btnPequeno"
                href={demonstracao}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("Agendar demo")}
              </a>
            ) : null}
          </div>
        </div>
      </header>

      <main>
        <section className="vc-hero">
          <div className="vc-wrap vc-heroGrade">
            <div>
              <span className="vc-sobre">{t("CRM com IA para WhatsApp")}</span>
              <h1 className="vc-marcaTitulo">{marca.nome}</h1>
              <p className="vc-titulo">
                {t("Nenhum cliente")}{" "}
                <span className="vc-gradiente">{t("esperando no WhatsApp.")}</span>
              </p>
              <p className="vc-lead">
                {t(
                  "Agentes de IA respondem seus clientes a qualquer hora, com as informações do seu negócio. Quando a conversa pede uma pessoa, sua equipe assume na mesma tela. E a gente deixa tudo configurado para você.",
                )}
              </p>
              <div className="vc-ctas">
                {botaoDemo(t("Agendar demonstração"))}
                <a className="vc-btn vc-btnFantasma" href="#planos">
                  {t("Ver planos")}
                </a>
              </div>
              <ul className="vc-checks">
                <li>{t("Atendentes ilimitados")}</li>
                <li>{t("Implantação feita por nós")}</li>
                <li>{t("Sem fidelidade")}</li>
              </ul>
            </div>

            <div className="vc-celular" aria-hidden="true">
              <div className="vc-celularTopo">
                <span className="vc-avatar">S</span>
                <span>
                  <b>Studio Bem Estar</b>
                  <small>● {t("IA online")}</small>
                </span>
              </div>
              <div className="vc-msg vc-msgEntra">
                {t("Oi! Vocês têm horário pra limpeza de pele amanhã?")}
              </div>
              <div className="vc-msg vc-msgIa">
                <span className="vc-etiqueta">{t("Agente de IA")}</span>
                {t(
                  "Oi! Temos sim 😊 Amanhã há horários às 10h e às 15h30. A limpeza de pele custa R$ 120 e dura 1h. Qual prefere?",
                )}
              </div>
              <div className="vc-msg vc-msgEntra">{t("15h30! Aceita cartão?")}</div>
              <div className="vc-msg vc-msgIa">
                <span className="vc-etiqueta">{t("Agente de IA")}</span>
                {t(
                  "Aceitamos cartão e PIX. Vou passar para a nossa equipe confirmar seu horário, só um instante.",
                )}
              </div>
              <div className="vc-passagem">
                👤 {t("Conversa transferida para")} <b>{t("Ana (recepção)")}</b>{" "}
                {t("com o resumo do atendimento")}
              </div>
            </div>
          </div>
        </section>

        <div className="vc-garantias">
          <ul className="vc-wrap">
            {garantias.map((g) => (
              <li key={g.titulo}>
                <b>{t(g.titulo)}</b>
                {t(g.texto)}
              </li>
            ))}
          </ul>
        </div>

        <section id="produto" className="vc-secao">
          <div className="vc-wrap">
            <Cabeca
              sobre={t("O produto")}
              titulo={t("Atendimento e vendas, na mesma tela")}
              apoio={t(
                "Tudo o que chega no seu WhatsApp vira conversa organizada, com dono, histórico e próximo passo.",
              )}
            />
            <AbasDoProduto
              rotuloDaLista={t("Recursos")}
              rotuloEmBreve={t("Em breve")}
              recursos={recursos.map((r) => ({
                ...r,
                aba: t(r.aba),
                titulo: t(r.titulo),
                texto: t(r.texto),
                itens: r.itens.map(t),
              }))}
            />
          </div>
        </section>

        <section id="como-funciona" className="vc-secao vc-secaoAlt">
          <div className="vc-wrap">
            <Cabeca
              sobre={t("Na prática")}
              titulo={t("Uma mensagem às 21h, sem ninguém na loja")}
              apoio={t("Veja o que acontece com um cliente que chama fora do horário.")}
            />
            <ol className="vc-cenario">
              {cenario.map((passo) => (
                <li key={passo.titulo}>
                  <span className="vc-hora">{passo.hora}</span>
                  <h3>{t(passo.titulo)}</h3>
                  <p>{t(passo.texto)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="vc-secao">
          <div className="vc-wrap vc-implantacao">
            <div>
              <span className="vc-sobre">
                {t("Implantação")} {operadorComercial.nome}
              </span>
              <h2 className="vc-h2">{t("Não é só um sistema. A gente coloca para funcionar.")}</h2>
              <p className="vc-apoio">
                {t(
                  "A maioria das ferramentas entrega um login e deixa você se virar. Aqui, nossa equipe configura tudo com você e só entrega quando o atendimento está rodando.",
                )}
              </p>
              {implantacao ? (
                <div className="vc-ctas">
                  <a
                    className="vc-btn vc-btnWa"
                    href={implantacao}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <IconeWhatsapp />
                    {t("Falar com a equipe")}
                  </a>
                </div>
              ) : null}
            </div>
            <ol className="vc-passosImplantacao">
              {passosDaImplantacao.map((passo) => (
                <li key={passo.titulo}>
                  <b>{t(passo.titulo)}</b>
                  <span>{t(passo.texto)}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="segmentos" className="vc-secao vc-secaoAlt">
          <div className="vc-wrap">
            <Cabeca
              sobre={t("Para quem é")}
              titulo={t("Feito para quem vende e atende pelo WhatsApp")}
            />
            <div className="vc-grade4">
              {segmentos.map((s) => (
                <article key={s.titulo} className="vc-cartao">
                  <span className="vc-emoji" aria-hidden="true">
                    {s.icone}
                  </span>
                  <h3>{t(s.titulo)}</h3>
                  <p>{t(s.texto)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="vc-secao">
          <div className="vc-wrap">
            <Cabeca
              sobre={t("Comparativo")}
              titulo={t("Sem cobrança por atendente")}
              apoio={t(
                "Muitas ferramentas cobram por pessoa e por número. Conforme a equipe cresce, a conta cresce junto.",
              )}
            />
            <div className="vc-tabela">
              <table>
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="sr-only">{t("Critério")}</span>
                    </th>
                    <th scope="col">{t("Ferramentas comuns")}</th>
                    <th scope="col" className="vc-nosso">
                      {marca.nome}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparativo.map((linha) => (
                    <tr key={linha.criterio}>
                      <th scope="row">{t(linha.criterio)}</th>
                      <td>{t(linha.comum)}</td>
                      <td className="vc-nosso">{t(linha.nosso)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="vc-nota">
              {t(
                "Comparação geral com modelos de cobrança comuns no mercado. Condições variam entre fornecedores.",
              )}
            </p>
          </div>
        </section>

        <section id="planos" className="vc-secao vc-secaoAlt">
          <div className="vc-wrap">
            <Cabeca
              sobre={t("Planos")}
              titulo={t("Escolha o nível de acompanhamento")}
              apoio={t(
                "Todos os planos têm atendentes ilimitados e agente de IA. A diferença é o quanto a nossa equipe faz por você.",
              )}
            />
            <div className="vc-planos">
              {planos.map((plano) => {
                const nomeDoPlano = t(plano.nome);
                const promocao = promocaoVigente(plano, agora);
                const contratar =
                  zap(
                    t("Olá! Tenho interesse no plano {plano} do {marca}.")
                      .replaceAll("{marca}", marca.nome)
                      .replaceAll("{plano}", nomeDoPlano),
                  ) ??
                  (email
                    ? `mailto:${email}?subject=${encodeURIComponent(`${t("Plano")} ${nomeDoPlano}`)}`
                    : null);
                return (
                  <article
                    key={plano.id}
                    className={`vc-plano ${plano.destaque ? "vc-planoDestaque" : ""}`}
                    aria-label={`${t("Plano")} ${nomeDoPlano}`}
                  >
                    {plano.destaque ? (
                      <span className="vc-planoSelo">{t("Mais escolhido")}</span>
                    ) : null}
                    <h3>{nomeDoPlano}</h3>
                    <p className="vc-paraQuem">{t(plano.paraQuem)}</p>
                    {promocao ? (
                      <>
                        <p className="vc-promoSelo">{t(promocao.texto)}</p>
                        <p className="vc-precoAntigo">
                          <span className="sr-only">{t("Preço normal:")} </span>
                          <s>{reais(plano.mensalidade)}</s>
                        </p>
                      </>
                    ) : null}
                    <p className="vc-preco">
                      {reais(promocao?.precoMensal ?? plano.mensalidade)}
                      <small>{t("/mês")}</small>
                    </p>
                    <p className="vc-implantacaoValor">
                      {t("Implantação única:")} {reais(plano.implantacao)}
                    </p>
                    <ul>
                      {plano.itens.map(t).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    {plano.nota ? <p className="vc-planoNota">{t(plano.nota)}</p> : null}
                    {contratar ? (
                      <a
                        className={`vc-btn ${plano.destaque ? "vc-btnWa" : "vc-btnFantasma"}`}
                        href={contratar}
                        target={contratar.startsWith("http") ? "_blank" : undefined}
                        rel={contratar.startsWith("http") ? "noopener noreferrer" : undefined}
                      >
                        {t("Quero o")} {nomeDoPlano}
                      </a>
                    ) : null}
                  </article>
                );
              })}
            </div>
            <div className="vc-caixaIa">
              <span aria-hidden="true">💡</span>
              <p>
                <b>{t("Sobre o custo da IA:")}</b>{" "}
                {t(
                  "o agente usa uma chave de IA no nome da sua empresa (como OpenAI ou Anthropic), e o consumo é pago direto ao provedor, em geral centavos por resposta. Na implantação, a gente cria e configura essa chave com você. Assim você tem controle total do gasto e não paga margem em cima.",
                )}
              </p>
            </div>
          </div>
        </section>

        <section className="vc-secao">
          <div className="vc-wrap">
            <Cabeca sobre={t("Segurança")} titulo={t("Seus dados e seus clientes protegidos")} />
            <div className="vc-grade4">
              {seguranca.map((s) => (
                <article key={s.titulo} className="vc-cartao">
                  <h3>{t(s.titulo)}</h3>
                  <p>{t(s.texto)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="dados-do-google" className="vc-secao vc-secaoAlt">
          <div className="vc-wrap">
            <Cabeca
              sobre={t("Transparência")}
              titulo={
                <>
                  {t("Como o")} {marca.nome} {t("usa os dados do Google")}
                </>
              }
              apoio={t(
                "As integrações com o Google são opcionais e só funcionam depois que a própria empresa autoriza a conexão. O acesso pode ser revogado a qualquer momento.",
              )}
            />
            <div className="vc-grade2">
              <article className="vc-cartao">
                <h3>{t("Google Agenda")}</h3>
                <p>
                  {t(
                    "Quando a empresa conecta o Google Agenda, o sistema mostra a ocupação da agenda e cria, altera e cancela os agendamentos pedidos pela própria pessoa.",
                  )}
                </p>
              </article>
              <article className="vc-cartao">
                <h3>{t("Google Ads")}</h3>
                <p>
                  {t(
                    "Quando a empresa conecta o Google Ads, o sistema devolve ao anúncio as vendas que ele trouxe, para mostrar quais campanhas dão resultado.",
                  )}
                </p>
              </article>
            </div>
            <p className="vc-nota">
              {t(
                "O uso e a transferência de informações recebidas das APIs do Google seguem a Política de Dados do Usuário dos Serviços de API do Google, incluindo os requisitos de Uso Limitado. Os detalhes estão na",
              )}{" "}
              <Link href="/legal/privacy#dados-do-google">{t("Política de Privacidade")}</Link>.
            </p>
          </div>
        </section>

        <section id="duvidas" className="vc-secao">
          <div className="vc-wrap">
            <Cabeca sobre={t("Dúvidas")} titulo={t("Perguntas frequentes")} />
            <div className="vc-faq">
              {perguntas.map((p) => (
                <details key={p.pergunta}>
                  <summary>{p.pergunta}</summary>
                  <p>{p.resposta}</p>
                </details>
              ))}
            </div>
            {duvida ? (
              <p className="vc-nota vc-centro">
                {t("Não achou sua dúvida?")}{" "}
                <a href={duvida} target="_blank" rel="noopener noreferrer">
                  {t("Fale com a gente no WhatsApp")}
                </a>
              </p>
            ) : null}
          </div>
        </section>

        {demonstracao || email ? (
          <section className="vc-secao vc-final">
            <div className="vc-wrap vc-centro">
              <h2 className="vc-h2">{t("Pare de perder cliente por demora no WhatsApp")}</h2>
              <p className="vc-apoio">
                {t(
                  "Agende uma demonstração de 30 minutos e veja o {marca} atendendo com as informações do seu negócio.",
                ).replaceAll("{marca}", marca.nome)}
              </p>
              <div className="vc-ctas vc-ctasCentro">
                {botaoDemo(t("Agendar demonstração"))}
                {email ? (
                  <a className="vc-btn vc-btnFantasma" href={`mailto:${email}`}>
                    {email}
                  </a>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}
      </main>

      <footer className="vc-rodape">
        <div className="vc-wrap">
          <div className="vc-rodapeGrade">
            <div>
              <Link href="/" className="vc-logo" aria-label={marca.nome}>
                {logoDaMarca}
              </Link>
              <p className="vc-rodapeTexto">
                {t("Atendimento e vendas pelo WhatsApp, com agentes de inteligência artificial.")}{" "}
                {t("Implantado pela")} <b>{operadorComercial.nome}</b>.
              </p>
            </div>
            <nav aria-label={t("Produto")}>
              <h2>{t("Produto")}</h2>
              <ul>
                <li>
                  <a href="#produto">{t("Recursos")}</a>
                </li>
                <li>
                  <a href="#planos">{t("Planos")}</a>
                </li>
                <li>
                  <a href="#dados-do-google">{t("Dados do Google")}</a>
                </li>
                <li>
                  <Link href="/login">{t("Entrar")}</Link>
                </li>
              </ul>
            </nav>
            <nav aria-label={t("Contato")}>
              <h2>{t("Contato")}</h2>
              <ul>
                {whatsapp ? (
                  <li>
                    <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
                      WhatsApp
                    </a>
                  </li>
                ) : null}
                {email ? (
                  <li>
                    <a href={`mailto:${email}`}>{email}</a>
                  </li>
                ) : null}
                <li>
                  <a
                    href={`https://instagram.com/${operadorComercial.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    @{operadorComercial.instagram}
                  </a>
                </li>
              </ul>
            </nav>
            <nav aria-label={t("Documentos")}>
              <h2>{t("Documentos")}</h2>
              <ul>
                <li>
                  <Link href="/legal/terms">{t("Termos de Uso")}</Link>
                </li>
                <li>
                  <Link href="/legal/privacy">{t("Política de Privacidade")}</Link>
                </li>
                <li>
                  <Link href="/legal/exclusao-de-dados">{t("Exclusão de Dados")}</Link>
                </li>
              </ul>
            </nav>
          </div>
          <p className="vc-copyright">
            © {ano} {operadorComercial.nome}. {t("Todos os direitos reservados.")}
          </p>
        </div>
      </footer>

      {flutuante ? (
        <a
          className="vc-waFlutuante"
          href={flutuante}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("Falar no WhatsApp")}
        >
          <IconeWhatsapp />
        </a>
      ) : null}
    </div>
  );
}
