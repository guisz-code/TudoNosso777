<div align="center">
  <img src="dist/assets/brand/icon-192.png" alt="Ícone TudoNosso777" width="100">
  <h1>TudoNosso777</h1>
  <p><strong>O que é nosso é nosso. O que é seu a gente toma.</strong></p>
  <p>Paródia brasileira de plataformas de apostas — 100% fictícia.</p>
  <img src="dist/assets/social/tudonosso777-card.jpg" alt="Arte satírica da plataforma e seus mascotes" width="800">
</div>

## Sobre o projeto

O TudoNosso777 nasceu como uma brincadeira e um experimento de desenvolvimento web. A ideia é satirizar a publicidade, as promessas de dinheiro fácil e as mecânicas das plataformas de apostas, usando personagens absurdos, humor brasileiro e créditos exclusivamente virtuais.

**Não é uma casa de apostas real.** Não há depósitos, saques, pagamentos via Pix, compra de créditos ou prêmios em dinheiro. O saldo não possui valor financeiro. Trata-se de uma experiência de entretenimento e conscientização sobre os riscos das apostas, não de um incentivo a apostar.

> Aqui o dinheiro era fictício. Na vida real, o prejuízo poderia não ser.

A experiência não pretende reproduzir fielmente as probabilidades de operadores reais, diagnosticar dependência ou prestar orientação financeira. Algumas falas contêm palavrões e humor ácido. Todos os personagens, empresas, transações e situações da narrativa são fictícios ou satíricos; o projeto não possui vínculo com operadores reais e não oferece serviços de clonagem de cartões ou consulta de dados pessoais.

## Jogos e recursos

| Jogo | O que é |
| --- | --- |
| **Fortune Vulture** | Caça-níquel satírico de três rolos, cinco linhas, mascote Urubu, modo turbo e evento Revoada do Milhão. |
| **Avião do Loss** | Paródia de jogos de multiplicador, protagonizada por um avião de papel da Loss Airlines e o Comandante Urubaldo. |
| **CPF Minado** | Grade de 25 casas com maletas douradas, boletos-bomba e o Jegue das InfoCC. |
| **FaliTrade** | Simulação humorística de operações com ativos fictícios, gráficos e comentários do Mico Trader. |

A plataforma ainda possui saldo global virtual, Caixa Eletrônico da Miséria para recargas gratuitas e fictícias, Extrato da Desgraça, relatórios de sessão, efeitos sonoros, histórico de falas e o Reclame Aqui Não.

## Desenvolvimento com inteligência artificial

A concepção, o direcionamento criativo, os pedidos de alterações e as decisões de humor foram conduzidos pelo autor, com **apoio extensivo de inteligência artificial (ChatGPT)** na programação, geração de imagens, criação de recursos sonoros, redação e revisão do projeto.

Este repositório registra um experimento de criação assistida por IA. Não é apresentado como um sistema comercial, auditado ou pronto para operar apostas reais.

## Tecnologias

- HTML, CSS e JavaScript (sem framework e sem dependências externas necessárias para executar o site).
- Web APIs: Canvas, requestAnimationFrame, armazenamento local e áudio do navegador.
- Imagens e áudios incluídos no projeto.
- Testes automatizados com o test runner nativo do Node.js.

## Executando localmente

Não há etapas de compilação nem instalação de pacotes. É recomendado servir os arquivos via HTTP, em vez de abrir diretamente o HTML.

Com Python 3 instalado, abra um terminal na raiz do projeto:

```bash
python -m http.server 8000 --directory dist
```

No Windows, se o comando acima não funcionar:

```powershell
py -m http.server 8000 --directory dist
```

Acesse [http://localhost:8000](http://localhost:8000) no navegador.

## Organização

```text
TudoNosso777/
├── README.md
├── .gitignore
├── dist/
│   ├── index.html
│   ├── style.css
│   ├── engine.js              # saldo e Fortune Vulture
│   ├── app.js                 # interface e navegação
│   ├── revoada.js
│   ├── loss.js / sky.js       # Avião do Loss
│   ├── mines.js / mines-engine.js
│   ├── falitrade.js / fali-market.js / fali-chart.js
│   ├── atm.js / wallet-sessions.js
│   ├── sac.js
│   ├── assets/                # imagens, marca e áudio
│   └── symbols/
└── tests/
```

Os demais arquivos JavaScript, CSS e imagens em `dist/` fazem parte da aplicação e devem ser mantidos juntos. A pasta `dist/` contém o código-fonte web executável, não apenas uma versão compilada.

## Testes

Com Node.js 20 ou superior instalado, execute na raiz:

```bash
node --test
```

Os testes cobrem falas e histórico dos personagens, revelação das casas do CPF Minado, recargas, extrato e consistência do saldo.

## Transparência e limitações

- O saldo e os registros são armazenados no navegador; não há contas bancárias, carteira financeira, autenticação de jogadores ou servidor de pagamentos.
- O Fortune Vulture usa uma lógica de demonstração narrativa: o alvo de probabilidade de lucro líquido começa em 72% e cai quatro pontos percentuais a cada rodada paga do jogo, até o piso de 8%. O código seleciona resultados para representar essa dinâmica, em vez de simular rolos com probabilidades fixas e independentes. O especial possui lógica própria. Não se trata de um mecanismo de jogo justo certificado nem de uma estimativa do retorno de casas reais.
- As demais simulações utilizam suas próprias regras no cliente, acessíveis nos arquivos JavaScript.
- As artes, os efeitos e os textos foram produzidos com assistência de IA. Não há auditoria independente de todos os recursos, direitos de terceiros ou da aplicação.
- Os créditos não têm valor econômico. Não adapte o projeto para movimentar dinheiro real.

## Autor e créditos

Projeto idealizado por Gui SZ, desenvolvido com apoio de IA (ChatGPT).

O código deste projeto está disponível sob a [licença MIT](LICENSE), conforme a licença adotada no repositório. Direitos de terceiros sobre recursos gráficos, sons, nomes ou referências externas, quando existentes, não são concedidos por essa licença.
