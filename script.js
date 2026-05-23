const customerNameInput = document.getElementById("customerName");
const segmentInput = document.getElementById("segment");
const productInterestInput = document.getElementById("productInterest");
const messageInput = document.getElementById("customerMessage");

const analyzeBtn = document.getElementById("analyzeBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");

const intentOutput = document.getElementById("intent");
const sentimentOutput = document.getElementById("sentiment");
const priorityOutput = document.getElementById("priority");
const nextActionOutput = document.getElementById("nextAction");
const responseOutput = document.getElementById("response");
const toast = document.getElementById("toast");

const exampleButtons = document.querySelectorAll(".example-btn");

const productRecommendations = {
  "CRM de Vendas": "CRM de Vendas para organizar leads, acompanhar oportunidades e melhorar a previsibilidade comercial.",
  "Automação de Atendimento": "Automação de Atendimento para reduzir tempo de resposta e padronizar a comunicação com clientes.",
  "Plano Premium": "Plano Premium para empresas que precisam de mais recursos, prioridade no suporte e relatórios avançados.",
  "Consultoria de IA": "Consultoria de IA para mapear processos, automatizar fluxos e criar soluções personalizadas."
};

function normalizeText(text) {
  return text.toLowerCase().trim();
}

function detectIntent(message) {
  const text = normalizeText(message);

  if (text.includes("cancelar") || text.includes("cancelamento") || text.includes("encerrar")) {
    return "Risco de cancelamento";
  }

  if (text.includes("insatisfeito") || text.includes("problema") || text.includes("reclama") || text.includes("ninguém resolveu")) {
    return "Reclamação ou suporte crítico";
  }

  if (text.includes("preço") || text.includes("valor") || text.includes("caro") || text.includes("desconto")) {
    return "Objeção de preço";
  }

  if (text.includes("comprar") || text.includes("contratar") || text.includes("orçamento") || text.includes("plano")) {
    return "Interesse de compra";
  }

  if (text.includes("automatizar") || text.includes("automação") || text.includes("demora") || text.includes("responder clientes")) {
    return "Busca por automação";
  }

  return "Dúvida geral";
}

function detectSentiment(message) {
  const text = normalizeText(message);

  const negativeWords = ["insatisfeito", "problema", "cancelar", "caro", "demora", "ninguém", "ruim", "reclama"];
  const positiveWords = ["interessante", "gostei", "quero", "ótimo", "bom", "ajuda", "benefícios"];

  const negativeScore = negativeWords.filter((word) => text.includes(word)).length;
  const positiveScore = positiveWords.filter((word) => text.includes(word)).length;

  if (negativeScore > positiveScore) {
    return "Negativo";
  }

  if (positiveScore > negativeScore) {
    return "Positivo";
  }

  return "Neutro";
}

function definePriority(intent, sentiment) {
  if (intent === "Risco de cancelamento" || intent === "Reclamação ou suporte crítico") {
    return "Alta";
  }

  if (sentiment === "Negativo" || intent === "Objeção de preço") {
    return "Média";
  }

  return "Normal";
}

function suggestNextAction(intent) {
  const actions = {
    "Risco de cancelamento": "Acionar retenção e entender motivo antes de oferecer solução.",
    "Reclamação ou suporte crítico": "Priorizar atendimento humano e assumir responsabilidade pelo caso.",
    "Objeção de preço": "Explicar valor, benefícios e retorno esperado antes de falar em desconto.",
    "Interesse de compra": "Conduzir para demonstração ou proposta comercial.",
    "Busca por automação": "Mapear volume de atendimentos e sugerir automação inicial.",
    "Dúvida geral": "Responder com clareza e oferecer próximo passo simples."
  };

  return actions[intent] || "Responder com clareza e acompanhar o cliente.";
}

