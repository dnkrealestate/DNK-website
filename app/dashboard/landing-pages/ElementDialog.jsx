import {useEffect,useRef,useState} from "react";
import {getCountries} from "libphonenumber-js";
import {locate,updateNode} from "./tree";
import {textTags} from "../../landing/design";
import {Playback,fields} from "./Inspector";
import {appearance,defaults,styleKeys} from "../../landing/elements";
import s from "./studio.module.css";
import ui from "./element.module.css";

const names={
  title:"Heading",body:"Description",kicker:"Eyebrow",button:"Button",brand:"Brand",
  image:"Image",logo:"Logo",formHeading:"Form heading",formIntro:"Form introduction",
  form:"Enquiry form",headerButton:"Header button",menu:"Menu link",stats:"Key facts",
  highlights:"Highlights",chatLabel:"WhatsApp",privacy:"Consent text",privacyLabel:"Privacy link",
  nameLabel:"Name field",phoneLabel:"Phone field",emailLabel:"Email field",residenceLabel:"Residence field",
  video:"Video",calcLabel:"Calculator",header:"Navigation bar",footer:"Footer",card:"Card"
};

export function resolveTarget(page,target){
  const parent=target.owner==="page"?page:locate(page.blocks,target.owner)?.node;
  return target.index==null?parent:parent.items[target.index];
}

export function updateTarget(page,target,changes){
  if(target.owner==="page")return {...page,...changes};
  return {...page,blocks:updateNode(page.blocks,target.owner,b=>{
    if(target.index==null)return {...b,...changes};
    return {...b,items:b.items.map((it,i)=>i===target.index?{...it,...changes}:it)};
  })};
}

