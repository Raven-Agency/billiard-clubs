import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import ClubPage from '../../club-page';
import { resolveClub } from '../../club-registry';

export const dynamic='force-dynamic';
async function active(){const value=(await headers()).get('x-local-demo-key');const demo=value?resolveClub(value):undefined;if(!demo?.logo)return demo;const expected='/client-art/'+demo.id+'/brand.webp';return demo.logo===expected && existsSync(join(process.cwd(),'public',expected))?demo:{...demo,logo:''};}
export async function generateMetadata():Promise<Metadata>{const d=await active(); if(!d)return {title:'Не найдено'};return {title:d.brand+' | '+d.scope,description:d.offer,robots:{index:false,follow:false},openGraph:{title:d.brand+' · '+d.scope,description:d.offer}};}
export default async function Page(){const d=await active();if(!d)notFound();return <ClubPage key={d.key} demo={d}/>;}