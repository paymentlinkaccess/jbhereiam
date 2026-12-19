import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const SUPABASE_URL="https://ujgcoezvgdwpjtitesrr.supabase.co";
const SUPABASE_KEY="sb_publishable_8nMGDs0JQnnMr3XLlaQgSQ_iZG7AFH0";
const supabase=createClient(SUPABASE_URL,SUPABASE_KEY);
const $=id=>document.getElementById(id);
let chatId=null,customerName=null,poll=null;
function safe(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function ensureSession(){let {data:{session}}=await supabase.auth.getSession();if(!session){const {data,error}=await supabase.auth.signInAnonymously();if(error)throw new Error("Chat setup isn't enabled yet. Please try again later.");session=data.session;}return session;}
async function call(action,extra={}){const {data,error}=await supabase.functions.invoke("jb-support",{body:{action,...extra}});if(error)throw error;if(data?.error)throw new Error(data.error);return data;}
function render(messages){$("messages").innerHTML=messages.map(m=>{const media=m.media_url?(m.media_type==="video"?'<video controls playsinline preload="metadata" src="'+safe(m.media_url)+'"></video>':'<a href="'+safe(m.media_url)+'" target="_blank" rel="noopener"><img src="'+safe(m.media_url)+'" alt="Photo attachment"></a>'):"";return '<div class="bubble '+safe(m.sender)+'"><span class="who">'+(m.sender==="customer"?"You":"JB")+'</span>'+safe(m.content||"")+(media?'<div class="message-media">'+media+'</div>':"")+'</div>';}).join("");$("messages").scrollTop=$("messages").scrollHeight;}
async function load(){if(!chatId)return;const {data,error}=await supabase.from("jb_support_messages").select("id,sender,content,created_at,media_url,media_type,media_name").eq("chat_id",chatId).order("created_at",{ascending:true}).limit(200);if(error)throw error;render(data||[]);}
async function start(name){
 await ensureSession();const oldName=localStorage.getItem("jb_support_name"),oldId=localStorage.getItem("jb_support_chat_id");
 if(oldName===name&&oldId){const {data}=await supabase.from("jb_support_chats").select("id").eq("id",oldId).maybeSingle();if(data)chatId=oldId;}
 if(!chatId){const data=await call("create_chat",{name});chatId=data.chat.id;localStorage.setItem("jb_support_chat_id",chatId);localStorage.setItem("jb_support_name",name);}
 customerName=name;$("chatName").textContent=name;$("gate").hidden=true;$("chatPanel").hidden=false;await load();if(poll)clearInterval(poll);poll=setInterval(()=>load().catch(()=>{}),4500);
}
$("startForm").addEventListener("submit",async e=>{e.preventDefault();const name=$("customerName").value.trim();const btn=e.currentTarget.querySelector("button");btn.disabled=true;btn.textContent="Opening your chat…";try{await start(name);}catch(err){alert(err.message||"Unable to start chat.");}finally{btn.disabled=false;btn.innerHTML='Start chatting <span>↗</span>'; }});
$("sendForm").addEventListener("submit",async e=>{e.preventDefault();const input=$("messageInput"),content=input.value.trim();if(!content)return;input.value="";try{await call("send_message",{chat_id:chatId,content});await load();}catch(err){alert(err.message||"Message could not be sent.");input.value=content;}});
$("messageInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("sendForm").requestSubmit();}});
$("newChat").addEventListener("click",async()=>{if(!confirm("Start a new conversation? Your previous chat will remain saved."))return;localStorage.removeItem("jb_support_chat_id");chatId=null;await start(customerName);});
(async()=>{try{const name=localStorage.getItem("jb_support_name"),id=localStorage.getItem("jb_support_chat_id");if(name&&id){await ensureSession();const {data}=await supabase.from("jb_support_chats").select("id").eq("id",id).maybeSingle();if(data)await start(name);}}catch(e){console.warn(e);}})();
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});