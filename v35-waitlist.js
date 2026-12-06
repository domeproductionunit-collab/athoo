(()=>{'use strict';
const form=document.getElementById('waitlistForm');if(!form)return;
const roles=[...document.querySelectorAll('[data-formrole]')],extras=document.getElementById('professionalFields'),status=document.getElementById('formMessage'),submit=document.getElementById('waitlistSubmit');
const city=document.getElementById('pakistanCityOptions'),service=document.getElementById('athooServiceOptions');
const services=['Electrician','Plumber','AC Repair & Maintenance','Carpenter','Painter','Home Cleaning','Appliance Repair','Home Maintenance','Mason & Construction','Solar & UPS','Pest Control','Water Tank & Pump'];
for(const name of services){const opt=document.createElement('option');opt.value=name;service.append(opt)}
fetch('assets/pakistan-locations.json').then(r=>r.ok?r.json():Promise.reject()).then(data=>{
for(const name of data.cities || []){const opt=document.createElement('option');opt.value=name;city.append(opt)}
}).catch(()=>{});
let role='customer';
function setRole(next){role=next;roles.forEach(b=>{const active=b.dataset.formrole===role;b.classList.toggle('selected',active);b.setAttribute('aria-selected',String(active))});
extras.hidden=role!=='professional';for(const id of ['primaryService','education','experience'])document.getElementById(id).required=role==='professional';
document.getElementById('waitlistHeading').textContent=role==='professional'?'Professional early-access waitlist':'Customer early-access waitlist';
status.textContent='';delete status.dataset.kind}
roles.forEach(b=>b.addEventListener('click',()=>setRole(b.dataset.formrole)));
function show(t,kind){status.textContent=t;status.dataset.kind=kind||'error'}
function normalizedPhone(v){return v.replace(/[\s()\-]/g,'')}
form.addEventListener('submit',async e=>{
e.preventDefault();e.stopImmediatePropagation();
const p=normalizedPhone(document.getElementById('phone').value);
if(!/^(?:\+92|0092|0)?3\d{9}$/.test(p))return show('Enter a valid Pakistani mobile number, e.g. 03001234567.');
if(role==='professional'&&!services.includes(document.getElementById('primaryService').value.trim()))return show('Please choose one of the 12 Athoo service categories.');
if(!form.reportValidity())return show('Please complete all required fields.');
const value=id=>(document.getElementById(id)?.value||'').trim();
const data={role,full_name:value('fullName'),email:value('email'),phone:p,city:value('city'),primary_service:role==='professional'?value('primaryService'):'',education:role==='professional'?value('education'):'',experience_years:role==='professional'?value('experience'):'',additional_services:role==='professional'?value('extraServices'):'',notes:role==='professional'?value('professionalNotes'):'',website:value('websiteField'),consent:document.getElementById('consent').checked};
submit.disabled=true;show('Submitting your registration…','info');
try{
 const response=await fetch('api/submit.php',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data),credentials:'same-origin'});
 const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.message||'Unable to complete your registration.');
 form.reset();setRole(role);show(result.email_sent?'Registration saved! Please check your email and click the verification link (valid for 48 hours).':'Registration saved, but verification email could not be sent. Please contact official@athoo.pk for assistance.','success');
}catch(err){show(err.message==='Failed to fetch'?'Registration is not available on this preview. The secure backend must be deployed on TezHost.':err.message);}
finally{submit.disabled=false}
},true);
setRole('customer');
})();