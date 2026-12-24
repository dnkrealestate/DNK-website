export const textTags=["h1","h2","h3","h4","h5","h6","p","span"];
export const tagFor=(value,fallback)=>textTags.includes(value)?value:fallback;

export function surface(data,prefix="box"){
  const get=name=>data[prefix+name];
  const image=get("Image");
  const url=typeof image==="string" && /^(https:\/\/|\/(?![\\/]))[^\s\\]+$/i.test(image)
    ? 'url("'+image.replaceAll('"',"%22")+'")':null;
  const tint=/^#[a-f0-9]{6}$/i.test(get("Tint"))?get("Tint"):"#000000";
  const opacity=Math.min(100,Math.max(0,Number(get("Overlay"))||0));
  const shade=tint+Math.round(255*opacity/100).toString(16).padStart(2,"0");
  const style={};
  if(url)Object.assign(style,{
    backgroundImage:opacity?"linear-gradient("+shade+","+shade+"),"+url:url,
    backgroundSize:get("Size")||"cover",backgroundPosition:get("Position")||"center",
    backgroundRepeat:get("Repeat")||"no-repeat"
  });
  if(get("BorderWidth"))Object.assign(style,{
    borderWidth:get("BorderWidth"),borderStyle:get("BorderStyle")||"solid",borderColor:get("BorderColor")||"currentColor"
  });
  if(get("Radius")!=null)style.borderRadius=get("Radius");
  if(get("Shadow"))style.boxShadow="0 8px "+get("Shadow")+"px #0003";
  if(get("Padding")!=null)style.padding=get("Padding");
  return style;
}
