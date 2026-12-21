import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const supabase=createClient("https://ujgcoezvgdwpjtitesrr.supabase.co","sb_publishable_8nMGDs0JQnnMr3XLlaQgSQ_iZG7AFH0");
const $=id=>document.getElementById(id);let active=null,chats=[],view="active";
const fmtTime=s=>{if(!s)return "";const d=new Date(s);return d.toLocaleDateString([], {month:"short",day:"numeric"})+" · "+d.toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});};
const safe=s=>String(s).replace(/[&<>"']/g,c=>{if(c==="&")return "&amp;";if(c==="<")return "&lt;";if(c===">")return "&gt;";if(c==='"')return "&quot;";return "&#39;";});
async function call(action,extra={}){const {data,error}=await supabase.functions.invoke("jb-support",{body:{action,...extra}});if(error)throw error;if(data?.error)throw new Error(data.error);return data;}

async function copyCustomerLink(value,label,button){
  const status=$("shareLinkStatus");
  try{
    if(navigator.clipboard && window.isSecureContext){
      await navigator.clipboard.writeText(value);
    }else{
      const field=document.createElement("textarea");
      field.value=value;field.setAttribute("readonly","");
      field.style.position="fixed";field.style.opacity="0";
      document.body.appendChild(field);field.select();
      const copied=document.execCommand("copy");field.remove();
      if(!copied)throw new Error("Your browser blocked clipboard access. Please copy the URL manually.");
    }
    status.textContent=label+" copied. Paste it into your customer message.";
    const original=button.dataset.originalText||button.textContent;
    button.dataset.originalText=original;button.textContent="COPIED ✓";
    window.setTimeout(()=>{button.textContent=original;},1800);
  }catch(error){
    status.textContent="Couldn't copy automatically. URL: "+value;
  }
}
document.querySelectorAll("[data-copy-path]").forEach(button=>{
  button.addEventListener("click",()=>{
    const url=button.dataset.copyPath;
    const label=button.textContent.replace(/^COPY\s+/,"").replace(/\s+URL$/,"");
    copyCustomerLink(url,label,button);
  });
});

function show(){ $("login").hidden=true;$("inbox").hidden=false;refresh();loadKeywordRules().catch(e=>console.error(e));}
async function refresh(){try{const d=await call(view==="active"?"admin_list":"admin_deleted_list");chats=d.chats||[];$("chatList").innerHTML=chats.length?chats.map(c=>{const m=c.last_message||{};const customerIsLatest=!!c.last_customer_message_at&&(!m.created_at||new Date(c.last_customer_message_at).getTime()>=new Date(m.created_at).getTime());const who=customerIsLatest?"Customer":m.sender==="admin"?"You replied":m.sender==="assistant"?"JB replied":m.sender==="customer"?"Customer":"No messages";const snippet=m.media_type?(m.media_type==="image"?"📷 Photo":"🎥 Video"):String(m.content||"").replace(/\s+/g," ").slice(0,92);return '<button class="chatrow '+(c.id===active?"active":"")+'" data-id="'+c.id+'"><span class="chatrow-top"><strong>'+(c.unread?'<span class="unread-dot" aria-label="Unread"></span> ':"")+safe(c.customer_name||c.customer_email||"Customer")+'</strong><time>'+safe(fmtTime(c.last_message_at||c.created_at))+'</time></span><small class="chat-preview"><b>'+who+':</b> '+safe(snippet)+'</small><small>'+(c.needs_human?'<span class="flag">NEEDS YOU</span> · ':"")+safe(c.status.toUpperCase())+'</small></button>';}).join(""):'<p class="fine" style="padding:15px">No conversations yet.</p>';$("chatList").querySelectorAll("[data-id]").forEach(b=>b.addEventListener("click",()=>openChat(b.dataset.id)));if(active&&!chats.some(c=>c.id===active)){active=null;$("empty").hidden=false;$("threadBody").hidden=true;}}catch(e){console.error(e);}}
async function openChat(id){active=id;const c=chats.find(x=>x.id===id);if(!c)return;try{await call("admin_mark_read",{chat_id:id});c.unread=false;await refresh();}catch(e){console.warn("Could not mark conversation read",e);}$("empty").hidden=true;$("threadBody").hidden=false;$("threadName").textContent=c.customer_name||c.customer_email||"Customer";$("threadMeta").textContent=[c.customer_email||"",c.contact_type?c.contact_type.toUpperCase():"",c.contact_reason||"",c.has_purchased_access===true?"Purchased access":c.has_purchased_access===false?"No purchase yet":"",c.payment_last4?"Card ending "+c.payment_last4:"",c.needs_human?"Flagged for owner review":"",(c.status||"open").toUpperCase()].filter(Boolean).join(" · ");$("closeChat").textContent=c.status==="closed"?"Reopen":"Close";$("moveChat").hidden=false;$("moveChat").textContent=view==="active"?"Move to deleted":"Restore to inbox";$("moveChat").classList.toggle("danger",view==="active");const d=await call("admin_messages",{chat_id:id});$("threadMessages").innerHTML=(d.messages||[]).map(m=>{const media=m.media_url?(m.media_type==="video"?'<video controls playsinline preload="metadata" src="'+safe(m.media_url)+'"></video>':'<a href="'+safe(m.media_url)+'" target="_blank" rel="noopener"><img src="'+safe(m.media_url)+'" alt="Photo attachment"></a>'):"";return '<div class="bubble '+safe(m.sender)+'"><span class="message-meta"><span class="who">'+(m.sender==="customer"?"Customer":m.sender==="admin"?"You":"JB")+'</span><time>'+safe(fmtTime(m.created_at))+'</time></span>'+safe(m.content||"")+(media?'<div class="message-media">'+media+'</div>':"")+'</div>';}).join("");$("threadMessages").scrollTop=$("threadMessages").scrollHeight;$("chatList").querySelectorAll("[data-id]").forEach(b=>b.classList.toggle("active",b.dataset.id===id));}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();const email=$("ownerEmail").value.trim().toLowerCase(),password=$("ownerPassword").value;if(email!=="blakeallen1232@gmail.com"){$("loginError").textContent="This email is not authorized.";return;}const button=$("loginForm").querySelector("button");button.disabled=true;$("loginError").textContent="Signing in…";try{const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;$("ownerPassword").value="";await call("admin_list");$("loginError").textContent="";show();}catch(err){$("loginError").textContent=err.message||"Unable to sign in. Check your email and password.";}finally{button.disabled=false;}});

