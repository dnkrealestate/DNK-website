import {redirect,notFound} from "next/navigation";

export default async function LegacyLanding({params,searchParams}){
  const {slug}=await params;
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))notFound();
  const query=new URLSearchParams();
  for(const [key,value] of Object.entries(await searchParams||{})){
    for(const entry of [].concat(value))query.append(key,entry);
  }
  redirect("/"+slug+(query.size?"?"+query:""));
}