export default function ElementDialog({target,page,update,finish}){
  const dialog=useRef(null);
  const [upload,setUpload]=useState(false);
  const [tab,setTab]=useState("Content");
  const [zoom,setZoom]=useState(false);
  const key=target.key;
  const data=resolveTarget(page,target);
  const parent=locate(page.blocks,target.owner)?.node;
  const patch=changes=>update(updateTarget(page,target,changes));
  const field=fields({...defaults,...data},patch,setUpload);
  const globalField=fields(page,changes=>update({...page,...changes}),setUpload);
  const media=key==="image"||key==="logo";
  const form=key==="form"||key.endsWith("Label")&&(parent?.type==="contact"||data.widget==="form");
  const group=["header","footer","card"].includes(key);
  const part=/^(factValue|factLabel|highlight)(\d+)$/.exec(key);
  const label=part?({factValue:"Fact value",factLabel:"Fact label",highlight:"Highlight"})[part[1]]:names[key]||key;
  const source=part?.[1]==="highlight"?"highlights":"stats";
  const rows=String(data[source]||"").split("\n").filter(t=>t.trim());
  const rowNumber=Number(part?.[2]);
  const chunks=part?rows[rowNumber]?.split("|").map(t=>t.trim())||[]:[];
  const col=part?.[1]==="factLabel"?1:0;
  function updateRow(value){
    chunks[col]=value;
    rows[rowNumber]=chunks.join(" | ");
    patch({[source]:rows.join("\n")});
  }
  const changeStyle=(suffix,...args)=>field(key+suffix,...args);
  const imageSource=data[key]||data.mobile;
  useEffect(()=>{
    const node=dialog.current;
    node.showModal();
    return ()=>node.close();
  },[]);
  const fieldGroup=prefix=><div className={ui.pair}>
    {field(prefix+"Label","Label")}{field(prefix+"Hint","Placeholder")}
  </div>;
  return <dialog ref={dialog} className={ui.dialog} aria-label={"Edit "+label}
    onCancel={e=>{e.preventDefault();if(!upload)finish(false)}}>
    <div className={s.panel}>
      <div className={ui.top}><strong>Edit {label}</strong><button aria-label="Close without saving" disabled={upload} onClick={()=>finish(false)}>×</button></div>
      <div className={s.tabs}>{["Content","Style","Spacing"].map(t=>
        <button key={t} onClick={()=>setTab(t)} aria-pressed={tab===t}>{t}</button>)}</div>
      <div className={ui.scroll} key={tab}>
      <fieldset disabled={upload}>
      {tab==="Content"&&<>
        {["heading","text"].includes(data.widget)&&field("tag","HTML tag",textTags)}
        {key==="title"&&parent&&target.index==null&&field("headingTag","Heading tag",textTags)}
        {key==="title"&&parent?.type==="hero"&&fields(parent,changes=>update(updateTarget(page,{owner:parent.id},changes)),setUpload)("headingTag","Banner heading tag",textTags)}
        {media&&<>
          {imageSource&&<button className={ui.preview} onClick={()=>setZoom(!zoom)} aria-label="Toggle full image">
            <img src={imageSource} alt={data.alt||""} style={zoom?{height:"auto",objectFit:"contain"}:appearance(data,key)}/>
          </button>}
          {field(key,"Image URL or upload","image")}
          {["gallery","floor"].includes(parent?.type)&&<label className={s.check}><input type="checkbox" checked={!parent.disableZoom}
            onChange={e=>update(updateTarget(page,{owner:parent.id},{disableZoom:!e.target.checked}))}/>Enable full-size viewer for this section</label>}
          {key==="image"&&<>{field("alt","Image description")}{field("decorative","Decorative image (empty alt text)","check")}</>}
          {parent?.type==="hero"&&key==="image"&&field("mobile","Mobile image","image")}
        </>}
        {key==="video"&&<>{field("video","Video URL or upload","video")}<Playback field={field}/></>}
        {key==="header"&&<>{field("brand","Brand name")}{field("logo","Header logo","image")}{field("headerButton","Action label")}</>}
        {key==="footer"&&<>{field("brand","Brand name")}{field("privacyLabel","Privacy link label")}{field("whatsapp","WhatsApp with country code")}</>}
        {key==="card"&&<>{field("title","Title")}{field("body","Description","area")}{parent?.type==="cards"&&field("image","Image","image")}</>}
        {!media&&!group&&key!=="video"&&key!=="form"&&<>
          {part?<label>{label}<input value={chunks[col]||""} onChange={e=>updateRow(e.target.value)}/></label>:field(key,label,["title","body","privacy","formIntro","stats","highlights"].includes(key)?"area":"text")}
          {key==="brand"&&field("logo","Header logo","image")}
          {key==="chatLabel"&&field("whatsapp","Number including country code")}
          {key==="calcLabel"&&field("priceHint","Price placeholder")}
          {key==="stats"&&<small>One fact per line. Separate the value and label with |.</small>}
          {key==="button"&&parent?.type!=="contact"&&data.widget!=="form"&&field("link","Destination")}
          {key==="button"&&(parent?.type==="contact"||data.widget==="form")&&field("success","Confirmation message","area")}
          {form&&key!=="privacyLabel"&&field(key.replace("Label","Hint"),"Placeholder")}
          {key==="residenceLabel"&&field("options","Residence options, one per line","area")}
          {key==="phoneLabel"&&field("country","Default dialling country",getCountries().sort())}
          {key==="emailLabel"&&field("emailRequired","Require email","check")}
        </>}
        {key==="form"&&<>
          {page.design==="Forest"?<>
            <small>The first visible enquiry form supplies the banner fields.</small>
            {globalField("formPlacement","Form placement",["Banner and lower section","Banner only","Lower section only"])}
            {globalField("formSide","Form position",["Right","Left"])}
          </>:<button onClick={()=>update({...page,design:"Forest"})}>Use Forest layout with banner form</button>}
          {page.design==="Forest"&&<>{globalField("formHeading","Banner form heading")}{globalField("formIntro","Banner introduction","area")}</>}
          {fieldGroup("residence")}{field("options","Residence choices · one per line","area")}
          {fieldGroup("name")}{fieldGroup("phone")}
          {field("country","Default dialling country (AE by default)",getCountries().sort())}
          {field("hideChat","Hide WhatsApp in the banner form","check")}{fieldGroup("email")}
          {field("hideEmail","Hide email","check")}{!data.hideEmail&&field("emailRequired","Require email","check")}
          {field("button","Submit button")}{field("success","Success message","area")}{field("privacy","Consent notice","area")}
          {field("title","Form heading")}{field("body","Form description","area")}
        </>}
      </>}
      {tab==="Style"&&<>
        {key==="form"&&<>
          {field("inputFill","Field background","color")}{field("inputColor","Field text","color")}
          {field("inputBorder","Field border","color")}{field("inputRadius","Field corners","range",0,40)}
          {field("inputPadding","Field padding","range",0,36)}
          {field("buttonFill","Submit background","color")}{field("buttonColor","Submit text","color")}
          {field("buttonRadius","Submit corners","range",0,40)}
        </>}
        {media||key==="video"?<>
          {changeStyle("Fit","Image fit",["cover","contain","fill","scale-down"])}
          {changeStyle("X","Horizontal focus (%)","range",0,100)}
          {changeStyle("Y","Vertical focus (%)","range",0,100)}
          {changeStyle("Opacity","Opacity (%)","range",0,100)}
          {parent?.type!=="hero"&&changeStyle("Ratio","Aspect ratio",["auto","1/1","4/3","3/2","16/9","3/4","9/16"])}
        </>:<>
          {changeStyle("Align","Alignment",["left","center","right"])}
          {changeStyle("Font","Font",["Georgia","Arial","Garamond","Verdana","Tahoma","Courier New","system-ui"])}
          {changeStyle("Weight","Weight",["400","500","600","700","800"])}
          {changeStyle("Case","Capitalization",["none","uppercase","lowercase","capitalize"])}
          {changeStyle("Size","Font size (px)","range",10,110)}
          {changeStyle("Height","Line height (%)","range",85,220)}
          {changeStyle("Tracking","Letter spacing (tenths of a pixel)","range",-20,90)}
          {changeStyle("Color","Text colour","color")}
          {changeStyle("MobileSize","Phone font size (px)","range",10,64)}
          {changeStyle("MobileAlign","Phone alignment",["left","center","right"])}
        </>}
        {changeStyle("Fill","Background","color")}
        {form&&key!=="form"&&<>{field("inputFill","Input background","color")}{field("inputColor","Input text","color")}{field("inputBorder","Input border","color")}{field("inputRadius","Input radius","range",0,36)}</>}
      </>}
      {tab==="Spacing"&&<>
        {changeStyle("Width","Width (%)","range",10,100)}
        {changeStyle("Padding","Padding","range",0,80)}
        {changeStyle("Gap","Top margin","range",0,120)}
        {changeStyle("Radius","Corner radius","range",0,80)}
        {changeStyle("Stroke","Border width","range",0,12)}
        {changeStyle("Border","Border colour","color")}
      </>}
      {tab!=="Content"&&<button onClick={()=>patch(Object.fromEntries([...styleKeys.map(suffix=>key+suffix),...(form?["inputColor","inputFill","inputBorder","inputRadius"]:[])].map(k=>[k,undefined])))}>Reset element style</button>}
      </fieldset>
      </div>
      <div className={ui.bottom}><button disabled={upload} onClick={()=>finish(false)}>Cancel</button><button disabled={upload} aria-pressed="true" onClick={()=>finish(true)}>{upload?"Uploading…":"Apply changes"}</button></div>
    </div>
  </dialog>
}
