import test from 'node:test';
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';

const url=process.env.MUSIC_APP_TEST_URL || 'https://hywyhtjfivyyhpajdkpv.supabase.co';
const key=process.env.MUSIC_APP_TEST_PUBLIC_KEY || 'sb_publishable_0yOasew_Ux1D9BkkvIQOoA_aqpWLUMo';
const password=process.env.MUSIC_APP_TEST_PASSWORD;
const client=()=>createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const blankPdf=new TextEncoder().encode('%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n');

test('cloud accounts, storage permissions and complete PDF lifecycle',{skip:!password},async()=>{
  const admin=client(),musician=client(),anonymous=client();
  async function login(supabase,email){
    const{data,error}=await supabase.auth.signInWithPassword({email,password});
    assert.equal(error,null,error?.message);return data.session.access_token;
  }
  const adminToken=await login(admin,'admin@music-app.local');
  const musicianToken=await login(musician,'musico@music-app.local');
  const invoke=async(token,method='GET',body)=>{
    const headers={apikey:key};if(token)headers.Authorization=`Bearer ${token}`;
    if(body&&!(body instanceof FormData))headers['Content-Type']='application/json';
    const response=await fetch(`${url}/functions/v1/library`,{method,headers,body:body?(body instanceof FormData?body:JSON.stringify(body)):undefined});
    return {status:response.status,body:await response.json()};
  };
  const makeForm=(title='Prueba temporal de publicación')=>{const form=new FormData();form.set('titulo',title);form.set('instrumento','PIANO');form.set('dificultad','INTERMEDIO');form.set('compas','4/4');form.set('numeroHimno','999');form.set('archivo',new File([blankPdf],'test-blank.pdf',{type:'application/pdf'}));return form};
  let fixture;
  try{
    assert.equal((await invoke(null)).status,401);
    assert.equal((await invoke('invalid-token')).status,401);
    assert.equal((await invoke(musicianToken)).status,403);
    const quota=await invoke(adminToken);assert.equal(quota.status,200,JSON.stringify(quota.body));assert.equal(quota.body.limitBytes,800*1024*1024);
    const{error:quotaError}=await musician.rpc('library_quota');assert.ok(quotaError,'Quota management must not be publicly callable');
    const{error:signupError}=await anonymous.auth.signUp({email:`not-allowed-${crypto.randomUUID()}@example.com`,password:'Test-only-123!'});assert.ok(signupError,'Public signup must be disabled');assert.match(signupError.message,/not allowed|disabled/i);
    const{data:profile}=await musician.from('profiles').select('*').single();assert.equal(profile.role,'MIEMBRO');
    const{error:roleError}=await musician.from('profiles').update({role:'ADMIN'}).eq('id',profile.id);assert.ok(roleError,'Musician must not change roles');
    const{error:directWriteError}=await admin.storage.from('partituras').upload(`${crypto.randomUUID()}.pdf`,blankPdf,{contentType:'application/pdf'});assert.ok(directWriteError,'All uploads must pass the capacity-enforcing function');
    assert.equal((await invoke(musicianToken,'POST',makeForm())).status,403);
    const fake=makeForm();fake.set('archivo',new File(['not a PDF'],'fake.pdf',{type:'application/pdf'}));assert.equal((await invoke(adminToken,'POST',fake)).status,400);
    const created=await invoke(adminToken,'POST',makeForm());assert.equal(created.status,201,JSON.stringify(created.body));fixture=created.body.id;assert.ok(fixture);
    const{data:score,error:readError}=await musician.from('partituras').select('*').eq('id',fixture).single();assert.equal(readError,null);assert.equal(score.compas,'4/4');
    const{error:directDbError}=await musician.from('partituras').update({titulo:'Forbidden'}).eq('id',fixture);assert.ok(directDbError);
    const{data:anonymousRows}=await anonymous.from('partituras').select('*').eq('id',fixture);assert.ok(!anonymousRows?.length);
    for(const supabase of [admin,musician]){const{data,error}=await supabase.storage.from('partituras').download(score.archivo);assert.equal(error,null);assert.deepEqual(new Uint8Array(await data.arrayBuffer()),blankPdf)}
    const{error:anonymousPdfError}=await anonymous.storage.from('partituras').download(score.archivo);assert.ok(anonymousPdfError);
    const patch=makeForm('Prueba temporal actualizada');patch.delete('archivo');patch.set('id',fixture);assert.equal((await invoke(musicianToken,'PATCH',patch)).status,403);assert.equal((await invoke(adminToken,'PATCH',patch)).status,200);
    assert.equal((await invoke(musicianToken,'DELETE',{id:fixture})).status,403);
    assert.equal((await invoke(musicianToken,'POST',{action:'download',id:fixture})).status,200);
  }finally{
    if(fixture){const result=await invoke(adminToken,'DELETE',{id:fixture});assert.equal(result.status,200,JSON.stringify(result.body))}
    await admin.auth.signOut({scope:'local'});await musician.auth.signOut({scope:'local'});
  }
});