function generateResponse({ name, segment, product, message, intent, sentiment, priority, nextAction }) {
  const recommendation = productRecommendations[product];

  if (intent === "Risco de cancelamento") {
    return `Olá, ${name}. Entendo sua decisão e agradeço por compartilhar isso com a gente.

Antes de avançarmos com o cancelamento, gostaria de entender melhor o que não gerou resultado para você até aqui. Muitas vezes conseguimos ajustar o uso da solução, revisar a configuração ou indicar um caminho mais adequado para o seu momento.

Como você está no perfil de ${segment}, minha sugestão é fazermos uma análise rápida do seu cenário e verificar se o ${product} ainda pode entregar valor de forma mais prática.

Próxima ação recomendada: ${nextAction}`;
  }

  if (intent === "Reclamação ou suporte crítico") {
    return `Olá, ${name}. Sinto muito pela experiência que você teve até aqui.

Vou tratar esse caso com prioridade ${priority.toLowerCase()} e buscar uma solução objetiva. Para te ajudar melhor, vou revisar o histórico do atendimento e identificar exatamente onde o processo falhou.

A ideia agora é resolver o problema, não apenas responder a mensagem. Depois disso, também podemos avaliar como evitar que isso aconteça novamente.

Próxima ação recomendada: ${nextAction}`;
  }

  if (intent === "Objeção de preço") {
    return `Olá, ${name}. Faz sentido avaliar bem o investimento antes de contratar.

O ponto principal é entender se a solução resolve um problema que hoje custa tempo, perda de oportunidades ou demora no atendimento. Para o seu contexto de ${segment}, o ${recommendation}

Podemos olhar juntos para os benefícios principais, como organização do processo, ganho de produtividade e melhoria na experiência do cliente. Assim fica mais fácil comparar preço com valor gerado.

Próxima ação recomendada: ${nextAction}`;
  }

  if (intent === "Busca por automação") {
    return `Olá, ${name}. Pelo que você comentou, existe uma boa oportunidade de melhorar o tempo de resposta da sua equipe.

A automação pode ajudar a filtrar solicitações, responder dúvidas frequentes, organizar prioridades e liberar o time para atendimentos mais estratégicos. Para seu cenário, eu recomendaria começar com ${recommendation}

O ideal é mapear quais perguntas aparecem com mais frequência e criar um fluxo inicial simples antes de avançar para automações mais complexas.

Próxima ação recomendada: ${nextAction}`;
  }

  return `Olá, ${name}. Obrigado pelo contato.

Pelo que entendi da sua mensagem, você quer entender melhor como a solução pode ajudar no seu contexto. Considerando seu perfil de ${segment}, uma boa opção seria avaliar o ${recommendation}

Posso te explicar os principais benefícios, mostrar um exemplo prático de uso e indicar o melhor próximo passo de acordo com sua necessidade.

Próxima ação recomendada: ${nextAction}`;
}

function analyzeCustomerMessage() {
  const name = customerNameInput.value.trim() || "cliente";
  const segment = segmentInput.value;
  const product = productInterestInput.value;
  const message = messageInput.value.trim();

  if (!message) {
    responseOutput.textContent = "Digite uma mensagem do cliente para iniciar a análise.";
    intentOutput.textContent = "Mensagem vazia";
    sentimentOutput.textContent = "Não analisado";
    priorityOutput.textContent = "Não definida";
    nextActionOutput.textContent = "Inserir mensagem";
    return;
  }

  const intent = detectIntent(message);
  const sentiment = detectSentiment(message);
  const priority = definePriority(intent, sentiment);
  const nextAction = suggestNextAction(intent);

  intentOutput.textContent = intent;
  sentimentOutput.textContent = sentiment;
  priorityOutput.textContent = priority;
  nextActionOutput.textContent = nextAction;

  const response = generateResponse({
    name,
    segment,
    product,
    message,
    intent,
    sentiment,
    priority,
    nextAction
  });

  responseOutput.textContent = response;
}

function clearForm() {
  messageInput.value = "";
  intentOutput.textContent = "Aguardando análise";
  sentimentOutput.textContent = "Aguardando análise";
  priorityOutput.textContent = "Aguardando análise";
  nextActionOutput.textContent = "Aguardando análise";
  responseOutput.textContent = "Clique em “Analisar atendimento” para gerar uma resposta.";
}

function copyResponse() {
  const text = responseOutput.textContent;

  if (!text || text.includes("Clique em")) {
    return;
  }

  navigator.clipboard.writeText(text).then(() => {
    toast.classList.add("show");

    setTimeout(() => {
      toast.classList.remove("show");
    }, 1800);
  });
}

exampleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    messageInput.value = button.dataset.message;
    analyzeCustomerMessage();
  });
});

analyzeBtn.addEventListener("click", analyzeCustomerMessage);
clearBtn.addEventListener("click", clearForm);
copyBtn.addEventListener("click", copyResponse);