async function loadKeywordRules(){
  const d=await call("admin_keyword_list");
  const rules=d.rules||[];
  $("keywordRules").innerHTML=rules.length?rules.map(r=>'<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 0;border-top:1px solid #49352c"><div><strong>'+safe(r.keyword)+'</strong><div class="fine">'+safe(r.reply)+'</div><small>'+(r.enabled?"Active":"Paused")+(r.needs_human?" · Owner takeover":"")+'</small></div><div style="display:flex;gap:6px"><button class="quiet" type="button" data-edit-rule="'+r.id+'">Edit</button><button class="quiet" type="button" data-delete-rule="'+r.id+'">Delete</button></div></div>').join(""):'<p class="fine">No keyword replies yet.</p>';
  $("keywordRules").querySelectorAll("[data-edit-rule]").forEach(b=>b.addEventListener("click",()=>{const r=rules.find(x=>x.id===b.dataset.editRule);$("keywordId").value=r.id;$("keywordText").value=r.keyword;$("keywordReply").value=r.reply;$("keywordNeedsHuman").checked=r.needs_human;}));
  $("keywordRules").querySelectorAll("[data-delete-rule]").forEach(b=>b.addEventListener("click",async()=>{if(!confirm("Delete this keyword reply?"))return;await call("admin_keyword_delete",{id:b.dataset.deleteRule});await loadKeywordRules();}));
}
function clearKeywordForm(){$("keywordId").value="";$("keywordText").value="";$("keywordReply").value="";$("keywordNeedsHuman").checked=false;}
$("keywordForm").addEventListener("submit",async e=>{e.preventDefault();const b=e.currentTarget.querySelector('button[type="submit"]');b.disabled=true;try{await call("admin_keyword_save",{id:$("keywordId").value||null,keyword:$("keywordText").value,reply:$("keywordReply").value,needs_human:$("keywordNeedsHuman").checked,enabled:true});clearKeywordForm();await loadKeywordRules();}catch(err){alert(err.message||"Could not save keyword reply.");}finally{b.disabled=false;}});
$("keywordCancel").addEventListener("click",clearKeywordForm);

const VAPID_PUBLIC_KEY="BLyYQiNXdPBhJV8XmaT6L30BWUTtBIhKl5d3775gmw4Svivs9rxH8DZKrvlHHJIqZRcSQV5Q4X4V6ZF3dGOHoP0";
function urlBase64ToUint8Array(base64String){const padding="=".repeat((4-base64String.length%4)%4);const base64=(base64String+padding).replace(/-/g,"+").replace(/_/g,"/");const raw=atob(base64);return Uint8Array.from([...raw].map(c=>c.charCodeAt(0)));}
async function enablePush(){
  const button=$("enableNotifications");
  if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window)){alert("Push notifications aren't supported by this browser. On iPhone, add JB Messaging to your Home Screen and open it there first.");return;}
  button.disabled=true;button.textContent="Enabling…";
  try{
    const permission=await Notification.requestPermission();
    if(permission!=="granted")throw new Error("Notifications are blocked. Allow them in your device settings and try again.");
    const registration=await navigator.serviceWorker.register("./sw.js");
    await navigator.serviceWorker.ready;
    let subscription=await registration.pushManager.getSubscription();
    if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlBase64ToUint8Array(VAPID_PUBLIC_KEY)});
    await call("admin_push_subscribe",{subscription:subscription.toJSON()});
    await call("admin_push_test");
    button.textContent="Notifications on";
    alert("Notifications are enabled. A test alert has been sent.");
  }catch(e){alert(e.message||"Unable to enable notifications.");button.textContent="Enable notifications";}
  finally{button.disabled=false;}
}
$("enableNotifications").addEventListener("click",enablePush);


