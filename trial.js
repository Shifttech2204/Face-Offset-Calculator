(()=>{
const gate=document.getElementById('trialGate'), main=document.querySelector('main'), input=document.getElementById('trialCode'), button=document.getElementById('trialActivate'), msg=document.getElementById('trialMessage');
const deviceKey='faceTrialDeviceV1', expiryKey='faceTrialExpiryV1';
function check(){let valid=false;try{valid=Number(localStorage.getItem(expiryKey))>Date.now() && !!localStorage.getItem(deviceKey)}catch{} main.hidden=!valid;gate.hidden=valid;return valid;}
button.addEventListener('click',async()=>{
const code=input.value.trim().toUpperCase();if(!/^FACE-[0-9A-F]{4}$/.test(code)){msg.textContent='Enter a valid FACE-XXXX code.';return;}
button.disabled=true;msg.textContent='Activating…';
try{let device=localStorage.getItem(deviceKey);if(!device){device=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem(deviceKey,device);}
const response=await fetch('https://dljidgafdkreknemhxum.supabase.co/functions/v1/activate-trial-',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,device_id:device}),signal:AbortSignal.timeout(15000)});
if(response.status===429){msg.textContent='Too many attempts. Try again later.';return;}
if(!response.ok){msg.textContent='Activation service unavailable. Try again later.';return;}
const data=await response.json(), expiry=Date.parse(data.expires_at);if(data.success!==true||!Number.isFinite(expiry)||expiry<=Date.now()){msg.textContent='Code invalid, expired or assigned to another device.';return;}
localStorage.setItem(expiryKey,String(expiry));input.value='';msg.textContent='';check();
}catch(e){msg.textContent='Activation failed. Check your internet connection and try again.';}finally{button.disabled=false;}
});
check();setInterval(check,1000);window.addEventListener('pageshow',check);document.addEventListener('visibilitychange',check);
})();
