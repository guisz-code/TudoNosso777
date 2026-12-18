<div align="center">
  <img src="dist/assets/brand/icon-192.png" alt="Ícone do TudoNosso777" width="100">
  <h1>TudoNosso777</h1>
  <p>Paródia brasileira de plataformas de apostas e promessas de dinheiro fácil.</p>
  <img src="dist/assets/social/tudonosso777-card.jpg" alt="Arte do TudoNosso777 com os mascotes da plataforma" width="800">
</div>

## Sobre o projeto

O TudoNosso777 é um jogo de navegador que usa humor brasileiro, mascotes e situações absurdas para satirizar a publicidade de apostas e chamar atenção para seus riscos. As simulações exageram promessas de lucro fácil e mostram como a busca por recuperar perdas pode prolongar uma sessão.

**A plataforma é fictícia.** Todos os jogos usam créditos virtuais sem valor financeiro. Não há dinheiro real, depósitos, saques, pagamentos via Pix, compra de créditos ou prêmios em dinheiro. Algumas falas contêm palavrões e humor ácido.

## Jogos e mascotes

| Jogo | Mascote | Como funciona |
| --- | --- | --- |
| **Fortune Vulture** | Urubu | Caça-níquel satírico com três rolos, cinco linhas, modo turbo e o especial Revoada do Milhão. |
| **Avião do Loss** | Comandante Urubaldo | Um avião de papel da Loss Airlines sobe com um multiplicador. O jogador pode encerrar a rodada antes da queda. |
| **CPF Minado** | Jegue das InfoCC | Em uma grade de 25 casas, o jogador procura maletas douradas e tenta evitar boletos-bomba. |
| **FaliTrade** | Mico Trader | O jogador prevê a direção de ativos fictícios em gráficos acompanhados de notícias e comentários satíricos. |

## Funcionalidades

- Saldo virtual compartilhado entre os quatro jogos, com recargas gratuitas no **Caixa Eletrônico da Miséria**.
- **Extrato da Desgraça** e relatórios de sessão para acompanhar os resultados.
- Falas e reações dos mascotes, histórico de diálogos e o atendimento satírico **Reclame Aqui Não**.
- Controles de música, efeitos sonoros e animações. O navegador armazena saldo, registros e preferências localmente.

No Fortune Vulture, a chance-alvo de lucro líquido começa em 72% e cai quatro pontos percentuais a cada rodada paga, até o piso de 8%. O código seleciona resultados para representar essa progressão, e o especial segue regras próprias. Essas probabilidades fazem parte da narrativa da simulação. Os outros jogos seguem regras próprias no navegador.

## Tecnologias

- HTML, CSS e JavaScript sem frameworks.
- Canvas e `requestAnimationFrame` para gráficos e animações, Web Audio API para som e `localStorage` para persistência.
- Imagens, ícones e áudios versionados junto com o código.
- Testes automatizados com o executor nativo do Node.js.

## Instalação e execução local

Você precisa de Git, Python 3 e um navegador moderno. Para executar os testes, instale também o Node.js 20 ou superior. O projeto dispensa instalação de pacotes e compilação.

```bash
git clone https://github.com/guisz-code/TudoNosso777.git
cd TudoNosso777
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

No Windows, se sua instalação do Python usa o inicializador `py`, rode:

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Abra [http://127.0.0.1:8000](http://127.0.0.1:8000) no navegador. Use o servidor HTTP para carregar também os áudios, que a aplicação busca por requisições. Pressione `Ctrl+C` no terminal para parar o servidor.

### Testes automatizados

Na raiz do repositório, execute:

```bash
node --test
```

A suíte cobre diálogos e seus históricos, revelação das casas do CPF Minado, recargas, extrato, sessões e consistência do saldo.

## Estrutura do repositório

```text
TudoNosso777/
├── dist/                     # Código-fonte e arquivos servidos pelo navegador
│   ├── index.html            # Página inicial
│   ├── app.js / engine.js    # Interface, saldo e Fortune Vulture
│   ├── loss.js / sky.js      # Avião do Loss
│   ├── mines*.js             # Interface e regras do CPF Minado
│   ├── fali*.js              # FaliTrade, mercado e gráficos
│   ├── revoada.js            # Especial do Fortune Vulture
│   ├── atm.js               # Caixa Eletrônico da Miséria
│   ├── wallet-sessions.js    # Extrato e sessões
│   ├── assets/              # Áudios, marca e imagens dos jogos
│   └── symbols/             # Símbolos do Fortune Vulture
├── tests/                    # Testes automatizados
├── .gitignore
├── LICENSE
└── README.md
```

## Autoria e uso de inteligência artificial

**Guilherme Vila Verde Barros de Souza (Gui SZ)** idealizou o projeto e conduziu o direcionamento criativo e as decisões de humor. O projeto recebeu auxílio amplo de inteligência artificial (ChatGPT) durante a criação e o desenvolvimento, incluindo programação, geração de imagens, criação de recursos sonoros, redação e revisão.

## Licença

O código está disponível sob a [licença MIT](LICENSE). Direitos de terceiros sobre imagens, sons, nomes ou referências externas, quando aplicáveis, seguem as respectivas licenças e autorizações.