$("attachMedia").addEventListener("click",()=>$("mediaUpload").click());
$("mediaUpload").addEventListener("change",async e=>{
 const file=e.target.files?.[0];if(!file||!active)return;
 const type=file.type.startsWith("image/")?"image":file.type.startsWith("video/")?"video":"";
 if(!type){alert("Choose an image or video file.");e.target.value="";return;}
 if(file.size>50*1024*1024){alert("Files must be 50 MB or smaller.");e.target.value="";return;}
 const button=$("attachMedia");button.disabled=true;$("mediaStatus").textContent="Uploading…";
 try{
  const ext=(file.name.split(".").pop()||"bin").replace(/[^a-z0-9]/gi,"").toLowerCase();
  const path=active+"/"+crypto.randomUUID()+"."+ext;
  const {error}=await supabase.storage.from("jb-chat-media").upload(path,file,{contentType:file.type,upsert:false});
  if(error)throw error;
  const {data}=supabase.storage.from("jb-chat-media").getPublicUrl(path);
  await call("admin_send_media",{chat_id:active,media_url:data.publicUrl,media_type:type,media_name:file.name});
  $("mediaStatus").textContent="Sent.";await refresh();await openChat(active);
 }catch(err){$("mediaStatus").textContent="Upload failed.";alert(err.message||"Could not upload media.");}
 finally{button.disabled=false;e.target.value="";}
});

async function setChatView(next){view=next;active=null;$("empty").hidden=false;$("threadBody").hidden=true;$("activeChatsTab").classList.toggle("selected",view==="active");$("deletedChatsTab").classList.toggle("selected",view==="deleted");$("moveChat").hidden=true;await refresh();}
$("activeChatsTab").addEventListener("click",()=>setChatView("active"));
$("deletedChatsTab").addEventListener("click",()=>setChatView("deleted"));
$("moveChat").addEventListener("click",async()=>{if(!active)return;const id=active;const deleting=view==="active";if(deleting&&!confirm("Move this conversation to Deleted chats? It will be kept and can be restored later."))return;try{await call(deleting?"admin_soft_delete":"admin_restore_chat",{chat_id:id});active=null;$("empty").hidden=false;$("threadBody").hidden=true;await refresh();}catch(e){alert(e.message||"Unable to update conversation.");}});
$("refresh").addEventListener("click",refresh);$("logout").addEventListener("click",async()=>{await supabase.auth.signOut();$("inbox").hidden=true;$("login").hidden=false;});
$("replyForm").addEventListener("submit",async e=>{e.preventDefault();if(!active)return;const content=$("replyText").value.trim();if(!content)return;$("replyText").value="";try{await call("send_message",{chat_id:active,content});await refresh();await openChat(active);}catch(err){alert(err.message);$("replyText").value=content;}});

