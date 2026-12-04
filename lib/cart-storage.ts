import { weightOptions } from "./pricing";

/** Tarayıcıdaki sepet kaydı (ana sayfa, ürün sayfası, sepet ve hesap sayfası aynı kaydı kullanır). */
export type CartLine={productId:string;weight:string;qty:number};
const KEY="benli-cart";

export function readCart():CartLine[]{
 try{
  const raw=JSON.parse(localStorage.getItem(KEY)||"[]");
  return Array.isArray(raw)?raw.filter((x:CartLine)=>x&&typeof x.productId==="string"&&weightOptions.includes(String(x.weight) as typeof weightOptions[number])&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<100):[];
 }catch{return []}
}

/** Ürünleri sepete ekler; stok sınırını aşanları atlar. Eklenen satır sayısını döndürür. */
export function addLinesToCart(lines:{productId:string;weight:string;qty:number;stock:number}[]):number{
 const cart=readCart();let added=0;
 for(const l of lines){
  if(!weightOptions.includes(l.weight as typeof weightOptions[number])||l.qty<1)continue;
  const inCart=cart.filter(c=>c.productId===l.productId).reduce((n,c)=>n+c.qty,0);
  const qty=Math.min(l.qty,Math.max(0,l.stock-inCart),99);
  if(qty<1)continue;
  const found=cart.find(c=>c.productId===l.productId&&c.weight===l.weight);
  if(found)found.qty=Math.min(99,found.qty+qty);else cart.push({productId:l.productId,weight:l.weight,qty});
  added++;
 }
 try{localStorage.setItem(KEY,JSON.stringify(cart))}catch{return 0}
 return added;
}
