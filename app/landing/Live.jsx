import { cache } from "react";
import { notFound } from "next/navigation";
import { URL } from "@/url/axios";
import {seoReport} from "./seo";
import Canvas from "./Canvas";
import {tropics} from "./tropics";

const load = cache(async slug => {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) notFound();
  const localSample = process.env.NODE_ENV==="development" && slug==="the-tropics";
  const res = await fetch(URL.replace(/\/$/, "") + "/landing/live/" + slug, { cache:"no-store" }).catch(error=>{
    if(!localSample)throw error;
    return null;
  });
  if(localSample&&(!res||res.status===404))return tropics();
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error("Could not load landing page");
  return res.json();
});

export async function generateMetadata({params}) {
  const {slug} = await params;
  const page = await load(slug);
  const {title,description,image} = seoReport(page);
  const canonical = "https://www.dnkre.com/" + slug;

  return { title, description, alternates:{canonical}, robots:{index:!page.noIndex,follow:true},
    openGraph:{title,description,url:canonical,images:image?[image]:[]},
    twitter:{card:"summary_large_image",title,description,images:image?[image]:[]} };
}

export default async function Landing({params}) {
  const page = await load((await params).slug);
  return <Canvas page={page}/>;
}