$("closeChat").addEventListener("click",async()=>{const c=chats.find(x=>x.id===active);if(!c)return;await call("admin_update",{chat_id:active,status:c.status==="closed"?"open":"closed",needs_human:false});await refresh();await openChat(active);});
(async()=>{const {data:{session}}=await supabase.auth.getSession();if(session){try{await call("admin_list");show();}catch{await supabase.auth.signOut();}}})();
async function loadSiteEditor(){
 const {data}=await supabase.from("jb_site_settings").select("settings").eq("id",1).maybeSingle();const s=data?.settings||{};
 $("siteHeadline").value=s.headline||"";$("siteIntro").value=s.intro||"";$("siteHero").value=s.heroImage||"";$("siteBackgroundVideo").value=s.backgroundVideoUrl||"";$("siteButton").value=s.buttonText||"";$("currentWelcomeVideo").textContent=s.introVideoUrl?"A welcome video is currently set.":"No welcome video is currently set.";$("welcomeVideoStatus").textContent="";
 const {data:media}=await supabase.from("jb_preview_media").select("*").order("sort_order");
 $("previewList").innerHTML=(media||[]).map(m=>'<div><strong>'+safe(m.title||"Preview")+'</strong> · '+m.media_type+' · '+(m.blurred?"Blurred":"Unblurred")+' <button data-toggle="'+m.id+'">'+(m.visible?"Hide":"Show")+'</button> <button data-remove="'+m.id+'">Delete</button></div>').join("");
 $("previewList").querySelectorAll("[data-toggle]").forEach(b=>b.onclick=async()=>{const m=media.find(x=>x.id===b.dataset.toggle);await supabase.from("jb_preview_media").update({visible:!m.visible}).eq("id",m.id);loadSiteEditor();});
 $("previewList").querySelectorAll("[data-remove]").forEach(b=>b.onclick=async()=>{const m=media.find(x=>x.id===b.dataset.remove);if(!confirm("Delete this preview?"))return;await supabase.storage.from("jb-previews").remove([m.storage_path]);await supabase.from("jb_preview_media").delete().eq("id",m.id);loadSiteEditor();});
}
$("siteForm").addEventListener("submit",async e=>{e.preventDefault();const {data:existing,error:readError}=await supabase.from("jb_site_settings").select("settings").eq("id",1).maybeSingle();if(readError){alert(readError.message);return;}const settings={...(existing?.settings||{}),headline:$("siteHeadline").value,intro:$("siteIntro").value,heroImage:$("siteHero").value,backgroundVideoUrl:$("siteBackgroundVideo").value,buttonText:$("siteButton").value};const {error}=await supabase.from("jb_site_settings").upsert({id:1,settings,updated_at:new Date().toISOString()});if(error)alert(error.message);else alert("Landing page settings saved.");});
$("uploadWelcomeVideo").addEventListener("click",async()=>{const file=$("welcomeVideoFile").files[0],button=$("uploadWelcomeVideo"),status=$("welcomeVideoStatus");if(!file){status.textContent="Choose a video file first.";return;}if(!["video/mp4","video/webm","video/quicktime"].includes(file.type)||file.size>250*1024*1024){status.textContent="Choose an MP4, WEBM or MOV video no larger than 250 MB.";return;}button.disabled=true;status.textContent="Uploading welcome video…";try{const ext=(file.name.split(".").pop()||"mp4").replace(/[^a-z0-9]/gi,"").toLowerCase();const path="welcome-video/"+Date.now()+"-"+crypto.randomUUID()+"."+ext;const {error:uploadError}=await supabase.storage.from("jb-previews").upload(path,file,{contentType:file.type,upsert:false});if(uploadError)throw uploadError;const {data:publicData}=supabase.storage.from("jb-previews").getPublicUrl(path);const {data:existing,error:readError}=await supabase.from("jb_site_settings").select("settings").eq("id",1).maybeSingle();if(readError)throw readError;const settings={...(existing?.settings||{}),introVideoUrl:publicData.publicUrl};const {error:saveError}=await supabase.from("jb_site_settings").upsert({id:1,settings,updated_at:new Date().toISOString()});if(saveError)throw saveError;$("welcomeVideoFile").value="";status.textContent="Welcome video uploaded and added to the landing page.";await loadSiteEditor();}catch(err){status.textContent="Upload failed: "+(err.message||"Please try again.");}finally{button.disabled=false;}});
$("removeWelcomeVideo").addEventListener("click",async()=>{if(!confirm("Remove the welcome video from JB’s landing page?"))return;const status=$("welcomeVideoStatus");status.textContent="Removing welcome video…";try{const {data:existing,error:readError}=await supabase.from("jb_site_settings").select("settings").eq("id",1).maybeSingle();if(readError)throw readError;const settings={...(existing?.settings||{})};delete settings.introVideoUrl;const {error}=await supabase.from("jb_site_settings").upsert({id:1,settings,updated_at:new Date().toISOString()});if(error)throw error;status.textContent="Welcome video removed from the landing page.";await loadSiteEditor();}catch(err){status.textContent="Could not remove video: "+err.message;}});
$("previewForm").addEventListener("submit",async e=>{e.preventDefault();const file=$("previewFile").files[0];if(!file)return;if(file.size>100*1024*1024){alert("Choose a file under 100 MB.");return;}const ext=(file.name.split(".").pop()||"bin").replace(/[^a-z0-9]/gi,"");const path=crypto.randomUUID()+"."+ext;const {error:upErr}=await supabase.storage.from("jb-previews").upload(path,file,{contentType:file.type});if(upErr){alert(upErr.message);return;}const {error}=await supabase.from("jb_preview_media").insert({title:$("previewTitle").value||"Preview",media_type:file.type.startsWith("video/")?"video":"image",storage_path:path,blurred:$("previewBlur").checked,visible:true});if(error){await supabase.storage.from("jb-previews").remove([path]);alert(error.message);return;}e.target.reset();$("previewBlur").checked=true;loadSiteEditor();});
const showWithEditor=show;show=function(){showWithEditor();loadSiteEditor().catch(console.error);};
