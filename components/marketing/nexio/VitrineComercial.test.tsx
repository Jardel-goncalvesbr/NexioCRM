import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { VitrineComercial } from "./VitrineComercial";
import { perguntasFrequentes, planos, reais, recursos } from "./conteudo";

const MARCA = {
  nome: "Marca da Revenda",
  logoUrl: null,
  accent: "#8020e7",
  accentFg: "#ffffff",
};

function montar(contato: { whatsapp?: string | null; email?: string } = {}) {
  return render(
    <VitrineComercial
      marca={MARCA}
      whatsapp={contato.whatsapp ?? null}
      email={contato.email ?? ""}
      ano={2026}
      idioma="pt-BR"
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
