import {cpSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
cpSync('node_modules/ara3d-data/assets','public/figure',{recursive:true})
mkdirSync('public/thumb',{recursive:true})
for(let file of readdirSync('catalog')){
 const bundle=JSON.parse(readFileSync('catalog/'+file,'utf8'))
 for(let [name,webp] of Object.entries(bundle)){
 if(!/^[01]-[a-z]+-\d+\.webp$/.test(name))throw Error('Invalid preview name')
 writeFileSync('public/thumb/'+name,Buffer.from(webp,'base64'))
 }
}
for(const [path,name] of [['lucide','lucide'],['@fontsource/be-vietnam-pro','be-vietnam-pro'],['@fontsource/playfair-display','playfair-display'],['three','three']]){
 cpSync('node_modules/'+path+'/LICENSE','public/figure/'+name+'-LICENSE.txt')
}
