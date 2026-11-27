import {db,auth,counter,normalize,message} from './firebase.js';
import {collection,doc,getDoc,onSnapshot,runTransaction} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {signInWithEmailAndPassword,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
const $=id=>document.getElementById(id);let people=[],unsubs=[];const stamp=p=>p.createdAt?.toDate().toLocaleString('th-TH',{timeZone:'Asia/Bangkok'})||'–';
const organizerUsername = 'jayjay';
const organizerEmail = 'jayjay@fun-la-yum.invalid';
const loginButton = $('login-button');
$('login').onsubmit = async event => {
  event.preventDefault();
  if (normalize($('username').value) !== organizerUsername) {
    message('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง\nIncorrect username or password.', true);
    return;
  }
  loginButton.disabled = true;
  try {
    await signInWithEmailAndPassword(auth, organizerEmail, $('password').value);
  } catch {
    message('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง\nIncorrect username or password.', true);
  } finally {
    $('password').value = '';
    loginButton.disabled = false;
  }
};
onAuthStateChanged(auth,async user=>{unsubs.forEach(f=>f());unsubs=[];$('panel').hidden=true;$('login').hidden=false;if(!user)return;try{if((await getDoc(doc(db,'admins',user.uid))).data()?.active !== true){message('ไม่มีสิทธิ์เข้าถึง\nAccess denied.',true);await signOut(auth);return}$('login').hidden=true;$('panel').hidden=false;message('');unsubs.push(onSnapshot(counter,s=>{const n=s.data()?.count??0;$('count').textContent=n+' / 10';$('progress').value=n}),onSnapshot(collection(db,'participants'),s=>{people=s.docs.map(d=>({key:d.id,...d.data()})).sort((a,b)=>(a.createdAt?.seconds||0)-(b.createdAt?.seconds||0));$('people').replaceChildren();for(const p of people){const li=document.createElement('li'),name=document.createElement('b'),time=document.createElement('small'),btn=document.createElement('button');name.textContent=p.name;time.textContent=stamp(p);const deleteLabel = document.createElement('small');
deleteLabel.lang = 'en';
deleteLabel.textContent = 'Delete';
btn.append('ลบ', deleteLabel);btn.className='secondary danger';btn.onclick=()=>remove(p);li.append(name,time,btn);$('people').append(li)}}))}catch(error){
  if (error.code === 'permission-denied') {
    message('บัญชีนี้ไม่มีสิทธิ์เข้าถึงรายชื่อ\nThis account cannot access the registration list.', true);
    await signOut(auth);
    return;
  }
  message('ไม่สามารถเข้าถึงระบบได้\nCould not open the admin area.', true);
}});
async function remove(p){if(!confirm(`ลบ ${p.name} ?\nDelete ${p.name}’s registration?`))return;try{await runTransaction(db,async tx=>{const ref=doc(db,'participants',p.key);const [c,s]=await Promise.all([tx.get(counter),tx.get(ref)]);if(!s.exists())return;tx.delete(ref);tx.delete(doc(db,'registrations',s.data().uid));tx.update(counter,{count:Math.max(0,c.data().count-1)})})}catch{message('ไม่สามารถลบได้\nCould not delete the registration.',true)}}
$('reset').onclick=async()=>{if(!confirm('ล้างรายชื่อทั้งหมด?\nClear all registrations?'))return;try{await runTransaction(db,async tx=>{const c=await tx.get(counter);const snapshot=[...people];const refs=snapshot.map(p=>doc(db,'participants',p.key));const docs=await Promise.all(refs.map(r=>tx.get(r)));if(c.data().count!==docs.filter(d=>d.exists()).length)throw Error('retry');docs.forEach(d=>{if(d.exists()){tx.delete(d.ref);tx.delete(doc(db,'registrations',d.data().uid))}});tx.set(counter,{count:0})})}catch{message('กรุณาลองใหม่\nPlease try again.',true)}};
$('logout').onclick=()=>signOut(auth);$('export').onclick=()=>{const safe=s=>'"'+String(s).replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"';const csv='\ufeffชื่อ,เวลาลงทะเบียน\n'+people.map(p=>[safe(p.name),safe(stamp(p))].join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='fun-la-yum.csv';a.click();URL.revokeObjectURL(url)};
