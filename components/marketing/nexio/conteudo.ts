/**
 * Conteúdo comercial da vitrine da Nexio Digital (fork NexioCRM).
 *
 * Este arquivo é a ÚNICA fonte dos textos que mudam com a operação comercial:
 * planos, preços, recursos e perguntas. Para mudar um preço, tirar o selo
 * "Em breve" de um recurso ou desligar a vitrine comercial, mexa só aqui.
 *
 * O que NÃO mora aqui, de propósito:
 * - nome, logo e cor do produto: vêm da marca resolvida (`marcaDaSaida`, banco
 *   acima do `.env`), como no resto do app;
 * - WhatsApp e e-mail de contato: vêm da instalação (`SUPPORT_WHATSAPP` e
 *   `SUPPORT_EMAIL`, em Administração › Configuração). Contato vazio esconde o
 *   botão, em vez de cair num número fixo no código.
 *
 * Isolado em `components/marketing/nexio/` para que a sincronização com o
 * DeskcommCRM original quase não encoste nestes arquivos.
 */

export type Promocao = {
  precoMensal: number;
  texto: string;
  /** Instante ISO com fuso. A partir dele o card volta sozinho ao preço normal. */
  validaAte: string;
};

export type PlanoComercial = {
  id: "essencial" | "profissional" | "completo";
  nome: string;
  paraQuem: string;
  mensalidade: number;
  implantacao: number;
  destaque: boolean;
  itens: readonly string[];
  /** Letra pequena abaixo dos itens. */
  nota?: string;
  promocao?: Promocao;
};

export type RecursoComercial = {
  id: string;
  aba: string;
  titulo: string;
  texto: string;
  itens: readonly string[];
  /** `true` mostra o selo "Em breve". Tire quando o recurso estiver testado. */
  emBreve: boolean;
};

export type ItemSimples = { titulo: string; texto: string };
export type Segmento = ItemSimples & { icone: string };
export type Pergunta = { pergunta: string; resposta: string };

/** Desliga a vitrine comercial e volta à vitrine padrão do produto. */
export const vitrineComercialAtiva: boolean = true;

/**
 * Quem implanta e vende. Aparece no rodapé e na seção de implantação.
 * Sem URL de site de propósito: domínio próprio fixo no código que embarca é
 * vetado por `tests/unit/branding.test.ts` (catraca de host de terceiro).
 */
export const operadorComercial = {
  nome: "Nexio Digital",
  instagram: "somosnexio",
} as const;

export const planos: readonly PlanoComercial[] = [
  {
    id: "essencial",
    nome: "Essencial",
    paraQuem: "Para começar a organizar o atendimento",
    mensalidade: 199,
    implantacao: 299,
    destaque: false,
    itens: [
      "Caixa compartilhada no WhatsApp",
      "Atendentes ilimitados",
      "1 agente de IA com configuração básica",
      "Conexão do WhatsApp por QR Code",
      "Suporte pelo WhatsApp",
    ],
  },
  {
    id: "profissional",
    nome: "Profissional",
    paraQuem: "Para quem quer a IA vendendo de verdade",
    mensalidade: 299,
    implantacao: 499,
    destaque: true,
    itens: [
      "Tudo do Essencial",
      "Agente de IA configurado pela nossa equipe com a sua base de informações",
      "Ajustes no agente conforme as conversas reais",
      "Treinamento da equipe",
      "Suporte prioritário",
    ],
    promocao: {
      precoMensal: 199,
      texto: "Natal: R$ 199/mês nos 12 primeiros meses, sem fidelidade. Até 24/12.",
      validaAte: "2026-12-24T23:59:59-03:00",
    },
  },
  {
    id: "completo",
    nome: "Completo",
    paraQuem: "Para integrar o atendimento ao resto da operação",
    mensalidade: 599,
    implantacao: 1499,
    destaque: false,
    itens: [
      "Tudo do Profissional",
      "Até 3 automações sob medida (n8n) na implantação",
      "1 integração com site ou loja",
      "1 automação nova ou ajuste por mês",
      "Relatório mensal",
    ],
    nota: "Automações extras a partir de R$ 297.",
  },
];

