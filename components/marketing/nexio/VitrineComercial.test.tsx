import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { traduzir } from "@/lib/i18n/dicionario";

import { VitrineComercial } from "./VitrineComercial";
import { perguntasFrequentes, planos, promocaoVigente, reais, recursos } from "./conteudo";

const MARCA = {
  nome: "Marca da Revenda",
  logoUrl: null,
  accent: "#8020e7",
  accentFg: "#ffffff",
};

function montar(contato: { whatsapp?: string | null; email?: string; agora?: Date } = {}) {
  return render(
    <VitrineComercial
      marca={MARCA}
      whatsapp={contato.whatsapp ?? null}
      email={contato.email ?? ""}
      ano={2026}
      idioma="pt-BR"
      agora={contato.agora}
    />,
  );
}

describe("VitrineComercial — planos", () => {
  it("mostra cada plano com mensalidade e implantação vindas de conteudo.ts", () => {
    montar();
    for (const plano of planos) {
      const cartao = screen.getByRole("article", { name: `Plano ${plano.nome}` });
      expect(cartao.textContent).toContain(reais(plano.mensalidade));
      expect(cartao.textContent).toContain(`Implantação única: ${reais(plano.implantacao)}`);
    }
  });

  it("o FAQ cita o menor preço dos planos, sem número escrito à mão", () => {
    const menor = Math.min(...planos.map((p) => p.mensalidade));
    const custo = perguntasFrequentes((x) => x).find(
      (p) => p.pergunta === "Quanto custa no total?",
    );
    expect(custo?.resposta).toContain(reais(menor));
  });

  it("com WhatsApp: cada plano abre o WhatsApp da instalação com o nome do plano", () => {
    montar({ whatsapp: "5519997843928" });
    for (const plano of planos) {
      const cartao = screen.getByRole("article", { name: `Plano ${plano.nome}` });
      const href = within(cartao).getByRole("link").getAttribute("href") ?? "";
      expect(href.startsWith("https://wa.me/5519997843928?text=")).toBe(true);
      expect(decodeURIComponent(href)).toContain(`plano ${plano.nome}`);
    }
  });

  it("só com e-mail: o plano cai no e-mail; sem contato nenhum, não há botão", () => {
    const { unmount } = montar({ email: "contato@revenda.exemplo" });
    const cartao = screen.getByRole("article", { name: "Plano Essencial" });
    expect(within(cartao).getByRole("link").getAttribute("href")).toMatch(
      /^mailto:contato@revenda\.exemplo/,
    );
    unmount();

    montar();
    expect(
      within(screen.getByRole("article", { name: "Plano Essencial" })).queryByRole("link"),
    ).toBeNull();
  });
});

describe("VitrineComercial — promoção de Natal e escopo do Completo", () => {
  const profissional = planos.find((p) => p.id === "profissional")!;
  const completo = planos.find((p) => p.id === "completo")!;
  const texto = "Natal: R$ 199/mês nos 12 primeiros meses, sem fidelidade. Até 24/12.";
  const fim = Date.parse("2026-12-24T23:59:59-03:00");
  const cartao = () => screen.getByRole("article", { name: "Plano Profissional" });

  it("um instante antes do fim: R$ 299 riscado, R$ 199/mês em destaque e o selo", () => {
    montar({ agora: new Date(fim - 1) });
    expect(cartao().querySelector("s")?.textContent).toBe("R$ 299");
    expect(cartao().querySelector(".vc-preco")?.textContent).toBe("R$ 199/mês");
    expect(within(cartao()).getByText(texto)).toBeInTheDocument();
    expect(document.querySelectorAll(".vc-planos s")).toHaveLength(1);
  });

  it.each([0, 1])("%i ms depois do fim: volta ao preço normal, sem selo", (ms) => {
    montar({ agora: new Date(fim + ms) });
    expect(cartao().querySelector("s")).toBeNull();
    expect(cartao().querySelector(".vc-preco")?.textContent).toBe("R$ 299/mês");
    expect(within(cartao()).queryByText(texto)).toBeNull();
  });

  it("sem data explícita, cada renderização usa a data da visita", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.setSystemTime(fim - 1);
      const { unmount } = montar();
      expect(cartao().querySelector(".vc-preco")?.textContent).toBe("R$ 199/mês");
      unmount();
      vi.setSystemTime(fim);
      montar();
      expect(cartao().querySelector(".vc-preco")?.textContent).toBe("R$ 299/mês");
    } finally {
      vi.useRealTimers();
    }
  });

  it("data inválida não liga a promoção", () => {
    const promocao = { ...profissional.promocao!, validaAte: "data inválida" };
    expect(promocaoVigente({ ...profissional, promocao }, new Date(0))).toBeNull();
  });

  it("Completo: preço, implantação, itens e a nota depois dos itens", () => {
    montar();
    const card = screen.getByRole("article", { name: "Plano Completo" });
    expect(card.textContent).toContain("R$ 599/mês");
    expect(card.textContent).toContain("Implantação única: R$ 1.499");
    expect([...card.querySelectorAll("li")].map((li) => li.textContent)).toEqual([
      "Tudo do Profissional",
      "Até 3 automações sob medida (n8n) na implantação",
      "1 integração com site ou loja",
      "1 automação nova ou ajuste por mês",
      "Relatório mensal",
    ]);
    expect(card.querySelector("ul")?.nextElementSibling?.textContent).toBe(
      "Automações extras a partir de R$ 297.",
    );
  });

  it("todo texto novo tem espanhol no dicionário", () => {
    for (const chave of [...completo.itens, completo.nota!, texto, "Preço normal:"]) {
      expect(traduzir(chave, "es")).not.toBe(chave);
    }
  });
});

describe("VitrineComercial — recursos", () => {
  it("o selo 'Em breve' aparece só nos recursos marcados como emBreve", () => {
    montar();
    for (const recurso of recursos) {
      const aba = screen.getByRole("tab", { name: new RegExp(recurso.aba) });
      expect(aba.textContent?.includes("Em breve")).toBe(recurso.emBreve);
    }
  });

  it("clicar numa aba mostra o painel dela e esconde os outros", () => {
    montar();
    const [primeiro, segundo] = recursos;
    fireEvent.click(screen.getByRole("tab", { name: new RegExp(segundo!.aba) }));
    expect(screen.getByRole("tab", { name: new RegExp(segundo!.aba) })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(document.getElementById(`vc-painel-${segundo!.id}`)).not.toHaveAttribute("hidden");
    expect(document.getElementById(`vc-painel-${primeiro!.id}`)).toHaveAttribute("hidden");
  });
});

describe("VitrineComercial — documentos", () => {
  it("linka termos, privacidade e exclusão de dados", () => {
    montar();
    expect(screen.getByRole("link", { name: "Exclusão de Dados" })).toHaveAttribute(
      "href",
      "/legal/exclusao-de-dados",
    );
    expect(screen.getByRole("link", { name: "Termos de Uso" })).toHaveAttribute(
      "href",
      "/legal/terms",
    );
  });

  it("mantém a seção dos dados do Google (verificação do OAuth)", () => {
    montar();
    expect(document.getElementById("dados-do-google")?.textContent).toContain("Uso Limitado");
  });
});
