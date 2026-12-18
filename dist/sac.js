const sac=(()=>{
 const agents=['Urubu','Comandante Urubaldo','Jegue das InfoCC','Mico Trader']
 const games=['Fortune Vulture','Avião do Loss','CPF Minado','FaliTrade']
 const pics=['','loss/urubaldo.webp','mines/jegue.webp','falitrade/mico.webp?v=2']
 const cases=[
 [1,'Paguei pela janela. Veio uma dobra.','Escolhi a janela pra ver Salvador lá de cima. O comandante abriu um furinho com a ponta da caneta.','E o senhor viu Salvador? Porque eu vi. Tava escrito no verso da folha, logo depois de “local de nascimento”.','Pois é. A gente ia usar papel em branco, mas aí perdia o mapa.'],
 [3,'Minha mãe apareceu na mentoria','Comprei a aula de renda passiva. No meio da live ouvi minha mãe gritar que o almoço tava pronto. Moro em outra cidade.','Meu aluno, nossas mães estão no mesmo grupo. A minha grava o áudio e as outras distribuem. É assim que se escala um negócio!','Inclusive o feijão de hoje é patrocinado pela sua. A minha entrou com o gás.'],
 [0,'O prêmio foi uma coxa que já era minha','Reconheci a mordida na coxa de frango. Era a marmita que sumiu da geladeira da firma.','Rapaz, que alegria! Três meses procurando o dono. Vou descontar só a armazenagem.','Teu pote tá comigo. A tampa tá em outra rodada.'],
 [2,'A maleta veio cheia de boleto','Abri a maleta e tinha um boleto vencido com meu nome. Eu nem tinha aberto as outras.','Prezado cliente, o senhor pediu para consultar as pendências. Tomamos a liberdade de trazer a mais urgente até o senhor.','O senhor prefere falar com o gerente? Por gentileza, aguarde eu trocar de gravata.'],
 [0,'Cadê a outra metade da herança?','O testamento dizia metade pra mim e metade pro Urubu. Recebi só uma folha rasgada.','Lê de novo, meu filho. Metade DO TESTAMENTO. Tua parte tem até a assinatura.','Se juntar as duas metades dá pra ler o nome do herdeiro. Começa com U.'],
 [1,'Minha mala chegou antes do avião','Ainda tava colocando o cinto quando vi minha mala passando pela janela, sentido chão.','Isso é prioridade de desembarque, meu patrão. Normalmente a gente cobra por fora.','Pode ficar tranquilo que o senhor vai encontrar ela já já.'],
 [2,'O gerente é o mesmo jegue','Pedi pra falar com o superior. O atendente subiu numa cadeira e disse “pois não?”.','Senhor, a partir daquele momento eu estava dois degraus acima na hierarquia.','A escada de cinco degraus é de uso exclusivo da presidência.'],
 [3,'A Porsche veio buscar o professor','A aula era sobre comprar o primeiro carrão. No minuto oito entrou um homem com a chave reserva.','Aquilo foi uma participação especial do meu sócio de mobilidade. Ele entra com o carro e eu com a diária.','A aula de amanhã vai ser no ônibus. Tema da live é diversificação de frota.'],
 [1,'A chuva apagou meu destino','Meu bilhete dizia Recife. Caiu uma gota e agora só dá pra ler “Re”.','Por isso que eu falei pra embarcar de lápis. Agora a gente vai ter que ir de ré.','O copiloto tá com uma borracha. Se der certo, a gente volta pro ponto de partida.'],
 [0,'Quero as imagens da câmera','O saldo sumiu. Fui ver a gravação e só aparece o Urubu tapando a câmera com uma asa.','Tá vendo como funciona? A câmera pegou até os detalhe da pena.','Mandei o vídeo em câmera lenta. Agora dá pra ver teu dinheiro indo embora mais devagar.'],
 [3,'O gráfico do print tava de cabeça pra baixo','Girei o celular e o lucro de seis meses virou uma ladeira.','Meu aluno, você acaba de descobrir o módulo avançado de mudança de perspectiva!','Trava a rotação da tela. Foi assim que eu estabilizei meus resultados.'],
 [2,'Fiquei quarenta minutos ouvindo um forró','O atendimento disse que ia me transferir pro financeiro. Tocou um álbum inteiro e ninguém atendeu.','Prezado senhor, o financeiro toca sanfona. Durante o solo ele fica impossibilitado de atender.','O senhor deu sorte. Na sexta o jurídico traz a zabumba.']
 ]
 const face=i=>i?'<img class="sac-face" alt="" src="assets/'+pics[i]+'">':'<span class="sac-face bird"></span>'
 function mount(){
 const chat=icon('M21 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4ZM9 11h.1m3 0h.1m3 0h.1')
 main.insertAdjacentHTML('beforeend','<button id="sac-link">'+chat+'<span>Reclame Aqui <em>Não</em><small>Seu problema é muito importante pra gente. Anotar.</small></span>'+arrow+'</button><dialog id="sac" aria-labelledby="sac-title"><div class="sac-top"><b>OUVIDORIA • TUDONOSSO777</b><form method="dialog"><button aria-label="Fechar ouvidoria">'+closeIcon+'</button></form></div><div class="sac-body"><h2 id="sac-title">Reclame Aqui <em>Não</em></h2><p>Quem atende é justamente quem fez a cagada.</p><div id="sac-tabs"></div><div id="sac-feed"></div><footer>Atendimento de paródia. Todos os relatos são inventados e suas escolhas ficam só nesta página.</footer></div></dialog>')
 const dialog=$('#sac'),tabs=$('#sac-tabs'),feed=$('#sac-feed'),appeals=new Set()
 function render(filter){
 Array.from(tabs.children).forEach((el,n)=>el.setAttribute('aria-pressed',String(n===filter)))
 feed.replaceChildren()
 cases.forEach(([i,title,body,response,reply],id)=>{
 if(filter&&i!==filter-1)return
 const card=document.createElement('article')
 card.innerHTML='<small>'+games[i]+'</small><h3>'+title+'</h3><p>'+body+'</p><div class="sac-answer">'+face(i)+'<div><b>'+agents[i]+'</b><p>'+response+'</p></div></div><button class="sac-appeal">Falar com o gerente</button><div class="sac-final" hidden><b>'+agents[i]+' • Gerência</b><p>'+reply+'</p></div>'
 const btn=card.querySelector('button'),final=card.lastElementChild
 function toggle(open){final.hidden=!open;btn.setAttribute('aria-expanded',String(open));btn.textContent=open?'Ocultar réplica':'Falar com o gerente';if(open)appeals.add(id);else appeals.delete(id)}
 toggle(appeals.has(id));btn.onclick=()=>toggle(final.hidden)
 feed.append(card)
 })
 }
 ;['Todos',...games].forEach((name,index)=>{const button=document.createElement('button');button.textContent=name;button.onclick=()=>render(index);tabs.append(button)})
 $('#sac-link').onclick=()=>{render(0);dialog.showModal();dialog.scrollTop=0}
 }
 return {mount}
})()
