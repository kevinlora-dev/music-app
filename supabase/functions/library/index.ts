import { createClient } from 'npm:@supabase/supabase-js@2.121.0';
import { z } from 'npm:zod@3.23.8';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
};
const maxBytes = 10 * 1024 * 1024;
const instruments = ['VIOLIN','VIOLIN_1','VIOLIN_2','GUITARRA','PIANO','FLAUTA','VIOLONCHELO','VIOLONCHELO_1','VIOLONCHELO_2','VOZ','OTRO'] as const;
const optional = (max: number) => z.string().trim().max(max).nullable();
const scoreSchema = z.object({
  titulo: z.string().trim().min(1,'Escribe el título de la canción.').max(200),
  compositor: optional(200), arreglista: optional(200),
  instrumentos: z.array(z.enum(instruments)).min(1,'Selecciona al menos un instrumento.').max(instruments.length)
    .transform(values=>[...new Set(values)]),
  tonalidad: optional(20), compas: optional(20), numeroHimno: optional(20), tempo: optional(50),
  dificultad: z.enum(['PRINCIPIANTE','INTERMEDIO','AVANZADO']),
  descripcion: optional(2000), paginas: z.number().int().min(1).max(500).nullable(),
});
function json(value: unknown, status=200) {
  return new Response(JSON.stringify(value), {status, headers:{...cors,'Content-Type':'application/json','Cache-Control':'no-store'}});
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null,{status:204,headers:cors});
  // Explicitly authenticate every request; no reliance on client-provided roles.
  const bearer = req.headers.get('Authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!bearer) return json({error:'Inicia sesión para continuar.'},401);
  const server = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth:{persistSession:false,autoRefreshToken:false},
  });
  const {data:{user},error:authError} = await server.auth.getUser(bearer);
  if (authError || !user) return json({error:'Tu sesión venció. Vuelve a entrar.'},401);
  const {data:profile} = await server.from('profiles').select('id,role,name').eq('id',user.id).maybeSingle();
  if (!profile) return json({error:'Cuenta no autorizada.'},403);

  let reservedPath: string | null = null;
  let uploadedPath: string | null = null;
  let committed = false;
  try {
    if (req.method === 'GET') {
      if (profile.role !== 'ADMIN') return json({error:'Solo Admin puede consultar el almacenamiento.'},403);
      const {data,error} = await server.rpc('library_quota');
      if (error) throw error;
      return json(data);
    }
    const isJson = req.headers.get('Content-Type')?.includes('application/json');
    if (req.method === 'POST' && isJson) {
      const body = await req.json();
      if (body.action !== 'download' || !z.string().uuid().safeParse(body.id).success) return json({error:'Operación inválida.'},400);
      const {error} = await server.from('download_events').insert({user_id:user.id,partitura_id:body.id});
      if (error) return json({error:'No se pudo registrar la descarga.'},400);
      return json({ok:true});
    }
    if (profile.role !== 'ADMIN') return json({error:'Solo Admin puede modificar la biblioteca.'},403);
    if (req.method === 'DELETE') {
      const {id} = await req.json();
      if (!z.string().uuid().safeParse(id).success) return json({error:'Identificador inválido.'},400);
      const {data:old,error} = await server.from('partituras').select('*').eq('id',id).maybeSingle();
      if (error) throw error;
      if (!old) return json({error:'Partitura no encontrada.'},404);
      // Keep the row until storage deletion succeeds, so a failure is retryable.
      const {error:storageError} = await server.storage.from('partituras').remove([old.archivo]);
      if (storageError) throw storageError;
      const {error:deleteError} = await server.from('partituras').delete().eq('id',id);
      if (deleteError) throw deleteError;
      return json({ok:true});
    }
    if (!['POST','PATCH'].includes(req.method)) return json({error:'Método no permitido.'},405);
    const length = Number(req.headers.get('Content-Length') || 0);
    if (length > maxBytes + 100000) return json({error:'El PDF supera los 10 MB.'},413);
    const form = await req.formData();
    const id = req.method === 'PATCH' ? String(form.get('id') || '') : crypto.randomUUID();
    if (!z.string().uuid().safeParse(id).success) return json({error:'Identificador inválido.'},400);
    let old: Record<string,unknown> | null = null;
    if (req.method === 'PATCH') {
      const {data,error} = await server.from('partituras').select('*').eq('id',id).maybeSingle();
      if (error) throw error;
      if (!data) return json({error:'Partitura no encontrada.'},404);
      old = data;
    }
    const nullable = (field: string) => String(form.get(field) || '').trim() || null;
    // Keep older open pages working; metadata-only edits retain all selections.
    const selectedInstruments = form.has('instrumentos')
      ? form.getAll('instrumentos')
      : old && form.get('instrumento') === old.instrumento
        ? old.instrumentos ?? [old.instrumento]
        : [form.get('instrumento')];
    const parsed = scoreSchema.safeParse({
      titulo:form.get('titulo'), compositor:nullable('compositor'), arreglista:nullable('arreglista'),
      instrumentos:selectedInstruments, tonalidad:nullable('tonalidad'), compas:nullable('compas'),
      numeroHimno:nullable('numeroHimno'), tempo:nullable('tempo'),
      dificultad:form.get('dificultad') || 'INTERMEDIO', descripcion:nullable('descripcion'),
      paginas:nullable('paginas') ? Number(form.get('paginas')) : null,
    });
    if (!parsed.success) return json({error:parsed.error.issues[0].message},400);
    const file = form.get('archivo');
    let fileData = old ? {archivo:old.archivo,archivoOriginal:old.archivoOriginal,tamanio:old.tamanio} : null;
    if (file instanceof File && file.size > 0) {
      if (file.size > maxBytes) return json({error:'El PDF supera los 10 MB. Comprímelo antes de subirlo.'},413);
      if (!file.name.toLowerCase().endsWith('.pdf')) return json({error:'Solo se aceptan archivos PDF.'},400);
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (new TextDecoder().decode(bytes.subarray(0,5)) !== '%PDF-') return json({error:'El archivo no es un PDF válido.'},400);
      reservedPath = `${crypto.randomUUID()}.pdf`;
      const {error:reserveError} = await server.rpc('library_quota',{p_action:'reserve',p_bytes:bytes.byteLength,p_path:reservedPath});
      if (reserveError) return json({error:reserveError.message},507);
      const {error:uploadError} = await server.storage.from('partituras').upload(reservedPath,bytes,{contentType:'application/pdf',upsert:false});
      if (uploadError) throw uploadError;
      uploadedPath = reservedPath;
      fileData = {archivo:reservedPath,archivoOriginal:file.name.slice(0,250),tamanio:bytes.byteLength};
    }
    if (!fileData) return json({error:'Selecciona un archivo PDF.'},400);
    const record = {...parsed.data,instrumento:parsed.data.instrumentos[0],...fileData,updatedAt:new Date().toISOString()};
    const mutation = old
      ? server.from('partituras').update(record).eq('id',id)
      : server.from('partituras').insert({...record,id,uploadedById:user.id});
    const {error:saveError} = await mutation;
    if (saveError) throw saveError;
    committed = true;
    if (old && uploadedPath) {
      const {error:cleanupError} = await server.storage.from('partituras').remove([String(old.archivo)]);
      if (cleanupError) console.error('Old PDF cleanup failed',cleanupError.message);
    }
    return json({id},old ? 200 : 201);
  } catch (error) {
    console.error('Library operation failed',error instanceof Error ? error.message : 'Unknown error');
    return json({error:'No se pudo guardar el cambio. Inténtalo de nuevo.'},500);
  } finally {
    if (uploadedPath && !committed) await server.storage.from('partituras').remove([uploadedPath]);
    if (reservedPath) await server.rpc('library_quota',{p_action:'release',p_path:reservedPath});
  }
});
