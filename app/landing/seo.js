import {tagFor} from "./design";

function children(block){
  return block.items.filter(it=>!(it.hideDesktop&&it.hidePhone)).sort((a,b)=>a.column-b.column);
}
function explicitH1(block){
  if(block.type==="container")return children(block).some(explicitH1);
  return block.headingTag==="h1"||block.tag==="h1";
}
export function primaryHeading(blocks){
  if(blocks.some(explicitH1))return null;
  return blocks.find(b=>!b.headingTag&&(b.type==="hero"?b.items[0]?.title:b.title))?.id;
}
export function findForm(blocks){
  for(const block of blocks){
    if(block.hidden)continue;
    if(block.type==="contact")return {data:block,owner:block.id};
    if(block.type==="container"){
      for(const [index,item] of block.items.entries()){
        if(item.widget==="form")return {data:item,owner:block.id,index};
        if(item.type==="container"){
          const child=findForm([item]);
          if(child)return child;
        }
      }
    }
  }
}
export function publishedLayout(page){
  const visible=page.blocks.filter(b=>!b.hidden);
  const contact=visible.find(b=>b.type==="contact");
  const form=contact||findForm(visible)?.data;
  const popupOnly=page.popupForm&&page.popupOnly;
  function withoutForm(b){
    if(b.type!=="container")return b;
    return {...b,items:b.items.filter(item=>item!==form).map(withoutForm)};
  }
  const banner=!popupOnly&&page.design==="Forest"&&page.formPlacement!=="Lower section only"&&contact&&visible.find(b=>b.type==="hero");
  const rendered=popupOnly?visible.filter(b=>b!==form).map(withoutForm):
    banner&&page.formPlacement==="Banner only"?visible.filter(b=>b!==contact):visible;
  return {contact,form,banner,rendered,heading:primaryHeading(rendered)};
}

export function seoReport(page){
  const {rendered,heading,banner,contact}=publishedLayout(page);
  const headings=[],warnings=[];
  let image=page.shareImage,missingAlt=0;
  function photo(item){
    if(!item?.image&&!item?.mobile)return;
    image ||= item.image||item.mobile;
    if(!item.decorative&&!item.alt?.trim())missingAlt++;
  }
  function add(tag,title){
    if(title&&/^h[1-6]$/.test(tag))headings.push({tag,title});
  }
  function visit(b){
    if(b.type==="container"){children(b).forEach(visit);return}
    if(b.widget){
      if(b.widget==="image")photo(b);
      if(b.widget==="form")add("h2",b.title);
      if(b.widget==="heading"||b.widget==="text")add(tagFor(b.tag,b.widget==="heading"?"h2":"p"),b.widget==="text"?b.body:b.title);
      return;
    }
    const title=b.type==="hero"?b.items[0]?.title:b.title;
    add(tagFor(b.headingTag,b.id===heading?"h1":"h2"),title);
    if(b.type==="hero"&&banner)add("h2",page.formHeading||contact.title);
    if(b.type==="story")photo(b);
    if(["hero","gallery","floor","cards"].includes(b.type))b.items.forEach(photo);
    if(["cards","facts"].includes(b.type))b.items.forEach(it=>add("h3",it.title));
    if(b.type==="gallery"){
      if(["Scroll","Grid","Mosaic"].includes(b.presentation))b.items.forEach(it=>add("h3",it.title));
      else if(b.presentation!=="Logo loop")add("h3",b.items[0]?.title);
    }
  }
  rendered.forEach(visit);
  const main=headings.filter(h=>h.tag==="h1");
  if(main.length!==1)warnings.push(main.length?"Multiple H1 headings. Choose one main title.":"Add an H1 heading for the page title.");
  if(headings.some(({tag},i)=>Number(tag[1])>Number(headings[i-1]?.tag[1]||0)+1))warnings.push("Check the heading order for skipped levels.");
  if(!page.seo?.trim())warnings.push("Add a unique search title.");
  if(!page.description?.trim())warnings.push("Summarise the page in a meta description.");
  if(missingAlt)warnings.push(missingAlt+" image(s) need alt text or a decorative designation.");
  return {headings,warnings,image,title:page.seo?.trim()||main[0]?.title||page.name,
    description:page.description?.trim()||rendered.find(b=>b.type==="hero")?.items[0]?.body||page.name};
}
