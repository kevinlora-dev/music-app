import test from 'node:test';
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';

const url=process.env.MUSIC_APP_TEST_URL || 'https://hywyhtjfivyyhpajdkpv.supabase.co';
const key=process.env.MUSIC_APP_TEST_PUBLIC_KEY || 'sb_publishable_0yOasew_Ux1D9BkkvIQOoA_aqpWLUMo';
const password=process.env.MUSIC_APP_TEST_PASSWORD;

test('multiple instruments survive create, filtering and metadata-only edits',{skip:!password},async()=>{
  const options={auth:{persistSession:false,autoRefreshToken:false}};
  const admin=createClient(url,key,options),musician=createClient(url,key,options);
  async function login(client,email){const{data,error}=await client.auth.signInWithPassword({email,password});assert.equal(error,null,error?.message);return data.session.access_token}
  const token=await login(admin,'admin@music-app.local');
  const musicianToken=await login(musician,'musico@music-app.local');
  async function invoke(method,body,bearer=token){
    const headers={apikey:key,Authorization:`Bearer ${bearer}`};
    if(!(body instanceof FormData))headers['Content-Type']='application/json';
    const response=await fetch(`${url}/functions/v1/library`,{method,headers,body:body instanceof FormData?body:JSON.stringify(body)});
    return{status:response.status,body:await response.json()};
  }
  function form(instruments,withFile=false){
    const data=new FormData();data.set('titulo','Prueba temporal varios instrumentos');data.set('dificultad','INTERMEDIO');
    for(const instrument of instruments)data.append('instrumentos',instrument);
    if(withFile)data.set('archivo',new File(['%PDF-1.4\n% Blank test document\n%%EOF'],'test-instruments.pdf',{type:'application/pdf'}));
    return data;
  }
  let id;
  try{
    const created=await invoke('POST',form(['VIOLIN','GUITARRA','PIANO','VOZ','PIANO'],true));
    assert.equal(created.status,201,JSON.stringify(created.body));id=created.body.id;
    const{data:saved,error}=await musician.from('partituras').select('*').eq('id',id).single();assert.equal(error,null);
    assert.deepEqual(saved.instrumentos,['VIOLIN','GUITARRA','PIANO','VOZ']);
    for(const instrument of saved.instrumentos){const{data,error}=await musician.from('partituras').select('id').contains('instrumentos',[instrument]).eq('id',id);assert.equal(error,null);assert.equal(data.length,1)}
    const{data:excluded}=await musician.from('partituras').select('id').contains('instrumentos',['FLAUTA']).eq('id',id);assert.equal(excluded.length,0);
    // A legacy page may save other metadata while only sending its primary instrument.
    const legacy=form([]);legacy.set('instrumento',saved.instrumento);legacy.set('id',id);legacy.set('titulo','Prueba temporal metadatos');
    assert.equal((await invoke('PATCH',legacy)).status,200);
    const{data:retained}=await admin.from('partituras').select('instrumentos,archivo,tamanio').eq('id',id).single();
    assert.deepEqual(retained.instrumentos,saved.instrumentos);assert.equal(retained.archivo,saved.archivo);assert.equal(retained.tamanio,saved.tamanio);
    const patch=form(['FLAUTA','VIOLONCHELO_1']);patch.set('id',id);
    assert.equal((await invoke('PATCH',patch,musicianToken)).status,403);
    assert.equal((await invoke('PATCH',patch)).status,200);
    const{data:updated}=await musician.from('partituras').select('instrumentos,archivo').eq('id',id).single();
    assert.deepEqual(updated.instrumentos,['FLAUTA','VIOLONCHELO_1']);assert.equal(updated.archivo,saved.archivo);
    for(const invalid of [[],['UNKNOWN'],['PIANO','UNKNOWN']]){
      const data=form(invalid);data.set('id',id);
      assert.equal((await invoke('PATCH',data)).status,400);
    }
    const{data:unchanged}=await musician.from('partituras').select('instrumentos').eq('id',id).single();assert.deepEqual(unchanged.instrumentos,updated.instrumentos);
  }finally{
    if(id){const result=await invoke('DELETE',{id});assert.equal(result.status,200,JSON.stringify(result.body))}
    await admin.auth.signOut({scope:'local'});await musician.auth.signOut({scope:'local'});
  }
});
