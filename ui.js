import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/playfair-display/500.css'
import '@fontsource/playfair-display/600-italic.css'
import {createElement,Coffee,CircleHelp,PersonStanding,ScanFace,Rotate3d,Camera,Undo2,Play,Shuffle,Heart,Tv,Shirt,Maximize,Check,UserRound,Watch,Gem,Trash2,Diamond,Sparkles,Square} from 'lucide'
import {colors,apply,catalog,costume} from './fashion.js'
const icons={Coffee,CircleHelp,PersonStanding,ScanFace,Rotate3d,Camera,Undo2,Play,Shuffle,Heart,Tv,Shirt,Maximize,Check,UserRound,Watch,Gem,Trash2,Diamond,Sparkles,Square}
const $=s=>document.querySelector(s)
const read=(k,def)=>{try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}}
const icon=name=>createElement(icons[name]).outerHTML
const tabs=[['Bộ đồ','Sparkles',['look']],['Quần áo','Shirt',['top','bottom','jacket','shoe']],['Diện mạo','UserRound',['face','beauty','hair']],['Phụ kiện','Gem',['glasses','jewel','ears','wrist','extra']],['Đã lưu','Heart',['saved']]]
const titles={top:'Áo',bottom:'Quần & váy',jacket:'Áo khoác',shoe:'Giày dép',hair:'Tóc',face:'Gương mặt',glasses:'Kính',jewel:'Dây chuyền',wrist:'Tay',ears:'Hoa tai',extra:'Mũ & tai nghe',beauty:'Trang điểm'}
const hairColors=['#201919','#452c29','#7d4d34','#b88047','#efd8a3','#cf7852','#a83533','#ae6f95','#63558b','#496381','#9e9b99','#e3dfde']
const fabrics=[['','Nguyên bản'],['satin','Satin'],['linen','Lanh'],['denim','Denim'],['velvet','Nhung'],['leather','Da'],['pinstripe','Kẻ sọc'],['damask','Gấm']]
const pick=list=>list[Math.floor(Math.random()*list.length)]
let timer
export function toast(msg,ms=2100){
 clearTimeout(timer);let el=$('#status');el.hidden=!msg;el.textContent=msg
 if(ms)timer=setTimeout(()=>el.hidden=true,ms)
}
export function init(actions){
 for(let node of document.querySelectorAll('i[data-i]'))node.outerHTML=icon(node.dataset.i)
 let s=read('mo-v3-current',costume(0)),saved=read('mo-v3-saved',[]),tab=0,category='look',history=[],zoom=0
 function persist(k,data){try{localStorage.setItem(k,JSON.stringify(data));return true}catch{toast('Bộ nhớ trình duyệt đã đầy.');return false}}
 function button(host,text,active,onClick,cls=''){
 let el=document.createElement('button');el.innerHTML=text;el.className=cls;el.classList.toggle('on',active);el.onclick=onClick;el.setAttribute('aria-pressed',String(active));host.append(el);return el
 }
 function focus(i){
 zoom=i;actions.focus(i)
 $('#portrait').classList.toggle('on',i===1);$('#full').classList.toggle('on',i===0)
 }
 function selectZoom(){
 focus(['face','hair','beauty','ears','glasses','extra'].includes(category)?1:category==='shoe'?2:category==='jewel'||category==='top'?3:0)
 }
 function change(data,remember=true){
 if(remember)history=[...history.slice(-23),s]
 s=data;update();actions.make(s)
 }
 function update(reset=false){
 let c=catalog(s.sex)
 for(let el of document.querySelectorAll('[data-sex]'))el.classList.toggle('on',+el.dataset.sex===s.sex)
 $('#undo').disabled=!history.length
 const nav=$('#tabs'),groups=$('#groups'),list=$('#list'),swatches=$('#swatches'),fabric=$('#fabrics')
 let old=reset?0:list.scrollTop,x=reset?0:list.scrollLeft,gx=groups.scrollLeft,fx=fabric.scrollLeft,sx=swatches.scrollLeft
 for(let el of [nav,groups,list,swatches,fabric])el.replaceChildren()
 tabs.forEach(([label,ic,keys],i)=>button(nav,icon(ic)+label,tab===i,()=>{tab=i;category=keys[0];update(true);groups.scrollLeft=0;selectZoom()}))
 if(tabs[tab][2].length>1)for(let key of tabs[tab][2])button(groups,key==='beauty'&&s.sex?'Râu':titles[key],key===category,()=>{category=key;update(true);selectZoom()})
 groups.scrollLeft=gx
 let key=category
 if(key==='saved'){
 if(!saved.length)list.innerHTML='<p>Chưa có bản phối nào.<br>Thử một bộ đồ và nhấn “Lưu bản phối”.</p>'
 saved.forEach((entry,i)=>{
 let btn=button(list,'<span class="pic"><img alt="" src="'+entry.img+'"><em title="Xóa bản phối">'+icon('Trash2')+'</em></span>Bản phối '+(entry.id),JSON.stringify(entry.data)===JSON.stringify(s),()=>change(entry.data),'card')
 btn.querySelector('em').onclick=e=>{e.stopPropagation();saved.splice(i,1);persist('mo-v3-saved',saved);update()}
 })
 }else for(let i=0;i<c[key].length;i++){
 const [name,id]=c[key][i]
 const on=key==='look'?s.lookNumber===i&&s.look===id:s[key]===id&&!(s.look!=='none'&&['top','bottom','jacket'].includes(key))
 let image='<img alt="" loading="lazy" src="/thumb/'+(['shoe','ears','wrist'].includes(key)?0:s.sex)+'-'+key+'-'+i+'.webp">'
 if(id==='none'&&key!=='beauty')image='<span>—</span>'
 let el=button(list,'<span class="pic">'+image+(on?'<b>'+icon('Check')+'</b>':'')+'</span>'+name,on,()=>{
 let next=key==='look'?{...costume(s.sex,i),face:s.face,beauty:s.beauty}:apply(s,key,id)
 change(next);selectZoom()
 },'card')
 el.title=name
 }
 list.scrollTop=old;list.scrollLeft=x
 if(['top','bottom','jacket'].includes(key)&&s[key]!=='none'){
 for(let [value,label] of fabrics)button(fabric,label,s.look==='none'&&s[key+'Fabric']===value,()=>change({...s,look:'none',[key+'Fabric']:value}))
 }
 fabric.scrollLeft=fx
 if(['top','bottom','jacket','shoe','hair','look'].includes(key)&&s[key]!=='none'&&!(s.look!=='none'&&key==='jacket')){
 let palette=key==='hair'?hairColors:colors
 for(let color of palette){
 let b=button(swatches,'',s[key+'Color']===color,()=>{let next={...s,[key+'Color']:color};if(['top','bottom','jacket'].includes(key))next.look='none';change(next)})
 b.style.backgroundColor=color;b.title='Màu '+color;b.setAttribute('aria-label',b.title)
 }
 swatches.scrollLeft=sx
 }
 }
 for(let el of document.querySelectorAll('[data-sex]'))el.onclick=()=>{if(+el.dataset.sex!==s.sex){change(costume(+el.dataset.sex));selectZoom()}}
 $('#undo').onclick=()=>{if(history.length)change(history.pop(),false)}
 $('#random').onclick=()=>{let c=catalog(s.sex),next=costume(s.sex,Math.floor(Math.random()*12));next.hair=pick(c.hair)[1];next.hairColor=pick(hairColors);next.lookColor=pick(colors);tab=0;category='look';change(next);focus(0)}
 $('#save').onclick=()=>{
 let img=actions.capture(true)
 if(!img)return
 if(saved.length>=18)return toast('Đã đủ 18 bản phối. Hãy xóa một bản cũ.')
 let entries=[{data:s,id:(saved[0]?.id||0)+1,img},...saved]
 if(persist('mo-v3-saved',entries)){saved=entries;update();toast('Đã lưu vào tủ đồ')}
 }
 $('#photo').onclick=()=>{
 let img=actions.capture(false)
 if(img){let a=document.createElement('a');a.href=img;a.download='Mo-Atelier-'+Date.now()+'.jpg';a.click()}
 }
 $('#portrait').onclick=()=>focus(1);$('#full').onclick=()=>focus(0)
 $('#spin').onclick=()=>actions.rotate(!$('#spin').classList.contains('on'))
 $('#walk').onclick=()=>actions.show(!$('#walk').classList.contains('on'))
 update();actions.make(s)
 return {commit:data=>persist('mo-v3-current',data),show:v=>{$('#walk').classList.toggle('on',v);$('#walk').innerHTML=icon(v?'Square':'Play')+(v?'Dừng diễn':'Trình diễn')},rollback:data=>{s=data;update()}}
}
for(let el of document.querySelectorAll('#groups,#swatches,#fabrics,#list')){
 el.addEventListener('wheel',e=>{
 if(el.scrollWidth>el.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){el.scrollLeft+=e.deltaY;e.preventDefault()}
 },{passive:false})
}
