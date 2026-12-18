// Original fictional customer-service satire. No dialogue changes game outcomes.
const jegueBordoes=[
 'SENHOR, EU SOU UM PROFISSIONAL SÉRIO! SÓ NÃO SOU MUITO CONVENCIONAL.',
 'NÃO POSSO RESPONDER, SENHOR. É UMA QUESTÃO DE REPUTAÇÃO!',
 'HOUVE UMA INCONSISTÊNCIA OPERACIONAL! NÃO ME OLHE ASSIM!',
 'PARABÉNS, SENHOR! SUA INTELIGÊNCIA ESTÁ ATRAPALHANDO NOSSA OPERAÇÃO!',
 'EU ESTOU SENDO EDUCADO, CARALHO! RESPEITE O ATENDIMENTO!'
]
const jeguePhrases={
 entry:[
  'Alô, senhor! Aqui é o Jegue das InfoCC. Não é do banco, mas o tom de voz é parecido!',
  'Boa tarde, prezado cliente! Tenho uma brincadeira que combina perfeitamente com sua falta de juízo!',
  'Parabéns, senhor! O seu atendimento tem prioridade. Até porque não tem mais ninguém na fila!',
  'Senhor, InfoCC é gíria, não é nome de empresa. O cargo de diretor eu inventei por conta própria!',
  'Seja bem-vindo! A satisfação do cliente é minha prioridade. A minha comissão também!',
  'Boa tarde! Falo com o responsável por tomar decisões questionáveis?',
  'Prezado cliente, sua presença já foi devidamente registrada. Não sabemos onde, mas foi!'
 ],
 start:[
  jegueBordoes[0],
  'Prezado cliente, eu autorizei a operação na qualidade de diretor. O diretor sou eu, inclusive.',
  'Senhor, estou seguindo todos os procedimentos do meu próprio manual. Ainda estou escrevendo o manual.',
  'Agradeço a confiança, senhor! A gravata é de executivo, a reputação é de grupo suspeito na internet.',
  'Operação iniciada com sucesso. O sucesso mencionado é exclusivamente o início da operação, senhor.',
  'Prezado cliente, a documentação está em ordem alfabética. É a única ordem que podemos garantir.',
  'Seu protocolo foi aberto. A numeração é confidencial porque ninguém se lembra do número.',
  'Senhor, a diretoria aprovou por unanimidade. Eu concordei comigo mesmo.',
  'Agradeço a preferência! Minha placa de diretor está pendurada ao lado da toalha de banho.'
 ],
 resume:[
  'Senhor, o protocolo anterior permanece aberto. O departamento responsável permanece igualmente desaparecido.',
  'Bem-vindo novamente, prezado cliente. Localizamos sua operação antes de localizar o contador.',
  'Autorizei a continuidade do atendimento. A continuidade da internet do meu quarto ainda é objeto de estudo.',
  'Seu registro anterior está disponível. Tenho memória seletiva, mas desta vez meu caderno ajudou.',
  'Prezado cliente, retomei seu atendimento de onde meu computador resolveu parar.'
 ],
 safe:[
  'Excelente, senhor! Meu departamento de resultados convenientes sou eu com uma calculadora.',
  'Uma maleta regularizada! Favor não confundir regularizada com devidamente explicada.',
  'Prezado cliente, essa descoberta foi homologada por mim mesmo. Meu carimbo é convincente, não?',
  'Resultado positivo registrado! Minha moldura de reconhecimento é uma foto numa parede descascada.',
  'Senhor, a maleta está limpa. A minha ficha de reputação não vem ao caso.',
  'Informo com satisfação que minha planilha funcionou. Eu mesmo fiquei surpreso.',
  'Parabenizo o senhor pela seleção. Vou comemorar discretamente, porque moro com a minha tia.',
  'Eu, na função de responsável pelo parecer, confirmei a descoberta duas vezes comigo mesmo.',
  'Prezado cliente, o relatório ficou verde. O meu sorriso veio antes do cálculo.'
 ],
 tense:[
  jegueBordoes[1],
  'Senhor, constatamos uma eficiência acima do previsto. O nosso previsto era consideravelmente inferior.',
  'Prezado cliente, solicito um instante. O Excel apresentou uma reação emocional.',
  'Mais uma maleta regularizada. Estou profundamente satisfeito, conforme determina o manual.',
  'Senhor, sua precisão gerou uma reunião de emergência entre mim e a calculadora.',
  'Acabo de instituir o Departamento de Surpresas Inconvenientes aqui na minha escrivaninha.',
  'Cliente VIP, o relatório está excelente. A expressão do meu contador está menos excelente.',
  'Agradeço a competência do senhor, embora ela não estivesse prevista no meu caderno de contas.',
  'Identifiquei uma concentração de resultados favoráveis. Vou precisar de um café mais forte, senhor.'
 ],
 angry:[
  jegueBordoes[3],
  'PREZADO CLIENTE, A PLANILHA DO MEU SALÁRIO NÃO FOI FEITA PARA ISSO!',
  'Senhor, estou mantendo a calma por determinação contratual. O contrato está prestes a ser rasgado.',
  'CLIENTE VIP, O DEPARTAMENTO DE PREJUÍZO ESTÁ FUNCIONANDO BEM ATÉ DEMAIS!',
  'Parabenizo o senhor, com todo o respeito e uma quantidade obscena de ressentimento.',
  'O senhor conseguiu deixar nosso setor de inteligência operacional intelectualmente ofendido.',
  'SENHOR, PEÇO DESCULPAS PELO TOM! A CALCULADORA ACABA DE ME DESRESPEITAR PRIMEIRO!',
  'Informo cordialmente que o diretor financeiro está deitado no chão. No caso, eu.',
  'PREZADO CLIENTE, ATÉ O CARIMBO ESTÁ PUTO COM ESSE RELATÓRIO!'
 ],
 cash:[
  'Resgate confirmado, senhor. Sua operação foi encerrada e minha comissão foi devidamente decepcionada.',
  'Prezado cliente, o valor virtual foi liberado. O financeiro solicitou um minuto de silêncio.',
  'Encerramento devidamente processado. Agradeço a visita com a pequena parcela de sinceridade que me resta.',
  'Parabéns, senhor! Seu pedido foi atendido antes de eu inventar uma desculpa.',
  'O resgate consta como concluído. Minha expressão consta como administrativamente insatisfeita.',
  'Sua decisão foi registrada, prezado cliente. O departamento de arrependimento é exclusivamente meu.',
  'Senhor, operação encerrada em conformidade. Finalmente uma frase que conseguimos sustentar.'
 ],
 cashAngry:[
  jegueBordoes[4],
  'RESGATE CONCLUÍDO, SENHOR! O MEU SONHO DE COMPRAR UMA CADEIRA DE DIRETOR FOI ADIADO!',
  'Informo, com absoluto profissionalismo, que o senhor acaba de estragar minhas contas no caderno!',
  'PARABÉNS, PREZADO CLIENTE! MEU CONTADOR ME BLOQUEOU ATÉ NO GRUPO DA FAMÍLIA!',
  'O valor foi liberado. A minha paciência, por decisão administrativa, encontra-se bloqueada.',
  'Senhor, aceite meus cumprimentos e desconsidere o barulho de uma cadeira sendo arrastada.',
  'O encerramento foi autorizado. Vou tirar férias da minha própria escrivaninha por motivos emocionais!',
  'CLIENTE VIP, O RESGATE ESTÁ CORRETO! O QUE NÃO ESTÁ CORRETO É A MERDA DO MEU HUMOR!'
 ],
 auto:[
  'Todas as maletas seguras foram localizadas, senhor. Resgate automático confirmado. Eu, diretor de mim mesmo, estou sem palavras.',
  'PREZADO CLIENTE, O SISTEMA ENCERROU A OPERAÇÃO COM SUCESSO! O MEU CAFÉ ESFRIOU!',
  'Operação integralmente concluída, senhor. Meu relatório agora exige uma explicação que não possuo.',
  'O resgate automático foi processado. O Departamento de Desculpas solicitou recesso.'
 ],
 blocked:[
  jegueBordoes[2],
  'Prezado cliente, não houve sucesso na operação. O departamento responsável prefere o termo surpresa administrativa.',
  'O patrimônio fictício foi bloqueado, senhor. Meu parecer é que houve uma ocorrência de natureza ocorrida.',
  'Senhor, houve uma divergência entre o meu otimismo e o resultado apresentado.',
  'O suporte informa que o chamado foi encaminhado para mim. Eu sou o suporte também.',
  'Lamento o ocorrido. Meu responsável técnico está indisponível porque eu estou atendendo o senhor.',
  'Prezado cliente, o bloqueio foi confirmado. Estou estudando a possibilidade de estudar o caso.',
  'Senhor, o procedimento foi interrompido. O motivo da interrupção está ocupado interrompendo outros procedimentos.',
  'Lamento o resultado na qualidade de diretor. Na qualidade de estagiário, já anotei no caderno.'
 ],
 firstTrap:[
  'Senhor, sequer finalizamos o protocolo e já houve um incidente. Isso é um recorde administrativo.',
  'Prezado cliente, o primeiro quadrado já foi bloqueado. Estou acrescentando mais uma página no meu manual de desculpas.',
  'A operação foi encerrada antes de meu café ficar pronto. Um caso extremamente breve, senhor.',
  'Senhor, passei direto de boas-vindas a considerações finais. Nem deu tempo de ajeitar a gravata.',
  'Houve uma falha de planejamento na primeira página do planejamento, prezado cliente.',
  'PREZADO CLIENTE, O INCIDENTE OCORREU NO PRIMEIRO CLIQUE! NEM O CARIMBO ESTAVA PRONTO!'
 ],
 low:[
  'Prezado cliente, o saldo fictício encontra-se reduzido. O relatório financeiro está à disposição para conferência.',
  'Senhor, o sistema confirmou um bloqueio e um saldo baixo. Até o departamento de justificativas ficou sem orçamento.',
  'Registrei a perda e o saldo reduzido. Estou fazendo as contas numa embalagem de biscoito.',
  'A operação foi bloqueada, senhor. A situação do saldo exige uma pausa no expediente, não uma explicação inventada.',
  'Prezado cliente, seu saldo virtual está reduzido. O extrato está disponível, porque até a minha planilha ficou preocupada.'
 ],
 zero:[
  'Prezado cliente, seu saldo fictício foi zerado. Meu atendimento acaba de entrar em manutenção emocional.',
  'SENHOR, O SALDO ESTÁ ZERADO! ATÉ O PAPEL DA IMPRESSORA PEDIU DEMISSÃO!',
  'Encerramento confirmado, senhor. Estou fechando meu expediente. Vou só virar a cadeira e deitar na cama.',
  'Prezado cliente, o relatório final está pronto. A minha reputação, como de costume, está confidencial.',
  'A operação foi encerrada por ausência de créditos virtuais. O diretor financeiro está fingindo ser uma planta.',
  'Senhor, o saldo fictício chegou a zero. O contador solicitou que este relatório fosse enviado sem o nome dele.',
  'Atendimento encerrado, prezado cliente. O Jegue agradece a compreensão e lamenta não possuir explicações compreensíveis.'
 ]
}
