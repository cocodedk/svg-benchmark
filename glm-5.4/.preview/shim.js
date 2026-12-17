const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');
const m=html.match(/<script>([\s\S]*?)<\/script>/);
const mk=(tag)=>({tag,attrs:{},children:[],parentNode:null,
  setAttribute(k,v){this.attrs[k]=String(v);},
  getAttribute(k){return this.attrs[k];},
  appendChild(c){c.parentNode=this;this.children.push(c);return c;},
  serialize(){const a=Object.entries(this.attrs).map(([k,v])=>` ${k}="${String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;')}"`).join('');
    return `<${this.tag}${a}${this.children.length?'>'+this.children.map(c=>typeof c==='string'?c:c.serialize()).join('')+`</${this.tag}>`:' />'}`;}
});
const document={createElementNS:(ns,t)=>mk(t),createElement:(t)=>mk(t),body:mk('body')};
const window={};
new Function('document','window',m[1])(document,window);
process.stdout.write(document.body.children[0].serialize());
