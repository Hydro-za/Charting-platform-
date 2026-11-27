"use client";
import { useEffect,useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { UserRound,LogOut,X,Mail,Lock,Chrome,Cloud,AlertCircle } from "lucide-react";
import type { User, Session, AuthChangeEvent } from "@supabase/supabase-js";
export function AccountMenu({openRequest=0}:{openRequest?:number}){
 const [user,setUser]=useState<User|null>(null),[open,setOpen]=useState(false),[mode,setMode]=useState<"signin"|"signup">("signin");
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const supabase=createClient();
 useEffect(()=>{if(!supabase)return;supabase.auth.getUser().then((response: {data:{user:User|null}})=>setUser(response.data.user));const {data:listener}=supabase.auth.onAuthStateChange((_event:AuthChangeEvent,session:Session|null)=>setUser(session?.user??null));return()=>listener.subscription.unsubscribe();},[supabase]);
 useEffect(()=>{if(openRequest>0)setOpen(true);},[openRequest]);
 async function submit(){if(!supabase){setMessage("Account connection is not configured yet. Guest mode is available.");return;}setBusy(true);setMessage("");const result=mode==="signin"?await supabase.auth.signInWithPassword({email,password}):await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+"/auth/callback"}});setBusy(false);if(result.error)setMessage(result.error.message);else if(mode==="signup")setMessage("Check your email to confirm your account.");else{setUser(result.data.user);setOpen(false);}}
 async function google(){if(!supabase){setMessage("Google sign-in is ready in the interface; Supabase credentials still need connecting.");return;}setBusy(true);const {error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.origin+"/auth/callback"}});if(error){setMessage(error.message);setBusy(false);}}
 async function signOut(){if(supabase)await supabase.auth.signOut();setUser(null);setOpen(false);}
 return <><button className="account-trigger" onClick={()=>setOpen(true)} aria-label="Account">{user?<span className="account-initial">{(user.email??"U")[0].toUpperCase()}</span>:<UserRound size={17}/>}<span>{user?"Account":"Sign in"}</span></button>
 {open&&<div className="account-shade" onMouseDown={e=>e.target===e.currentTarget&&setOpen(false)}><section className="account-card">
 <button className="account-close" onClick={()=>setOpen(false)} aria-label="Close"><X size={17}/></button>
 <div className="account-brand"><div><UserRound size={18}/></div><span>Flowline Markets</span></div>
 {user?<><h2>Your account</h2><p className="account-description">{user.email}</p><div className="account-benefit"><Cloud size={16}/><span>Your account is connected. Saved chart layouts sync to your account; guest work stays on this device.</span></div><button className="account-primary" onClick={signOut}><LogOut size={15}/> Sign out</button></>:<>
 <h2>{mode==="signin"?"Welcome back":"Create your account"}</h2><p className="account-description">Save your charts and access your workspace on other devices.</p>
 <button className="google-auth" onClick={google} disabled={busy}><Chrome size={16}/> Continue with Google</button>
 <div className="auth-divider"><span/>or use email<span/></div>
 <label className="auth-label">Email address</label><div className="auth-input"><Mail size={15}/><input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></div>
 <label className="auth-label">Password</label><div className="auth-input"><Lock size={15}/><input type="password" autoComplete={mode==="signin"?"current-password":"new-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></div>
 {message&&<div className="auth-message"><AlertCircle size={14}/>{message}</div>}
 <button className="account-primary" onClick={submit} disabled={busy||!email||password.length<8}>{busy?"Please wait…":mode==="signin"?"Sign in":"Create account"}</button>
 <button className="auth-switch" onClick={()=>{setMode(mode==="signin"?"signup":"signin");setMessage("");}}>{mode==="signin"?"New here? Create an account":"Already registered? Sign in"}</button>
 <button className="guest-continue" onClick={()=>setOpen(false)}>Continue as guest <span>Save charts on this device only</span></button>
 </>}
 </section></div>}</>;
}