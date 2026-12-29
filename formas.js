/* Regras compartilhadas pela pesquisa e pela contagem offline. */
function regrasJaponesas(){
 const rows=[];
 function add(tag,end,replacements){
  for(const [suffix,label] of replacements)rows.push([tag,end,suffix,label]);
 }
 function verb(tag,end,base,neg,te,ta,cond,vol,extra=[]){
  add(tag,end,[
   [base+'ます','polido'],[base+'ません','negativo polido'],[base+'ました','passado polido'],[base+'ませんでした','passado negativo polido'],
   [base+'ましょう','convite'],[neg+'ない','negativo'],[neg+'なかった','passado negativo'],[neg+'なくて','conexão negativa'],
   [neg+'ないで','sem fazer'],[neg+'なければ','condicional negativo'],[te,'forma て'],[ta,'passado'],[ta+'ら','condicional'],[ta+'り','enumeração'],
   [cond+'ば','condicional'],[vol,'volitivo'],[te+'いる','estado ou ação em curso'],[te+'いた','estado ou ação no passado'],
   [te+'います','estado ou ação em curso, polido'],[te+'いました','estado ou ação no passado, polido'],[te+'いない','estado ou ação negada'],
   [te+'ください','pedido'],[base+'たい','desejo'],[base+'たかった','desejo no passado'],[base+'たくない','desejo negado'],...extra
  ]);
 }
 for(const [tag,end,neg,base,te,e,o] of [
  ['v5u','う','わ','い','って','え','お'],['v5k','く','か','き','いて','け','こ'],['v5k-s','く','か','き','って','け','こ'],
  ['v5g','ぐ','が','ぎ','いで','げ','ご'],['v5s','す','さ','し','して','せ','そ'],['v5t','つ','た','ち','って','て','と'],
  ['v5n','ぬ','な','に','んで','ね','の'],['v5b','ぶ','ば','び','んで','べ','ぼ'],['v5m','む','ま','み','んで','め','も'],['v5r','る','ら','り','って','れ','ろ']
 ])verb(tag,end,base,neg,te,te[0]+(te[1]==='で'?'だ':'た'),e,o+'う',[[e+'る','potencial'],[neg+'れる','passiva'],[neg+'せる','causativa']]);
 verb('v1','る','','','て','た','れ','よう',[['られる','potencial ou passiva'],['させる','causativa']]);
 for(const [tag,end] of [['vs',''],['vs-i','する']]){
  verb(tag,end,'し','し','して','した','すれ','しよう',[['される','passiva'],['させる','causativa']]);
  if(!end)add(tag,end,[['する','verbo com する']]);
 }
 verb('vk','来る','来','来','来て','来た','来れ','来よう',[['来られる','potencial ou passiva']]);
 verb('vk','くる','き','こ','きて','きた','くれ','こよう',[['こられる','potencial ou passiva']]);
 add('adj-i','い',[['かった','passado'],['くない','negativo'],['くなかった','passado negativo'],['ければ','condicional'],['くて','forma de ligação'],['く','forma adverbial']]);
 return rows;
}
