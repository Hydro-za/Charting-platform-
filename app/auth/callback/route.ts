import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
export async function GET(request:Request){
 const {searchParams,origin}=new URL(request.url),code=searchParams.get("code"),next=searchParams.get("next")??"/";
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(code&&url&&key){
  const cookieStore=await cookies();
  const supabase=createServerClient(url,key,{cookies:{getAll(){return cookieStore.getAll();},setAll(values){values.forEach(({name,value,options})=>cookieStore.set(name,value,options));}}});
  const {error}=await supabase.auth.exchangeCodeForSession(code);
  if(!error)return NextResponse.redirect(new URL(next,origin));
 }
 return NextResponse.redirect(new URL("/?auth=error",origin));
}