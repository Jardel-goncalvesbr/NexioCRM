"use client";

import { useRef, useState, type KeyboardEvent } from "react";

import type { RecursoComercial } from "./conteudo";

/**
 * Abas de recursos da vitrine comercial. Único pedaço da página que precisa de
 * JavaScript no cliente; o resto é Server Component.
 *
 * Padrão WAI-ARIA de abas: só a aba ativa entra no Tab do teclado, e as setas
 * esquerda/direita trocam de aba.
 */
export function AbasDoProduto({
  recursos,
  rotuloDaLista,
  rotuloEmBreve,
}: {
  /** Já traduzidos pelo servidor: este componente não conhece o idioma. */
  recursos: readonly RecursoComercial[];
  rotuloDaLista: string;
  rotuloEmBreve: string;
}) {
  const [ativa, setAtiva] = useState(0);
  const botoes = useRef<(HTMLButtonElement | null)[]>([]);

  function aoTeclar(evento: KeyboardEvent<HTMLButtonElement>, indice: number) {
    const passo = evento.key === "ArrowRight" ? 1 : evento.key === "ArrowLeft" ? -1 : 0;
    if (!passo) return;
    evento.preventDefault();
    const proxima = (indice + passo + recursos.length) % recursos.length;
    setAtiva(proxima);
    botoes.current[proxima]?.focus();
  }

  return (
    <div className="vc-abas">
      <div className="vc-listaAbas" role="tablist" aria-label={rotuloDaLista}>
        {recursos.map((recurso, i) => (
          <button
            key={recurso.id}
            ref={(el) => {
              botoes.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`vc-aba-${recurso.id}`}
            aria-controls={`vc-painel-${recurso.id}`}
            aria-selected={ativa === i}
            tabIndex={ativa === i ? 0 : -1}
            className="vc-aba"
            onClick={() => setAtiva(i)}
            onKeyDown={(e) => aoTeclar(e, i)}
          >
            {recurso.aba}
            {recurso.emBreve ? <span className="vc-emBreve">{rotuloEmBreve}</span> : null}
          </button>
        ))}
      </div>

      {recursos.map((recurso, i) => (
        <div
          key={recurso.id}
          role="tabpanel"
          id={`vc-painel-${recurso.id}`}
          aria-labelledby={`vc-aba-${recurso.id}`}
          hidden={ativa !== i}
          className="vc-painel"
        >
          <div>
            <h3>
              {recurso.titulo}
              {recurso.emBreve ? <span className="vc-emBreve">{rotuloEmBreve}</span> : null}
            </h3>
            <p>{recurso.texto}</p>
          </div>
          <ul>
            {recurso.itens.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