export const recursos: readonly RecursoComercial[] = [
  {
    id: "ia",
    aba: "Agentes de IA",
    titulo: "Uma IA que conhece o seu negócio",
    texto:
      "O agente responde com base nas informações que você aprova: serviços, preços, horários e políticas. Fora do roteiro, ele passa para um atendente.",
    itens: [
      "Atende 24 horas, inclusive fim de semana",
      "Responde só com o que está na sua base de informações",
      "Transfere para humano com resumo da conversa",
      "Configurado pela nossa equipe na implantação",
    ],
    emBreve: false,
  },
  {
    id: "caixa",
    aba: "Caixa compartilhada",
    titulo: "Todo mundo no mesmo WhatsApp",
    texto:
      "Sua equipe inteira atende pelo mesmo número, sem passar celular de mão em mão e sem cliente esquecido.",
    itens: [
      "Atendentes ilimitados, sem custo extra",
      "Cada conversa com um responsável",
      "Histórico completo de cada cliente",
      "Conexão por QR Code, igual ao WhatsApp Web",
    ],
    emBreve: false,
  },
  {
    id: "funil",
    aba: "Funil de vendas",
    titulo: "Veja onde cada venda está",
    texto: "Organize os contatos em etapas, do primeiro “oi” até a venda fechada.",
    itens: [
      "Etapas com o vocabulário do seu negócio",
      "Arraste e solte entre etapas",
      "Vendas ganhas e perdidas registradas",
    ],
    emBreve: true,
  },
  {
    id: "agenda",
    aba: "Agenda",
    titulo: "A IA consulta a agenda",
    texto: "Horários livres de verdade, sem marcar dois clientes no mesmo horário.",
    itens: [
      "Agendamento pela conversa",
      "Integração opcional com Google Agenda",
      "Lembretes para reduzir faltas",
    ],
    emBreve: true,
  },
  {
    id: "radar",
    aba: "Radar e follow-up",
    titulo: "Nenhum cliente esquecido",
    texto:
      "O Radar mostra quem está sem resposta há muito tempo, e o follow-up retoma a conversa sozinho.",
    itens: [
      "Conversas paradas por nível de urgência",
      "Mensagens de retomada automáticas",
      "Respeita horários de envio",
    ],
    emBreve: true,
  },
];

export const garantias: readonly ItemSimples[] = [
  { titulo: "Implantação feita por nós", texto: "Você não configura nada sozinho" },
  { titulo: "Dados no Brasil", texto: "Servidores no Brasil, conforme a LGPD" },
  { titulo: "Suporte em português", texto: "Pelo WhatsApp, com gente de verdade" },
  { titulo: "Sem fidelidade", texto: "Plano mensal, cancele quando quiser" },
];

export const cenario: readonly (ItemSimples & { hora: string })[] = [
  {
    hora: "21h04",
    titulo: "O cliente pergunta",
    texto: "“Quanto custa e tem horário essa semana?”",
  },
  {
    hora: "21h04",
    titulo: "A IA responde na hora",
    texto: "Com o preço e as condições que você cadastrou, sem inventar nada.",
  },
  {
    hora: "21h06",
    titulo: "Tira as dúvidas",
    texto: "Formas de pagamento, endereço, como funciona. Tudo pela sua base de informações.",
  },
  {
    hora: "21h08",
    titulo: "Passa para a equipe",
    texto: "Quando o cliente quer fechar, a conversa vai para um atendente, com resumo.",
  },
  {
    hora: "08h00",
    titulo: "Você abre e fecha",
    texto: "De manhã, a conversa está pronta para confirmar. Venda que antes se perdia.",
  },
];

export const passosDaImplantacao: readonly ItemSimples[] = [
  {
    titulo: "Conversa inicial",
    texto: "Entendemos como seu atendimento funciona hoje e onde estão as perdas.",
  },
  {
    titulo: "Base de informações",
    texto: "Montamos com você os serviços, preços, horários e respostas da IA.",
  },
  { titulo: "Conexão do WhatsApp", texto: "Conectamos seu número e cadastramos sua equipe." },
  {
    titulo: "Testes e ajustes",
    texto: "Testamos o agente com perguntas reais antes de ligar para os clientes.",
  },
  { titulo: "Treinamento", texto: "Mostramos para a sua equipe como atender e acompanhar tudo." },
];

export const segmentos: readonly Segmento[] = [
  {
    icone: "💆‍♀️",
    titulo: "Clínicas, estética e salões",
    texto:
      "Responda valores e horários na hora e encaminhe o agendamento sem deixar ninguém esperando.",
  },
  {
    icone: "🏋️",
    titulo: "Academias e studios",
    texto: "Planos, aula experimental e matrícula atendidos a qualquer hora, inclusive à noite.",
  },
  {
    icone: "🛍️",
    titulo: "Lojas e e-commerce",
    texto: "Tamanhos, prazos, trocas e formas de pagamento respondidos sem atraso.",
  },
  {
    icone: "🧰",
    titulo: "Serviços e prestadores",
    texto: "Pedidos de orçamento organizados, com cada contato acompanhado até fechar.",
  },
];

