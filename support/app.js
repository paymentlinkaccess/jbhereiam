import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const SUPABASE_URL="https://vvavsherdpabfdoskdfo.supabase.co";
const SUPABASE_KEY="sb_publishable_tpRYqaEWPQEIHhDuM-7MEA_l5pb82Nx";
const supabase=createClient(SUPABASE_URL,SUPABASE_KEY);
const $=id=>document.getElementById(id);
let chatId=null,customerEmail=null,poll=null;
function safe(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function ensureSession(){let {data:{session}}=await supabase.auth.getSession();if(!session){const {data,error}=await supabase.auth.signInAnonymously();if(error)throw new Error("Chat setup isn't enabled yet. Please try again later.");session=data.session;}return session;}
async function call(action,extra={}){const {data,error}=await supabase.functions.invoke("jb-support",{body:{action,...extra}});if(error)throw error;if(data?.error)throw new Error(data.error);return data;}
function render(messages){$("messages").innerHTML=messages.map(m=>'<div class="bubble '+safe(m.sender)+'"><span class="who">'+(m.sender==="customer"?"You":m.sender==="admin"?"Ashley":"JB AI Assistant")+'</span>'+safe(m.content)+'</div>').join("");$("messages").scrollTop=$("messages").scrollHeight;}
async function load(){if(!chatId)return;const {data,error}=await supabase.from("jb_support_messages").select("id,sender,content,created_at").eq("chat_id",chatId).order("created_at",{ascending:true}).limit(200);if(error)throw error;render(data||[]);}
async function start(email){await ensureSession();const oldEmail=localStorage.getItem("jb_support_email");const oldId=localStorage.getItem("jb_support_chat_id");if(oldEmail===email&&oldId){const {data}=await supabase.from("jb_support_chats").select("id").eq("id",oldId).maybeSingle();if(data)chatId=oldId;}
if(!chatId){const data=await call("create_chat",{email});chatId=data.chat.id;localStorage.setItem("jb_support_chat_id",chatId);localStorage.setItem("jb_support_email",email);}
customerEmail=email;$("chatEmail").textContent=email;$("gate").hidden=true;$("chatPanel").hidden=false;await load();if(poll)clearInterval(poll);poll=setInterval(()=>load().catch(()=>{}),4500);}
$("startForm").addEventListener("submit",async e=>{e.preventDefault();const email=$("customerEmail").value.trim().toLowerCase();const btn=e.currentTarget.querySelector("button");btn.disabled=true;btn.textContent="Opening your chat…";try{await start(email);}catch(err){alert(err.message||"Unable to start chat.");}finally{btn.disabled=false;btn.innerHTML='Start chatting <span>↗</span>'; }});
$("sendForm").addEventListener("submit",async e=>{e.preventDefault();const input=$("messageInput"),content=input.value.trim();if(!content)return;input.value="";try{await call("send_message",{chat_id:chatId,content});await load();}catch(err){alert(err.message||"Message could not be sent.");input.value=content;}});
$("messageInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("sendForm").requestSubmit();}});
$("newChat").addEventListener("click",async()=>{if(!confirm("Start a new conversation? Your previous chat will remain saved."))return;localStorage.removeItem("jb_support_chat_id");chatId=null;await start(customerEmail);});
(async()=>{try{const email=localStorage.getItem("jb_support_email"),id=localStorage.getItem("jb_support_chat_id");if(email&&id){await ensureSession();const {data}=await supabase.from("jb_support_chats").select("id").eq("id",id).maybeSingle();if(data)await start(email);}}catch(e){console.warn(e);}})();
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});