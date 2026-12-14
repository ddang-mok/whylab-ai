"use client";

import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useTranslations} from 'next-intl';
import {ArrowRight} from 'lucide-react';
import {LocaleText} from './locale-text';
import {useLearning} from './learning-provider';
import {learningOverview} from '@/lib/learning/journey';

/** Continue only uses validated existing records; first-time learners see an honest next step. */
export function LandingStart(){
 const t=useTranslations(),{state,ready}=useLearning();
 const [overview,setOverview]=useState<ReturnType<typeof learningOverview>|null>(null);
 useEffect(()=>{if(ready)try{setOverview(learningOverview(state,{getItem:key=>localStorage.getItem(key)}))}catch{setOverview(null)}},[ready,state]);
 return <div className="landing-start" data-testid="landing-start">
  <Link className="button" href="/lab/digital-twin">{t("twin_title")}<ArrowRight size={17} aria-hidden="true"/></Link>
  <Link className="button secondary" href="/prelab">{t('p19_upload')}<ArrowRight size={17} aria-hidden="true"/></Link>
  <Link className="button secondary" href="/lab/experiments/rc-low-pass">{t('p19_virtual')}</Link>
  <Link className="text-link" href={overview?.resume?.href??overview?.next.href??'/dashboard'}>{t('p19_continue')}</Link>
  {overview&&<p className="caption"><LocaleText>{overview.resume?.description??t('u_no_activity')}</LocaleText></p>}
 </div>;
}