export const comparativo: readonly { criterio: string; comum: string; nosso: string }[] = [
  { criterio: "Cobrança", comum: "Por atendente + por número", nosso: "Preço fixo por mês" },
  { criterio: "Equipe de 3 pessoas", comum: "Paga 3 licenças", nosso: "Mesmo valor" },
  { criterio: "Configuração", comum: "Você faz sozinho", nosso: "Feita pela nossa equipe" },
  {
    criterio: "Agente de IA",
    comum: "Muitas vezes é adicional pago",
    nosso: "Incluso em todos os planos",
  },
  { criterio: "Suporte", comum: "Ticket ou e-mail", nosso: "WhatsApp, em português" },
  { criterio: "Fidelidade", comum: "Às vezes anual", nosso: "Sem fidelidade" },
];

export const seguranca: readonly ItemSimples[] = [
  {
    titulo: "Dados no Brasil",
    texto: "Sistema e banco de dados hospedados em servidores no Brasil.",
  },
  {
    titulo: "Separação por empresa",
    texto: "Cada empresa vê só os próprios contatos e conversas.",
  },
  { titulo: "Backup", texto: "Cópias de segurança feitas regularmente." },
  {
    titulo: "LGPD",
    texto: "Tratamento de dados conforme a lei, com canal para exclusão de dados.",
  },
];

/**
 * Gera as perguntas com os preços atuais, para FAQ e planos nunca divergirem.
 * Recebe o `t()` da tela: os preços entram nos `{marcadores}` DEPOIS da
 * tradução, como em `lib/i18n/avisos-da-central.ts`.
 */
export function perguntasFrequentes(t: (texto: string) => string): readonly Pergunta[] {
  const menorMensalidade = Math.min(...planos.map((p) => p.mensalidade));
  const menorImplantacao = Math.min(...planos.map((p) => p.implantacao));
  return [
    {
      pergunta: t("Quanto custa no total?"),
      resposta: t(
        "Você paga a mensalidade do plano (a partir de {mensalidade}), a implantação uma única vez (a partir de {implantacao}) e o consumo de IA direto ao provedor. Não existe cobrança por atendente.",
      )
        .replaceAll("{mensalidade}", reais(menorMensalidade))
        .replaceAll("{implantacao}", reais(menorImplantacao)),
    },
    {
      pergunta: t("Quanto gasto com a IA por mês?"),
      resposta: t(
        "Depende do volume de conversas e do modelo escolhido. Com modelos econômicos, cada resposta custa em geral alguns centavos. Na demonstração, estimamos o valor com base no seu volume de atendimento.",
      ),
    },
    {
      pergunta: t("Preciso entender de tecnologia?"),
      resposta: t(
        "Não. A implantação é feita pela nossa equipe: conectamos o WhatsApp, montamos a base de informações da IA e treinamos sua equipe.",
      ),
    },
    {
      pergunta: t("Funciona com o WhatsApp que eu já uso?"),
      resposta: t(
        "Sim. A conexão é feita por QR Code, do mesmo jeito que o WhatsApp Web, e você mantém seu número.",
      ),
    },
    {
      pergunta: t("E se a IA responder algo errado?"),
      resposta: t(
        "O agente responde com base nas informações que você aprova. Quando a pergunta foge do que está cadastrado, ele passa a conversa para um atendente. E você pode acompanhar e ajustar as respostas a qualquer momento.",
      ),
    },
    {
      pergunta: t("Corro risco de ter o número bloqueado?"),
      resposta: t(
        "Nenhuma ferramenta conectada ao WhatsApp elimina esse risco por completo. Para reduzir, o sistema respeita horários de envio e a nossa equipe orienta boas práticas, como evitar disparos em massa para quem não pediu contato.",
      ),
    },
    {
      pergunta: t("Quantas pessoas podem atender?"),
      resposta: t("Quantas você quiser. Todos os planos têm atendentes ilimitados."),
    },
    {
      pergunta: t("Onde ficam meus dados?"),
      resposta: t(
        "Em servidores no Brasil. Cada empresa tem seus dados separados e o tratamento segue a LGPD.",
      ),
    },
    {
      pergunta: t("Tem fidelidade? Como cancelo?"),
      resposta: t(
        "Não tem fidelidade. Os planos são mensais e você pode cancelar quando quiser, avisando pelo WhatsApp. O acesso continua até o fim do mês já pago.",
      ),
    },
    {
      pergunta: t("Quanto tempo leva a implantação?"),
      resposta: t(
        "Depende do plano e de quanto material você já tem pronto. Na demonstração, passamos o prazo para o seu caso.",
      ),
    },
  ];
}

/**
 * A promoção do plano, só enquanto `agora` for anterior a `validaAte`. Data
 * inválida também devolve `null`: na dúvida vale o preço normal.
 */
export function promocaoVigente(plano: PlanoComercial, agora: Date): Promocao | null {
  const { promocao } = plano;
  return promocao && agora.getTime() < Date.parse(promocao.validaAte) ? promocao : null;
}

/** R$ 199 — sem centavos, porque todos os preços da vitrine são inteiros. */
export function reais(valor: number): string {
  return `R$ ${valor.toLocaleString("pt-BR")}`;
}
