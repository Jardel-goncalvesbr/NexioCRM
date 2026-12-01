import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

/**
 * Decisão do operador do fork: a vitrine comercial fala português com todo
 * visitante, qualquer que seja o idioma do navegador. Este teste monta `/` com
 * o visitante em ESPANHOL e confere que nada muda de idioma.
 */

vi.mock("next/navigation", () => ({
  redirect: vi.fn((destino: string) => {
    throw new Error(`NEXT_REDIRECT:${destino}`);
  }),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: null } }) },
  }),
}));
vi.mock("@/lib/i18n/idiomaAnonimo", () => ({ idiomaDoVisitante: async () => "es" }));
vi.mock("@/lib/branding/saida", () => ({
  marcaDaSaida: async () => ({
    nome: "Marca da Revenda",
    logoUrl: null,
    accent: "#8020e7",
    accentFg: "#ffffff",
  }),
  emailDeSuporte: async () => "",
}));
vi.mock("@/lib/instalacao/config", () => ({
  valorDaInstalacao: async () => ({ valor: "5519997843928" }),
}));

import HomePage from "@/app/page";

describe("/ — vitrine comercial sempre em português", () => {
  it("navegador em espanhol: textos, FAQ e mensagem do WhatsApp continuam em português", async () => {
    const { container } = render(await HomePage());
    const texto = container.textContent ?? "";

    expect(texto).toContain("Perguntas frequentes");
    expect(texto).toContain("Escolha o nível de acompanhamento");
    expect(texto).not.toContain("Preguntas frecuentes");
    expect(texto).not.toContain("Elige el nivel de acompañamiento");

    const zap = [...container.querySelectorAll("a")]
      .map((a) => decodeURIComponent(a.getAttribute("href") ?? ""))
      .find((h) => h.includes("demonstração"));
    expect(zap).toContain("Olá! Quero agendar uma demonstração do Marca da Revenda.");
  });
});
