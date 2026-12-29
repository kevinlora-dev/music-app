import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Download, Eye, FileText, Library, Loader2, LogIn, LogOut, Music, Pencil, Search, ShieldCheck, Trash2, UploadCloud, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from './auth';
import { scoreInstruments } from './lib/instruments';
import { supabase, libraryRequest, usernameEmail, type Quota, type Score } from './lib/supabase';
import { cn, formatBytes, instrumentoLabel, dificultadLabel, INSTRUMENTOS } from './lib/utils';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Select } from './components/ui/select';
import { Card } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { InstrumentTile } from './components/instrument-icon';
import { PdfPreview } from './components/pdf-preview';
import { ScoreForm } from './components/score-form';
import { ThemeToggle } from './components/theme-toggle';

export function Busy({children='Cargando…'}:{children?:ReactNode}) {
  return <div role="status" className="flex min-h-48 items-center justify-center gap-2 p-8 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" />{children}</div>;
}
function Failure({message,retry}:{message:string;retry?:()=>void}) {
  return <Card className="p-8 text-center" role="alert"><p>{message}</p>{retry && <Button className="mt-4" variant="outline" onClick={retry}>Volver a intentar</Button>}</Card>;
}
function Login() {
  const {profile,loading} = useAuth();
  const [busy,setBusy] = useState(false);
  const [showPassword,setShowPassword] = useState(false);
  if (loading) return <Busy />;
  if (profile) return <Navigate to="/dashboard" replace />;
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = usernameEmail(String(data.get('username') || ''));
    if (!email) {toast.error('Usuario o contraseña incorrectos');return}
    setBusy(true);
    try {
      const {error} = await supabase.auth.signInWithPassword({email,password:String(data.get('password') || '')});
      if (error) throw error;
    } catch {toast.error('No se pudo entrar. Comprueba el usuario, la contraseña y tu conexión.')}
    finally {setBusy(false)}
  }
  return <main className="grid min-h-screen lg:grid-cols-2">
    <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-stage text-white lg:flex">
      <div className="bg-ornament absolute inset-0 opacity-50" />
      <div className="relative p-10 text-xs uppercase tracking-[0.3em] text-gold-300/80">Iglesia Adventista</div>
      <div className="relative flex flex-col items-center px-10 pb-16 text-center">
        <img src="/logo.jpg" width="260" height="260" alt="Ministerio de Música San Andrés" className="h-56 w-56 rounded-3xl shadow-2xl ring-1 ring-white/10" />
        <p className="mt-10 max-w-md text-base text-white/70">Una biblioteca digital de partituras para el Ministerio de Música de San Andrés.</p>
        <blockquote className="mt-8 border-l-2 border-gold-400/60 pl-4 text-left font-serif italic text-white/80">«Cantad alegres a Dios, habitantes de toda la tierra; servid a Jehová con alegría.»<footer className="mt-2 text-sm not-italic text-white/50">Salmos 100:1–2</footer></blockquote>
      </div>
      <div className="relative flex justify-between border-t border-white/10 px-10 py-6 text-xs text-white/40"><span>Ministerio San Andrés</span><span>SOLI · DEO · GLORIA</span></div>
    </section>
    <section className="relative flex items-center justify-center p-6 pt-20 sm:p-10"><div className="absolute right-4 top-4"><ThemeToggle /></div><div className="w-full max-w-md animate-fade-in">
      <div className="mb-8 flex items-center gap-3 lg:hidden"><img src="/logo.jpg" alt="Ministerio San Andrés" width="56" height="56" className="rounded-xl" /><div><p className="text-xs uppercase tracking-widest text-muted-foreground">Ministerio de Música</p><p className="font-serif">San Andrés</p></div></div>
      <h1 className="font-serif text-3xl tracking-tight">Bienvenido</h1><p className="mb-8 mt-2 text-sm text-muted-foreground">Inicia sesión para acceder a la biblioteca de partituras.</p>
      <form className="space-y-5" onSubmit={submit}>
        <div className="space-y-2"><Label htmlFor="username">Usuario</Label><Input id="username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required placeholder="Admin o Músico" /></div>
        <div className="space-y-2"><div className="flex items-center justify-between"><Label htmlFor="password">Contraseña</Label><button type="button" className="text-xs text-muted-foreground" onClick={()=>setShowPassword(!showPassword)}>{showPassword?'Ocultar':'Mostrar'}</button></div><Input id="password" name="password" type={showPassword?'text':'password'} autoComplete="current-password" required /></div>
        <Button type="submit" variant="gold" size="lg" className="w-full" disabled={busy}>{busy?<Loader2 className="h-4 w-4 animate-spin" />:<LogIn className="h-4 w-4" />}{busy?'Iniciando sesión…':'Entrar a la biblioteca'}</Button>
      </form><p className="mt-8 text-center text-xs text-muted-foreground">Accede con el usuario Admin o Músico del ministerio.</p>
    </div></section>
  </main>;
}
function Layout() {
  const {profile,loading} = useAuth();
  const location = useLocation();
  if (loading) return <Busy />;
  if (!profile) return <Navigate to="/" replace />;
  const links = [{to:'/dashboard',label:'Partituras',Icon:Library},...(profile.role==='ADMIN'?[{to:'/dashboard/partituras/nueva',label:'Subir',Icon:UploadCloud},{to:'/dashboard/accesos',label:'Accesos',Icon:Users}]:[])];
  return <div className="min-h-screen bg-background">
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/90 backdrop-blur-md"><div className="container flex h-16 items-center justify-between gap-2">
      <Link to="/dashboard" className="flex items-center gap-3"><img src="/logo.jpg" alt="San Andrés" width="40" height="40" className="rounded-lg" /><div className="hidden sm:block"><p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Ministerio de Música</p><p className="font-serif">San Andrés</p></div></Link>
      <nav aria-label="Navegación principal" className="flex gap-1">{links.map(({to,label,Icon})=><Link key={to} to={to} className={cn('flex items-center gap-2 rounded-md px-3 py-2 text-sm',location.pathname===to?'bg-secondary font-medium':'text-muted-foreground hover:bg-secondary/60')}><Icon className="h-4 w-4" /><span className="hidden sm:inline">{label}</span><span className="sr-only sm:hidden">{label}</span></Link>)}</nav>
      <div className="flex items-center gap-2"><ThemeToggle /><div className="hidden text-right md:block"><p className="text-sm font-medium">{profile.name}</p><p className="text-[11px] uppercase text-muted-foreground">{profile.role==='ADMIN'?'Administrador':'Músico'}</p></div><Button size="icon" variant="ghost" title="Cerrar sesión" aria-label="Cerrar sesión" onClick={()=>void supabase.auth.signOut().then(({error})=>{if(error)toast.error('No se pudo cerrar sesión')})}><LogOut className="h-4 w-4" /></Button></div>
    </div></header>
    <main className="container py-8"><Outlet /></main>
    <footer className="container border-t py-6 text-center text-xs text-muted-foreground">Ministerio de Música · Iglesia Adventista del Séptimo Día San Andrés</footer>
  </div>;
}
function StorageMeter() {
  const [quota,setQuota]=useState<Quota|null>(null);
  const [error,setError]=useState(false);
  useEffect(()=>{libraryRequest(undefined,'GET').then(setQuota).catch(()=>setError(true))},[]);
  if(error) return <p className="text-sm text-muted-foreground">No se pudo consultar el espacio disponible.</p>;
  if(!quota) return <p className="text-sm text-muted-foreground">Consultando almacenamiento…</p>;
  const used=Number(quota.usedBytes)+Number(quota.reservedBytes), percent=Math.min(100,used/quota.limitBytes*100);
  return <Card className="p-5"><div className="flex flex-wrap items-center justify-between gap-2 text-sm"><span className="font-medium">Almacenamiento de partituras</span><span>{formatBytes(used)} de {formatBytes(quota.limitBytes)}</span></div><progress aria-label="Almacenamiento utilizado" value={used} max={quota.limitBytes} className="mt-3 h-2 w-full accent-[#a86c2c]" /><p className="mt-2 text-xs text-muted-foreground">{percent>=80?'Queda poco espacio. Revisa archivos que ya no necesiten antes de subir más.':'PDF de hasta 10 MB. El límite de la biblioteca deja margen dentro del plan gratuito.'}</p></Card>;
}
function Dashboard() {
  const {profile}=useAuth();
  const [query,setQuery]=useState(''),[debounced,setDebounced]=useState(''),[instrument,setInstrument]=useState('TODOS'),[page,setPage]=useState(0);
  const [scores,setScores]=useState<Score[]>([]),[count,setCount]=useState(0),[busy,setBusy]=useState(true),[error,setError]=useState(''),[refresh,setRefresh]=useState(0);
  const [stats,setStats]=useState({total:0,violin:0,guitarra:0,piano:0});
  useEffect(()=>{const timeout=setTimeout(()=>{setDebounced(query);setPage(0)},300);return()=>clearTimeout(timeout)},[query]);
  useEffect(()=>{let active=true;setBusy(true);setError('');
    let request=supabase.from('partituras').select('*',{count:'exact'}).order('createdAt',{ascending:false});
    if(instrument!=='TODOS') request=request.contains('instrumentos',[instrument]);
    const term=debounced.replace(/[,%()"\\]/g,' ').trim();
    if(term) request=request.or(`titulo.ilike.%${term}%,compositor.ilike.%${term}%,numeroHimno.ilike.%${term}%`);
    request.range(page*24,page*24+23).then(({data,count,error})=>{if(!active)return;setBusy(false);if(error){setError('No se pudo cargar la biblioteca. Comprueba tu conexión.');return}setScores(data as Score[]);setCount(count||0)});
    return()=>{active=false};
  },[debounced,instrument,page,refresh]);
  useEffect(()=>{supabase.rpc('library_counts').then(({data,error})=>{if(!error&&data)setStats(data)})},[refresh]);
  return <div className="space-y-8">
    <section className="relative overflow-hidden rounded-2xl bg-gradient-stage p-8 text-white sm:p-12"><div className="bg-ornament absolute inset-0 opacity-40" /><div className="relative max-w-2xl"><p className="text-xs uppercase tracking-[0.3em] text-gold-300">Biblioteca · {stats.total} partituras</p><h1 className="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Bienvenido, {profile?.name}.</h1><p className="mt-3 text-white/70">Encuentra las partituras del ministerio, prepara tu instrumento y acompaña el próximo culto.</p>{profile?.role==='ADMIN'&&<div className="mt-6 flex flex-wrap gap-3"><Link to="/dashboard/partituras/nueva"><Button variant="gold" size="lg"><UploadCloud className="h-4 w-4" />Subir partitura</Button></Link><Link to="/dashboard/accesos"><Button variant="outline" size="lg" className="border-white/20 bg-white/5 text-white hover:text-white">Ver accesos</Button></Link></div>}</div></section>
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[['Total',stats.total],['Violín',stats.violin],['Guitarra',stats.guitarra],['Piano',stats.piano]].map(([label,value])=><Card key={label} className="p-4"><p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p><p className="mt-2 font-serif text-3xl">{value}</p></Card>)}</section>
    {profile?.role==='ADMIN'&&<StorageMeter />}
    <section aria-label="Buscar partituras" className="flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label="Buscar por número de himno, título o compositor" className="pl-10" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Número de himno, título o compositor…" /></div><Select aria-label="Filtrar por instrumento" value={instrument} onChange={e=>{setInstrument(e.target.value);setPage(0)}} className="sm:w-56"><option value="TODOS">Todos los instrumentos</option>{INSTRUMENTOS.map(i=><option key={i.value} value={i.value}>{i.label}</option>)}</Select></section>
    {busy?<Busy>Cargando partituras…</Busy>:error?<Failure message={error} retry={()=>setRefresh(v=>v+1)} />:scores.length===0?<Card className="p-12 text-center"><Library className="mx-auto h-10 w-10 text-muted-foreground" /><h2 className="mt-4 font-serif text-2xl">{debounced||instrument!=='TODOS'?'No hay resultados':'Aún no hay partituras'}</h2><p className="mt-2 text-sm text-muted-foreground">{profile?.role==='ADMIN'?'Puedes subir un PDF para comenzar la biblioteca.':'El administrador agregará el material del ministerio.'}</p></Card>:<section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Partituras">{scores.map(score=><Link key={score.id} to={`/dashboard/partituras/${score.id}`}><Card className="paper h-full p-5 transition hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-lg"><div className="flex gap-4"><InstrumentTile instrumento={scoreInstruments(score).length>1?"OTRO":score.instrumento} /><div className="min-w-0"><h2 className="truncate font-serif text-lg">{score.titulo}</h2><p className="mt-1 truncate text-sm text-muted-foreground">{score.compositor||'Compositor no indicado'}</p></div></div><div className="mt-5 flex flex-wrap gap-2">{scoreInstruments(score).map(instrument=><Badge key={instrument} variant="gold">{instrumentoLabel(instrument)}</Badge>)}{score.numeroHimno&&<Badge variant="outline">Himno {score.numeroHimno}</Badge>}{score.tonalidad&&<Badge variant="outline">{score.tonalidad}</Badge>}{score.compas&&<Badge variant="outline">{score.compas}</Badge>}</div><p className="mt-5 flex items-center gap-2 border-t pt-4 text-xs text-muted-foreground"><FileText className="h-3.5 w-3.5" />PDF · {formatBytes(score.tamanio)}{score.paginas?` · ${score.paginas} pág.`:''}</p></Card></Link>)}</section>}
    {count>24&&<div className="flex items-center justify-between gap-3"><Button variant="outline" disabled={page===0||busy} onClick={()=>setPage(p=>p-1)}>Anterior</Button><span className="text-sm">Página {page+1} de {Math.ceil(count/24)}</span><Button variant="outline" disabled={(page+1)*24>=count||busy} onClick={()=>setPage(p=>p+1)}>Siguiente</Button></div>}
  </div>;
}
function useScore(id:string|undefined) {
  const [score,setScore]=useState<Score|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState('');
  useEffect(()=>{let active=true;setBusy(true);setError('');supabase.from('partituras').select('*').eq('id',id||'').maybeSingle().then(({data,error})=>{if(!active)return;setBusy(false);if(error)setError('No se pudo cargar la partitura.');else if(!data)setError('Partitura no encontrada.');else setScore(data as Score)});return()=>{active=false}},[id]);
  return {score,busy,error};
}
function Detail() {
  const {id}=useParams(),{profile}=useAuth(),navigate=useNavigate();
  const {score,busy,error}=useScore(id);
  const [pdfUrl,setPdfUrl]=useState(''),[pdfError,setPdfError]=useState(''),[deleting,setDeleting]=useState(false),[confirmDelete,setConfirmDelete]=useState(false);
  useEffect(()=>{let active=true,url='';setPdfUrl('');setPdfError('');if(!score)return;
    supabase.storage.from('partituras').download(score.archivo).then(({data,error})=>{if(!active)return;if(error||!data){setPdfError('No se pudo abrir el PDF. Vuelve a cargar la página.');return}url=URL.createObjectURL(data);setPdfUrl(url)});
    return()=>{active=false;if(url)URL.revokeObjectURL(url)};
  },[score?.archivo]);
  if(busy)return <Busy />;if(error||!score)return <Failure message={error||'Partitura no encontrada.'} />;
  const current=score;
  function download(){if(!pdfUrl)return;const link=document.createElement('a');link.href=pdfUrl;link.download=current.archivoOriginal;link.click();void libraryRequest({action:'download',id:current.id}).catch(()=>{})}
  async function remove(){setDeleting(true);try{await libraryRequest({id:current.id},'DELETE');toast.success('Partitura eliminada');navigate('/dashboard')}catch(error){toast.error(error instanceof Error?error.message:'No se pudo eliminar')}finally{setDeleting(false)}}
  return <div className="mx-auto max-w-5xl space-y-8"><Link to="/dashboard" className="text-sm text-muted-foreground underline-offset-4 hover:underline">Volver a la biblioteca</Link><Card className="paper p-8"><div className="flex flex-col gap-6 sm:flex-row"><InstrumentTile instrumento={scoreInstruments(score).length>1?"OTRO":score.instrumento}/><div className="min-w-0 flex-1"><p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">{scoreInstruments(score).map(instrumentoLabel).join(' · ')}{score.numeroHimno?` · Himno ${score.numeroHimno}`:''}</p><h1 className="mt-2 font-serif text-4xl tracking-tight">{score.titulo}</h1>{score.compositor&&<p className="mt-2 text-lg text-muted-foreground">{score.compositor}{score.arreglista?` · Arreglo: ${score.arreglista}`:''}</p>}<div className="mt-4 flex flex-wrap gap-2">{score.tonalidad&&<Badge variant="outline">Tonalidad: {score.tonalidad}</Badge>}{score.compas&&<Badge variant="outline">Compás: {score.compas}</Badge>}{score.tempo&&<Badge variant="outline">Tempo: {score.tempo}</Badge>}<Badge variant="secondary">{dificultadLabel(score.dificultad)}</Badge></div><div className="mt-6 flex flex-wrap gap-3"><Button variant="gold" size="lg" onClick={download} disabled={!pdfUrl}><Download className="h-4 w-4" />Descargar PDF</Button>{profile?.role==='ADMIN'&&<><Link to={`/dashboard/partituras/${score.id}/editar`}><Button variant="outline" size="lg"><Pencil className="h-4 w-4"/>Editar</Button></Link><Button variant="outline" size="lg" onClick={()=>setConfirmDelete(true)}><Trash2 className="h-4 w-4"/>Eliminar</Button></>}</div></div></div></Card>
    {confirmDelete&&<Card role="alertdialog" aria-label="Confirmar eliminación" className="border-destructive p-6"><p>¿Eliminar «{score.titulo}» y su PDF de la biblioteca?</p><div className="mt-4 flex gap-2"><Button variant="outline" disabled={deleting} onClick={()=>setConfirmDelete(false)}>Cancelar</Button><Button variant="destructive" disabled={deleting} onClick={()=>void remove()}>{deleting?'Eliminando…':'Eliminar partitura'}</Button></div></Card>}
    <section className="space-y-3"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground"><Eye className="h-4 w-4"/>Vista previa</h2><p className="text-xs text-muted-foreground">{formatBytes(score.tamanio)}{score.paginas?` · ${score.paginas} páginas`:''}</p></div>{pdfError?<Failure message={pdfError}/>:pdfUrl?<PdfPreview src={pdfUrl} title={score.titulo}/>:<Busy>Cargando PDF…</Busy>}</section>
    <div className="grid gap-4 sm:grid-cols-2"><Card className="p-6"><p className="text-xs uppercase text-muted-foreground">Archivo</p><p className="mt-2 break-words text-sm">{score.archivoOriginal}</p></Card><Card className="p-6"><p className="text-xs uppercase text-muted-foreground">Fecha</p><p className="mt-2 text-sm">{new Intl.DateTimeFormat('es-CO',{dateStyle:'long'}).format(new Date(score.createdAt))}</p></Card></div>{score.descripcion&&<Card className="p-8"><h2 className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground"><Music className="h-4 w-4"/>Notas</h2><p className="mt-3 whitespace-pre-wrap">{score.descripcion}</p></Card>}
  </div>;
}
function Edit(){const{id}=useParams(),{score,busy,error}=useScore(id);if(busy)return <Busy/>;if(error||!score)return <Failure message={error||'Partitura no encontrada.'}/>;return <ScoreForm initial={score}/>}
function AdminOnly(){const{profile}=useAuth();return profile?.role==='ADMIN'?<Outlet/>:<Navigate to="/dashboard" replace/>}
function Accounts(){return <div className="space-y-8"><header><p className="text-xs uppercase tracking-widest text-gold-700 dark:text-gold-300">Administración</p><h1 className="mt-2 font-serif text-4xl">Accesos del ministerio</h1><p className="mt-2 text-sm text-muted-foreground">Existen dos cuentas compartidas. No hay registro de nuevos usuarios.</p></header><div className="grid gap-4 sm:grid-cols-2"><Card className="p-6"><ShieldCheck className="mb-3 h-6 w-6 text-gold-600"/><h2 className="font-serif text-2xl">Admin</h2><p className="mt-2 text-sm text-muted-foreground">Sube, edita, elimina, visualiza y descarga partituras.</p></Card><Card className="p-6"><Users className="mb-3 h-6 w-6 text-gold-600"/><h2 className="font-serif text-2xl">Músico</h2><p className="mt-2 text-sm text-muted-foreground">Busca, visualiza y descarga las partituras del ministerio.</p></Card></div><StorageMeter/></div>}

export default function App(){return <Routes><Route path="/" element={<Login/>}/><Route element={<Layout/>}><Route path="/dashboard" element={<Dashboard/>}/><Route element={<AdminOnly/>}><Route path="/dashboard/partituras/nueva" element={<ScoreForm/>}/><Route path="/dashboard/partituras/:id/editar" element={<Edit/>}/><Route path="/dashboard/accesos" element={<Accounts/>}/></Route><Route path="/dashboard/partituras/:id" element={<Detail/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes>}
