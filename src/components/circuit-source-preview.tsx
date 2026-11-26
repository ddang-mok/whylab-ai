"use client";
import {useState} from "react";
import {useTranslations} from "next-intl";
export function CircuitSourcePreview({file,url,onInvalid}:{file:File;url:string;onInvalid:()=>void}) {
 const t=useTranslations(),[zoom,setZoom]=useState(1);
 return <div className="circuit-source-preview"><p>{file.name} · {(file.size/1024).toFixed(1)} KiB</p>
  {file.type.startsWith("image/")?<>
    <label>{t("p16_zoom")}<select aria-label={t("p16_zoom")} value={zoom} onChange={e=>setZoom(Number(e.target.value))}>{[1,1.5,2].map(v=><option key={v} value={v}>{v*100}%</option>)}</select></label>
    <div className="source-pan" tabIndex={0} aria-label={t("p16_source")}><img className="prelab-image" src={url} style={{width:`${zoom*100}%`,maxWidth:"none"}} alt={t("m0599")} onError={onInvalid}/></div>
    <p><a className="text-link" href={url} target="_blank" rel="noreferrer">{t("rc_image_full_size")}</a></p>
  </>:<><iframe className="source-pdf" src={url} title={t("p16_source")}/><p><a className="text-link" href={url} target="_blank" rel="noreferrer">{t("m0600")}</a></p></>}
 </div>;
}
