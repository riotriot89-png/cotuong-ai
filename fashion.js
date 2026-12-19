import * as T from 'three'
export const colors=['#751831','#203f34','#181821','#f2e5cd','#2c425b','#976556','#c79757','#bcc2cc','#a05578','#697d87','#68328c','#bc3821']
const looks=[
[
['Dạ tiệc','toigo_halter_dress_midi','heels','elvs_reverse_french_braid_bun','#951733','pearl_necklace'],
['Hồng phấn','toigo_dress_with_tiered_skirt','heels','toigo_inverted_bob','#e7a8a8','fine_pendant'],
['Rive Gauche','toigo_female_double-breasted_suit','loafers','toigo_blunt_bob_with_bangs','#f5e2c9','sunglasses_sleek'],
['Nhung đêm','toigo_halter_dress_with_fluted_skirt','heels','elvs_french_braid_variation','#154838','gold_necklace'],
['Ánh bạc','aethelraed_flapper_dress','heels','toigo_curled_under_bob','#ffffff','bangles'],
['Bình minh','toigo_strapless_ruffle_top_dress','heels','ponytail01','#dea25b','fine_pendant'],
['Thành thị','female_casualsuit01','sneakers','bob02','#ffffff','watch_gold'],
['Thiên thanh','toigo_female_suit','heels','long01','#6688a9','pearl_necklace'],
['Dạo phố','female_casualsuit02','tall_boots','braid01','#ffffff','sunglasses'],
['Mùa lễ hội','mindfront_kimono','sandals','rehmanpolanski_hair_bun_brown','#ffffff',''],
['Mực tím','toigo_bodice_dress_with_lace_ruffle_skirt','heels','toigo_inverted_bob_with_bangs','#553150','fine_pendant'],
['Sân tập','female_sportsuit01','sneakers','ponytail01','#ffffff','headphones']
],
[
['Tuxedo','toigo_suit_with_dinner_jacket','oxfords','short02','#272531','watch_gold'],
['Công sở','male_elegantsuit01','loafers','short04','#ffffff','watch_silver'],
['Promenade','male_casualsuit02','sneakers','short01','#ffffff','aviators'],
['Oxford','toigo_male_double-breasted_suit','oxfords','short03','#445375','watch_gold'],
['Bến cảng','male_casualsuit01','sandals','short02','#ffffff','sunglasses'],
['Chạng vạng','male_casualsuit04','combat_boots','short04','#ffffff','gold_chains'],
['Sâm panh','toigo_suit_with_jacket_and_bowtie','loafers','short01','#ead7b8','watch_gold'],
['Ngoại ô','male_casualsuit03','sneakers','short03','#ffffff','headphones'],
['Phố cổ','male_casualsuit05','loafers','short02','#ffffff','sunglasses_sleek'],
['Phá cách','mindfront_kimono','sandals','short04','#ffffff',''],
['Đường phố','male_casualsuit06','sneakers','short01','#ffffff','watch_silver'],
['Đồng','toigo_suit_with_dinner_jacket','oxfords','short04','#91654a','aviators']
]]
export function catalog(sex){
 return {
 look:looks[sex],
 top:[['Sơ mi lụa','silk_blouse'],['Áo ba lỗ','tank_top'],['Áo ren','lace_top'],['Áo peplum','peplum_top'],['Áo thun rộng','oversized_tee'],['Cổ Cuba','camp_shirt'],['Họa tiết biển','tropical_short_shirt'],['Sơ mi hè','uniform_camp_shirt'],['Áo kỹ thuật','techwear_jacket'],['Áo bóng rổ','basketball_jersey'],['Sơ mi dài','uniform_shirt_long'],['Đua xe','racer_casual_shirt']],
 bottom:[['Quần âu','trousers'],['Jeans rộng','baggy_jeans'],['Váy midi','pencil_skirt_midi'],['Quần túi hộp','cargo_pants'],['Váy ngắn','fitted_mini_skirt'],['Quần lửng','resort_shorts'],['Váy dài','pencil_skirt_maxi'],['Quần vest','suit_trousers'],['Quần thể thao','techwear_pants'],['Short kaki','cargo_shorts']],
 jacket:[['Không khoác','none'],['Blazer','suit_jacket'],['Măng tô','overcoat'],['Khoác lông','fur_jacket'],['Biker','biker_vest'],['Đua xe','racing_jacket'],['Đua xe dài','racing_jacket_long']],
 shoe:[['Cao gót','heels'],['Thể thao','sneakers'],['Bốt cao','tall_boots'],['Giày lười','loafers'],['Oxford','oxfords'],['Chiến binh','combat_boots'],['Dép quai','sandals'],['Dép lê','slides'],['Dép biển','flipflops'],['Cổ thấp','shoes01'],['Cổ cao','shoes02'],['Cổ điển','shoes04']],
 hair:[['Búi Pháp','elvs_reverse_french_braid_bun'],['Bob lệch','toigo_inverted_bob'],['Tóc dài','long01'],['Tết đôi','elvs_double_mh_braid'],['Bob mái bằng','toigo_blunt_bob_with_bangs'],['Đuôi ngựa','ponytail01'],['Búi cao','rehmanpolanski_hair_bun_brown'],['Uốn cụp','toigo_curled_under_bob'],['Tết Pháp','elvs_french_braid_variation'],['Tết dài','braid01'],['Bob ngắn','bob02'],['Bob mái','toigo_inverted_bob_with_bangs'],['Tóc ngắn I','short01'],['Tóc ngắn II','short02'],['Tóc ngắn III','short03'],['Tóc ngắn IV','short04'],['Xoăn xù','afro01'],['Sát da đầu','buzz']],
 glasses:[['Không kính','none'],['Kính mát','sunglasses'],['Gọng mảnh','sunglasses_sleek'],['Phi công','aviators'],['Thể thao','goggles']],
 jewel:[['Không đeo','none'],['Ngọc trai','pearl_necklace'],['Mặt dây','fine_pendant'],['Dây vàng','gold_necklace'],['Dây dài','gold_necklace_long'],['Đa tầng','gold_chains'],['Cuban','cuban_chain'],['Thánh giá','silver_cross']],
 wrist:[['Không đeo','none'],['Vàng','watch_gold'],['Bạc','watch_silver'],['Vòng tay','bangles'],['Hạt đá','wrist_beads'],['Nhẫn','gold_ring']],
 ears:[['Không đeo','none'],['Nụ nhỏ','studs'],['Ngọc trai','pearl_drops'],['Khoen nhỏ','small_hoops'],['Khoen lớn','big_hoops']],
 extra:[['Không đội','none'],['Tai nghe','headphones'],['Bê rê','beret'],['Cao bồi','cowboy_hat'],['Fedora','fedora01'],['Fedora lệch','fedora_cocked']],
 face:[['Trà','0'],['Mật ong','1'],['Cacao','2'],['Ô liu','3']],
 beauty:sex?[['Cạo sạch','none'],['Râu lún phún','stubble'],['Râu ngắn','short_beard'],['Râu dê','goatee'],['Râu quai nón','full_beard']]:[['Mộc','none'],['Đỏ nhung','red'],['Cam đào','coral'],['Hồng','pink'],['Mận','plum'],['Nude','nude'],['Đỏ mọng','berry']]
 }
}
export function costume(sex,i=0){
 const c=catalog(sex),[,look,shoe,hair,lookColor,prop]=c.look[i]
 let s={sex,look,shoe,hair,lookColor,top:sex?'uniform_shirt_long':'silk_blouse',bottom:sex?'suit_trousers':'pencil_skirt_midi',jacket:'none',extra:'none',glasses:'none',jewel:'none',wrist:'none',ears:sex?'none':'pearl_drops',face:'0',beauty:sex?'none':'red',hairColor:sex?'#2a201e':'#452c29',shoeColor:'#2f2023',topColor:'#f3e1cf',bottomColor:'#262433',jacketColor:'#704031',topFabric:'',bottomFabric:'',jacketFabric:''}
 for(let k of ['glasses','jewel','wrist','extra'])if(c[k].some(v=>v[1]===prop))s[k]=prop
 s.lookNumber=i;return s
}
export function apply(s,k,v){
 if(k==='look'){
 let out=costume(s.sex,catalog(s.sex).look.findIndex(l=>l[1]===v))
 return {...out,face:s.face,beauty:s.beauty}
 }
 let n={...s,[k]:v}
 if(['top','bottom','jacket'].includes(k))n.look='none'
 return n
}
export function options(s){
 const male=!!s.sex,custom=s.look==='none',origin=['asian','caucasian','african','caucasian'][s.face],mix=[[.84,.16,0],[.23,.77,0],[.13,.09,.78],[.44,.4,.16]][s.face]
 const accessories=[s.glasses,s.jewel,s.wrist,s.extra].filter(v=>v!=='none'&&!v.startsWith('fedora'))
 const garmentStyles={}
 if(custom)for(let k of ['top','bottom','jacket'])if(s[k]!=='none')garmentStyles[s[k]]={color:s[k+'Color'],...(s[k+'Fabric']?{pattern:s[k+'Fabric']}:{}),color2:'#b9956b'}
 const makeup=s.beauty==='none'||male?0:.64
 return {name:'Atelier',gender:s.sex,age:male?.52:.478,muscle:male?.55:.37,weight:male?.46:.39,height:.68,proportions:.72,asian:mix[0],caucasian:mix[1],african:mix[2],attractiveness:.81,skin:'young_'+origin+(male?'_male':'_female'),skinTint:s.face==='3'?'#dda77e':'#ffffff',eyes:['blackbrown','green','brown','grey'][s.face],eyebrows:male?'eyebrow001':'eyebrow005',eyelashes:male?'eyelashes01':'eyelashes03',modifiers:male?{'head/head-square':.16}:{'head/head-oval':.34,'eyes/eye-scale':.15,'head/head-scale-horiz':-.08},makeup,eyeMakeup:'soft',lipstick:makeup?s.beauty:'auto',facialHair:male?s.beauty:'none',hair:s.hair,hairTint:s.hairColor,hairColor:s.hairColor,earrings:s.ears,earringMetal:'gold',accessories,hat:s.extra.startsWith('fedora')?s.extra:'none',outfit:s.look,outfitTint:s.lookColor,top:s.top,bottom:s.bottom,jacket:s.jacket,garmentStyles,shoes:s.shoe,faceShapes:true}
}
export function couture(hero,s){
 hero.scene.traverse(o=>{
 if(!o.isMesh)return
 const m=o.material
 // Keep blinking and expression shapes, omit unused speech shapes.
 if(o.morphTargetDictionary&&o.geometry.morphAttributes.position){
 let pairs=Object.entries(o.morphTargetDictionary).filter(([key])=>/blink|smile|cheek|squint|mouthDimple|browInnerUp/i.test(key))
 if(pairs.length){
 let morph=o.geometry.morphAttributes
 for(let key of Object.keys(morph))morph[key]=pairs.map(([,i])=>morph[key][i])
 o.morphTargetDictionary=Object.fromEntries(pairs.map(([name],i)=>[name,i]))
 o.morphTargetInfluences=pairs.map(()=>0)
 }
 }
 o.frustumCulled=false;o.castShadow=!m.transparent;o.receiveShadow=false
 if(m.map)m.map.anisotropy=4
 if(m.name==='Skin'){m.color.set(0xfff4f3);m.roughness=.67}
 if(m.name==='Hair'){m.alphaTest=.32;m.roughness=.55;m.side=T.DoubleSide}
 if(m.name==='Eyes'){m.roughness=.18;m.envMapIntensity=1.5}
 if(/Gold|Pearl|Silver|chain/i.test(m.name))m.envMapIntensity=1.6
 if(m.name==='Outfit'){
 let fine=s.look.includes('dress')
 m.roughness=fine?.42:.67
 if(fine){
 const satin=new T.MeshPhysicalMaterial()
 T.MeshStandardMaterial.prototype.copy.call(satin,m)
 satin.sheen=.72;satin.sheenColor.copy(m.color).lerp(new T.Color(0xffffff),.33);satin.sheenRoughness=.49
 o.material=satin;m.dispose()
 }}
 })
}
