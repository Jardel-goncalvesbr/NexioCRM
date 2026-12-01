import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const cena = vi.hoisted(() => ({ whatsapp: null as string | null, email: "" }));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: null } }) },
  }),
}));
vi.mock("@/lib/i18n/idiomaAnonimo", () => ({ idiomaDoVisitante: async () => "pt-BR" }));
vi.mock("@/lib/legal/operador", () => ({
  resolverOperador: async () => ({ sistema: "Marca da Revenda" }),
}));
vi.mock("@/lib/branding/saida", () => ({ emailDeSuporte: async () => cena.email }));
vi.mock("@/lib/instalacao/config", () => ({
  valorDaInstalacao: async () => ({ valor: cena.whatsapp }),
}));

import ExclusaoDeDadosPage from "./page";

beforeEach(() => {
  cena.whatsapp = null;
  cena.email = "";
});

describe("/legal/exclusao-de-dados", () => {
  it("usa o nome da marca resolvida e explica como pedir", async () => {
    render(await ExclusaoDeDadosPage());
    expect(
      screen.getByRole("heading", { level: 1, name: "Exclusão de Dados" }),
    ).toBeInTheDocument();
    expect(document.body.textContent).toContain("Marca da Revenda");
    expect(document.body.textContent).toContain("15 dias");
  });

  it("sem contato na instalação: nenhum botão de e-mail ou WhatsApp", async () => {
    render(await ExclusaoDeDadosPage());
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href") ?? "");
    expect(hrefs.some((h) => h.includes("wa.me") || h.startsWith("mailto:"))).toBe(false);
  });

  it("com contato: e-mail com assunto e WhatsApp só com dígitos", async () => {
    cena.email = "contato@revenda.exemplo";
    cena.whatsapp = "+55 (19) 99784-3928";
    render(await ExclusaoDeDadosPage());
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href") ?? "");
    expect(hrefs.some((h) => h.startsWith("mailto:contato@revenda.exemplo?subject="))).toBe(true);
    expect(hrefs.some((h) => h.startsWith("https://wa.me/5519997843928?text="))).toBe(true);
  });
});
