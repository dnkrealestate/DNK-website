export const defaults = {
  nameLabel:"Full name", phoneLabel:"WhatsApp / mobile number", emailLabel:"Email address",
  residenceLabel:"Preferred residence", residenceHint:"Choose a residence", phoneHint:"Mobile number",
  privacy:"By submitting, you agree that DNK Real Estate may contact you about this enquiry.",
  chatLabel:"WhatsApp", privacyLabel:"Privacy policy", calcLabel:"Estimate your payments · property price (AED)",
  priceHint:"Enter a price", success:"Thank you. We have received your enquiry."
};
export const styleKeys = ["Color","Fill","Font","Size","Weight","Align","Height","Tracking","Case","Padding","Radius","Gap","Border","Width","Fit","X","Y","Ratio","Opacity","MobileSize","MobileAlign","Inset","Stroke"];
const pct = n => Number.isFinite(n)?n+"%":undefined;
export function appearance(data,key){
  const read = suffix => data?.[key+suffix];
  const position = read("X")!=null || read("Y")!=null;
  const align=read("Align");
  return {
    color:read("Color")||undefined, backgroundColor:read("Fill")||undefined,
    fontFamily:read("Font")||undefined, fontSize:read("Size")||undefined,
    fontWeight:read("Weight")||undefined, textAlign:align||undefined,
    lineHeight:read("Height")?read("Height")/100:undefined,
    letterSpacing:read("Tracking")!=null?read("Tracking")/10:undefined,
    textTransform:read("Case")||undefined,
    padding:read("Padding"),borderRadius:read("Radius"),marginTop:read("Gap"),
    borderColor:read("Border")||undefined,borderWidth:read("Stroke"),borderStyle:read("Stroke")?"solid":undefined,
    width:pct(read("Width")),objectFit:read("Fit")||undefined,
    objectPosition:position?(read("X")??50)+"% "+(read("Y")??50)+"%":undefined,
    aspectRatio:read("Ratio")||undefined,opacity:read("Opacity")!=null?read("Opacity")/100:undefined,
    justifyContent:align?({left:"flex-start",right:"flex-end",center:"center"})[align]:undefined,
    "--element-mobile-size":read("MobileSize")?read("MobileSize")+"px":undefined,
    "--element-mobile-align":read("MobileAlign")||undefined,
  };
}
export function element(data,key,owner="page",index){
  return {"data-edit":key,"data-owner":owner,"data-index":index,
    "data-small-size":data?.[key+"MobileSize"]||undefined,
    "data-small-align":data?.[key+"MobileAlign"]||undefined,
    style:appearance(data,key)};
}
