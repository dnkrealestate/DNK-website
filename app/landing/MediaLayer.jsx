import {surface} from "./design";
import css from "./canvas.module.css";

export function playback(data,background=false){
  return {
    controls:data.controlsMode?data.controlsMode==="Show":!background,
    autoPlay:data.playMode?data.playMode==="Autoplay":background,
    muted:data.soundMode?data.soundMode==="Muted":background,
    loop:data.loopMode?data.loopMode==="Repeat":background,
    playsInline:true
  };
}
export const effect=data=>({
  opacity:(data.bgOpacity??100)/100,
  filter:data.bgBlur?"blur("+data.bgBlur+"px)":undefined,
  transform:data.bgBlur?"scale(1.04)":undefined
});
export default function MediaLayer({data}){
  if(!data.boxImage&&!data.boxVideo)return null;
  const {backgroundImage,backgroundSize,backgroundPosition,backgroundRepeat}=surface(data);
  return <div className={css.back} style={{borderRadius:"inherit"}}>
    {data.boxVideo?<video src={data.boxVideo} {...playback({controlsMode:data.bgControlsMode,soundMode:data.bgSoundMode,playMode:data.bgPlayMode,loopMode:data.bgLoopMode},true)} poster={data.boxImage||undefined} style={{...effect(data),objectFit:"cover",height:"100%"}}/>:
    <div style={{background:"transparent",backgroundImage,backgroundSize,backgroundPosition,backgroundRepeat,...effect(data)}}/>}
    {data.boxVideo&&<div style={{pointerEvents:"none",background:data.boxTint||"black",opacity:(data.boxOverlay||0)/100}}/>}
  </div>
}
