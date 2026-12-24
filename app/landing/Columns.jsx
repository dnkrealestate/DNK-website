import MediaLayer,{playback} from "./MediaLayer";
import {surface,tagFor} from "./design";
import {element} from "./elements";
import css from "./columns.module.css";

export const widgetNames={form:"Form",container:"Inner container",heading:"Heading",text:"Text editor",image:"Image",button:"Button",video:"Video",divider:"Divider",spacer:"Spacer",icon:"Icon"};
export const ratios=["1","1:1","1:2","2:1","1:1:1","1:2:1","2:2:1","1:1:1:1","1:1:1:1:1","1:1:1:1:1:1"];

function edges(item,key){
  return ["Top","Right","Bottom","Left"].map(side=>(Number(item[key+side]??item[key])||0)+"px").join(" ");
}
function Widget({item,b,index,jump}){
  const attr=key=>element(item,key,b.id,index);
  switch(item.widget){
    case "heading":
    case "text": {
      const heading=item.widget==="heading";
      const Tag=tagFor(item.tag,heading?"h2":"p");
      const key=heading?"title":"body";
      return <Tag {...attr(key)}>{item[key]}</Tag>;
    }
    case "button":return <a className={css.action} {...attr("button")} href={item.link==="#enquire"?(jump?"#"+jump:"/contact"):item.link}>{item.button}</a>;
    case "image":return item.image?<img {...attr("image")} alt={item.decorative?"":item.alt||""} src={item.image}/>:null;
    case "video":return item.video?<video {...attr("video")} src={item.video} poster={item.image} {...playback(item)}/>:null;
    case "divider":return <hr style={{border:0,borderTop:(item.thickness||1)+"px "+(item.line||"solid")+" "+(item.color||"currentColor")}}/>;
    case "spacer":return <div aria-hidden style={{height:item.space??48}}/>;
    case "icon":return <span {...attr("title")}>{item.title}</span>;
    default:return null;
  }
}

export default function Columns({b,jump,tools,renderForm}){
  const sizes=ratios.includes(b.ratio)?b.ratio.split(":"):Array(b.columns).fill("1");
  const flex=b.layout==="flex";
  const entries=b.items.map((item,index)=>({item,index}));
  return <div id={b.widget==="container"?b.id:undefined} className={css.columns} data-stack={b.stack!==false} style={{
    ...(b.widget==="container"?{backgroundColor:b.background,color:b.color,paddingBlock:b.spacing,...surface(b),backgroundImage:"none",position:"relative",isolation:"isolate"}:{}),
    display:flex?"flex":"grid",gridTemplateColumns:sizes.map(n=>"minmax(0,"+n+"fr)").join(" "),
    flexDirection:b.direction||"row",flexWrap:b.wrap?"wrap":"nowrap",alignItems:b.alignItems||"stretch",
    justifyContent:b.justify||"flex-start",gap:b.gap??24,maxWidth:b.maxWidth||undefined,minHeight:b.minHeight||undefined,
  }}>
    {b.widget==="container"&&<MediaLayer data={b}/>}
    {sizes.map((size,col)=>{
      const prefix="col"+col;
      const children=entries.filter(e=>e.item.column===col);
      return <div key={col} className={css.column} data-column={col} {...tools?.columnEvents(b,col)}
        style={{flex:b.equalGrow===false?"0 1 auto":size+" 1 "+(b.wrap?"230px":"0%"),backgroundColor:b[prefix+"Bg"]||undefined,
          padding:b[prefix+"Padding"]??b.innerPadding??0,borderRadius:b[prefix+"Radius"]??0,
          ...surface(b,prefix),gap:b[prefix+"Gap"]??b.widgetGap??16,justifyContent:b[prefix+"Justify"]||"flex-start",
          alignItems:b[prefix+"Align"]||"stretch",flexDirection:b[prefix+"Flow"]||"column",flexWrap:b[prefix+"Wrap"]?"wrap":"nowrap"}}>
        {tools?.column(b,col)}
        {children.map(({item,index})=><div key={item.id||index} className={css.widget} data-widget={item.widget} data-hide-small={item.hidePhone} data-hide-large={item.hideDesktop} data-edit-mode={!!tools} {...tools?.widgetEvents(b,index)}
          style={{textAlign:item.align||b.align,width:item.width?item.width+"%":undefined,maxWidth:item.maxWidth||undefined,
            backgroundColor:item.bg||undefined,borderRadius:item.radius,margin:edges(item,"margin"),padding:edges(item,"padding"),
            ...surface(item,"item"),alignSelf:item.self||undefined,flexGrow:item.grow?1:0}}>
          {tools?.widget(b,index)}
          {item.widget==="form"?renderForm(item,b.id,index):item.widget==="container"?<Columns renderForm={renderForm} b={item} jump={jump} tools={tools}/>:<Widget b={b} index={index} item={item} jump={jump}/>}
        </div>)}
        {tools?.slot(b,col,children.length===0)}
      </div>
    })}
  </div>
}
