import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Activity, ArrowDownRight, ArrowUpRight, BriefcaseBusiness, CalendarDays,
  Check, CheckCircle2, ChevronDown, Clock3, CreditCard, Edit3,
  FolderKanban, LayoutDashboard, ListTodo, LogOut, Menu, MoreHorizontal,
  Plus, Search, Settings2, Trash2, Users, X, TrendingUp,
  Wallet, Building2, CircleAlert, RefreshCw, Download, CalendarClock, ArrowRight, Sparkles, LockKeyhole
} from 'lucide-react';
import LoginScreen from './LoginScreen';
const RevenueChart = lazy(() => import('./RevenueChart'));

type Project = {id:number;name:string;client:string;status:string;progress:number;due_date:string|null;color:string;created_at?:string};
type Contact = {id:number;name:string;company:string;email:string;initials:string;color:string;created_at?:string};
type Task = {id:number;title:string;project:string;priority:string;status:string;due_date:string|null;created_at?:string};
type Revenue = {id:number;label:string;amount:string;occurred_on:string};
type ActivityEvent = {id:number;title:string;detail:string;category:string;created_at:string};
type Page = 'Overview'|'Projects'|'Tasks'|'Clients'|'Reports'|'Settings';
type EditorKind = 'project'|'contact'|'task';
type EditorState = {id?:number;name:string;company:string;email:string;status:string;progress:string;due_date:string;priority:string;project:string};
const API = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/,'');
const money = (value:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(value);
const dateLabel = (value:string|null)=>value?new Date(value+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'No date';
const emptyEditor=():EditorState=>({name:'',company:'',email:'',status:'Planning',progress:'0',due_date:'',priority:'Medium',project:''});
const navItems:{page:Page;icon:any;group:string}[]=[
 {page:'Overview',icon:LayoutDashboard,group:'Workspace'},
 {page:'Projects',icon:FolderKanban,group:'Workspace'},
 {page:'Tasks',icon:ListTodo,group:'Workspace'},
 {page:'Clients',icon:Users,group:'Workspace'},
 {page:'Reports',icon:Activity,group:'Manage'},
 {page:'Settings',icon:Settings2,group:'Manage'},
];
const imageFor=(name:string)=>{const value=name.toLowerCase();return value.includes('finance')?'bank':value.includes('brand')||value.includes('commerce')?'brand':value.includes('customer')||value.includes('shipment')||value.includes('portal')?'customer':'studio';};

function App(){
 const [page,setPage]=useState<Page>('Overview');
 const [projects,setProjects]=useState<Project[]>([]);
 const [contacts,setContacts]=useState<Contact[]>([]);
 const [tasks,setTasks]=useState<Task[]>([]);
 const [revenue,setRevenue]=useState<Revenue[]>([]);
 const [activity,setActivity]=useState<ActivityEvent[]>([]);
 const [query,setQuery]=useState('');
 const [modal,setModal]=useState<EditorKind|null>(null);
 const [editing,setEditing]=useState<EditorState>(emptyEditor());
 const [menu,setMenu]=useState(false);
 const [notice,setNotice]=useState('');
 const [error,setError]=useState('');
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [token,setToken]=useState<string|null>(()=>localStorage.getItem('asterloom_token'));
 const [accountName,setAccountName]=useState(()=>localStorage.getItem('asterloom_user')||'');
 const [loginLoading,setLoginLoading]=useState(false);
 const [loginError,setLoginError]=useState('');
 const [range,setRange]=useState('12M');
 const [filter,setFilter]=useState('All');
 const [apiState,setApiState]=useState<'Connected'|'Offline'>('Offline');
 const [showReadOnlyNote,setShowReadOnlyNote]=useState(true);

 const request=useCallback(async(path:string,options:RequestInit={})=>{
   const headers=new Headers(options.headers||{});
   headers.set('Content-Type','application/json');
   if(token)headers.set('Authorization','Token '+token);
   const response=await fetch(API+path,{...options,headers});
   if(response.status===204)return null;
   const body=await response.json().catch(()=>({}));
   if(!response.ok){
     const message=body.detail||Object.values(body).flat().join(' ')||'The request could not be completed.';
     throw new Error(String(message));
   }
   return body;
 },[token]);

 const loadWorkspace=useCallback(async()=>{
   if(!token)return;
   try{
     const data=await request('/dashboard/');
     setProjects(data.projects||[]);setContacts(data.contacts||[]);
     setTasks(data.tasks||[]);setRevenue(data.revenue||[]);
     setActivity(data.activity||[]);setApiState('Connected');
   }catch(e){
     const message=e instanceof Error?e.message:'Could not load your workspace.';
     if(message.toLowerCase().includes('token')||message.toLowerCase().includes('authentication')){
       localStorage.removeItem('asterloom_token');setToken(null);setLoginError('Your session expired. Please sign in again.');
     }else{setError(message);setApiState('Offline');}
   }finally{setLoading(false);}
 },[token,request]);

 useEffect(()=>{const timer=window.setTimeout(()=>{void loadWorkspace();},0);return()=>window.clearTimeout(timer);},[loadWorkspace]);
 useEffect(()=>{if(!notice)return;const timer=window.setTimeout(()=>setNotice(''),3200);return()=>window.clearTimeout(timer);},[notice]);
 useEffect(()=>{
   const targets=document.querySelectorAll('.content-wrap .stats-grid,.content-wrap .dashboard-grid,.content-wrap .projects-panel,.content-wrap .listing-panel,.content-wrap .report-chart,.content-wrap .report-lower');
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){targets.forEach(el=>el.classList.add('is-visible'));return;}
   const observer=new IntersectionObserver(entries=>{
     entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}});
   },{threshold:0.12,rootMargin:'0px 0px -35px 0px'});
   targets.forEach(el=>{el.classList.add('reveal-on-scroll');observer.observe(el);});
   return()=>observer.disconnect();
 },[page,loading]);

 const filteredProjects=useMemo(()=>projects.filter(p=>(p.name+' '+p.client).toLowerCase().includes(query.toLowerCase())&&(filter==='All'||p.status===filter)),[projects,query,filter]);
 const filteredContacts=useMemo(()=>contacts.filter(c=>(c.name+' '+c.company+' '+c.email).toLowerCase().includes(query.toLowerCase())),[contacts,query]);
 const filteredTasks=useMemo(()=>tasks.filter(t=>(t.title+' '+t.project).toLowerCase().includes(query.toLowerCase())),[tasks,query]);
 const completed=tasks.filter(t=>t.status==='Done').length;
 const active=projects.filter(p=>p.status!=='Completed').length;
 const totalRevenue=revenue.reduce((sum,item)=>sum+Number(item.amount),0);
 const chronologicalRevenue=useMemo(()=>[...revenue].sort((a,b)=>a.occurred_on.localeCompare(b.occurred_on)),[revenue]);
 const latestRevenue=Number(chronologicalRevenue.at(-1)?.amount||0);
 const previousRevenue=Number(chronologicalRevenue.at(-2)?.amount||0);
 const revenueChange=previousRevenue?((latestRevenue-previousRevenue)/previousRevenue)*100:0;
 const deliveryItems=useMemo(()=>{
   const taskItems=tasks.filter(t=>t.due_date&&t.status!=='Done').map(t=>({id:'task-'+t.id,title:t.title,related:t.project||'General task',due:t.due_date!,kind:'Task'}));
   const projectItems=projects.filter(p=>p.due_date&&p.status!=='Completed').map(p=>({id:'project-'+p.id,title:p.name,related:p.client||'Independent project',due:p.due_date!,kind:'Project'}));
   return [...taskItems,...projectItems].sort((a,b)=>a.due.localeCompare(b.due)).slice(0,5);
 },[tasks,projects]);
 const chartData=useMemo(()=>{
   const months=chronologicalRevenue.map(item=>({day:new Date(item.occurred_on+'T12:00:00').toLocaleDateString('en-US',{month:'short'}),value:Number(item.amount),fullDate:item.occurred_on}));
   const count=range==='3M'?3:range==='6M'?6:12;
   return months.slice(-count);
 },[chronologicalRevenue,range]);

 const login=async(username:string,password:string)=>{
   setLoginLoading(true);setLoginError('');
   try{
     const response=await fetch(API+'/auth/login/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username,password})});
     const data=await response.json().catch(()=>({}));
     if(!response.ok)throw new Error(data.non_field_errors?.[0]||'Incorrect username or password.');
     localStorage.setItem('asterloom_token',data.token);localStorage.setItem('asterloom_user',username);setAccountName(username);setLoading(true);setToken(data.token);
   }catch(e){setLoginError(e instanceof Error?e.message:'Unable to sign in.');}
   finally{setLoginLoading(false);}
 };
 const logout=()=>{localStorage.removeItem('asterloom_token');localStorage.removeItem('asterloom_user');setAccountName('');setLoading(false);setToken(null);setPage('Overview');setProjects([]);setContacts([]);setTasks([]);setRevenue([]);setActivity([]);};

 const openCreate=(kind:EditorKind)=>{
   setError('');const draft=emptyEditor();if(kind==='task')draft.status='Todo';setEditing(draft);setModal(kind);
 };
 const openEdit=(kind:EditorKind,item:Project|Contact|Task)=>{
   setError('');const base=emptyEditor();
   if(kind==='project'){const p=item as Project;setEditing({...base,id:p.id,name:p.name,company:p.client,status:p.status,progress:String(p.progress),due_date:p.due_date||''});}
   if(kind==='contact'){const c=item as Contact;setEditing({...base,id:c.id,name:c.name,company:c.company,email:c.email});}
   if(kind==='task'){const t=item as Task;setEditing({...base,id:t.id,name:t.title,project:t.project,status:t.status,priority:t.priority,due_date:t.due_date||''});}
   setModal(kind);
 };
 const saveItem=async(event:FormEvent)=>{
   event.preventDefault();if(!modal)return;setSaving(true);setError('');
   const isEdit=Boolean(editing.id);
   const payload=modal==='project'
     ?{name:editing.name.trim(),client:editing.company.trim(),status:editing.status,progress:Number(editing.progress),due_date:editing.due_date||null,color:'green'}
     :modal==='contact'
     ?{name:editing.name.trim(),company:editing.company.trim(),email:editing.email.trim(),initials:editing.name.trim().split(/\s+/).map(s=>s[0]).join('').slice(0,2).toUpperCase(),color:'green'}
     :{title:editing.name.trim(),project:editing.project.trim(),status:editing.status,priority:editing.priority,due_date:editing.due_date||null};
   const endpoint=modal==='contact'?'contacts':modal==='project'?'projects':'tasks';
   try{
     await request('/'+endpoint+'/'+(isEdit?editing.id+'/':''),{method:isEdit?'PATCH':'POST',body:JSON.stringify(payload)});
     setModal(null);setNotice(isEdit?'Changes saved':'New record created');await loadWorkspace();
   }catch(e){setError(e instanceof Error?e.message:'Could not save changes.');}
   finally{setSaving(false);}
 };
 const deleteItem=async(kind:EditorKind,id:number)=>{
   const label=kind==='project'?'project':kind==='contact'?'client':'task';
   if(!window.confirm('Delete this '+label+'? This action cannot be undone.'))return;
   const endpoint=kind==='contact'?'contacts':kind==='project'?'projects':'tasks';
   try{await request('/'+endpoint+'/'+id+'/',{method:'DELETE'});setNotice(label[0].toUpperCase()+label.slice(1)+' deleted');await loadWorkspace();}
   catch(e){setError(e instanceof Error?e.message:'Could not delete this record.');}
 };
 const moveTask=async(task:Task,status:string)=>{
   setTasks(current=>current.map(t=>t.id===task.id?{...t,status}:t));
   try{await request('/tasks/'+task.id+'/',{method:'PATCH',body:JSON.stringify({status})});setNotice('Task moved to '+status);await loadWorkspace();}
   catch(e){setError(e instanceof Error?e.message:'Could not update task.');await loadWorkspace();}
 };
 const exportReport=()=>{
   const rows:unknown[][]=[['record_type','name','related_to','status','priority','progress','due_date','amount','email']];
   projects.forEach(p=>rows.push(['project',p.name,p.client,p.status,'',p.progress,p.due_date||'','','']));
   tasks.forEach(t=>rows.push(['task',t.title,t.project,t.status,t.priority,'',t.due_date||'','','']));
   contacts.forEach(c=>rows.push(['client',c.name,c.company,'','','','','',c.email]));
   revenue.forEach(r=>rows.push(['revenue',r.label,'','','','','',r.amount,'']));
   const csv=rows.map(row=>row.map(value=>'"'+String(value??'').replace(/"/g,'""')+'"').join(',')).join(String.fromCharCode(13,10));
   const url=URL.createObjectURL(new Blob([String.fromCharCode(0xfeff)+csv],{type:'text/csv;charset=utf-8;'}));
   const link=document.createElement('a');link.href=url;link.download='asterloom27-workspace-export.csv';document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);setNotice('Workspace CSV exported');
 };
 const changePage=(next:Page)=>{setPage(next);setMenu(false);setQuery('');setFilter('All');};
 const heading=page==='Overview'?'Your workspace, at a glance':page==='Tasks'?'Task board':page==='Clients'?'Client directory':page==='Reports'?'Business overview':page==='Settings'?'Workspace settings':'Projects';
 const description=page==='Overview'?'A clear view of the work, people and numbers behind your week.':page==='Projects'?'Plan delivery, keep milestones visible and stay ahead of deadlines.':page==='Tasks'?'Small next steps. Clear owners. No dropped details.':page==='Clients'?'Keep client details and working relationships in one place.':page==='Reports'?'A transparent snapshot of your illustrative demo workspace.':'Manage the demo workspace and understand how this product is configured.';

 if(!token)return <LoginScreen onLogin={login} loading={loginLoading} error={loginError}/>;

 return <div className={'app-shell '+(accountName==='viewer'?'read-only-demo':'')}>
  <aside className={'sidebar '+(menu?'sidebar-open':'')}>
   <div className="brand"><span className="brand-symbol" aria-hidden="true"><i/><i/><i/></span><div className="brand-copy"><div className="brand-word">ASTERLOOM <span>27</span></div><small>OPERATIONS, WITH INTENTION</small></div><button className="mobile-close icon-btn" aria-label="Close menu" onClick={()=>setMenu(false)}><X size={18}/></button></div>
   <button className="workspace-switch" type="button" onClick={()=>changePage('Settings')} title="Open workspace settings"><div className="workspace-avatar">A27</div><div className="workspace-copy"><b>Asterloom Workspace</b><span>Sample workspace  -  Settings</span></div><ChevronDown size={15}/></button>
   {['Workspace','Manage'].map(group=><div className="nav-group" key={group}><div className="nav-label">{group}</div>{navItems.filter(item=>item.group===group).map(({page:navPage,icon:Icon})=><button key={navPage} className={'nav-link '+(page===navPage?'active':'')} onClick={()=>changePage(navPage)}><Icon size={17}/><span>{navPage}</span>{navPage==='Tasks'&&<em>{tasks.filter(t=>t.status!=='Done').length}</em>}</button>)}</div>)}
   <div className="sidebar-bottom"><div className="workspace-note"><span className="note-mark">A27</span><div><b>Asterloom Workspace</b><small>Independent sample data</small></div></div><div className="profile-row"><div className="avatar avatar-me">AM</div><div className="profile-copy"><b>{accountName==='viewer'?'Guest viewer':'Workspace Admin'}</b><span>{accountName==='viewer'?'Read-only access':'Demo account'}</span></div><button className="icon-btn" title="Sign out" onClick={logout}><LogOut size={16}/></button></div></div>
  </aside>
  {menu&&<button className="sidebar-backdrop" aria-label="Close navigation" onClick={()=>setMenu(false)}/>}
  <main className="main-area">
   <header className="topbar"><button className="mobile-menu icon-btn" aria-label="Open menu" onClick={()=>setMenu(true)}><Menu size={20}/></button><div className="breadcrumbs">ASTERLOOM 27 <span>/</span> <b>{page}</b></div><div className="top-actions">{['Projects','Tasks','Clients'].includes(page)&&<label className="search-box"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search this view..." aria-label="Search current view"/>{query&&<button type="button" onClick={()=>setQuery('')} aria-label="Clear search"><X size={13}/></button>}</label>}<span className={'connection-pill '+(apiState==='Connected'?'is-connected':'')}><i/>{apiState}</span><div className="top-avatar">A27</div></div></header>
   <div className="content-wrap">
    <div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> ASTERLOOM 27 <span className="eyebrow-divider">/</span> PORTFOLIO DEMO</div><h1>{heading}</h1><p>{description}</p></div><div className="heading-actions"><button className="btn btn-secondary" onClick={()=>{setError('');setLoading(true);void loadWorkspace();}} disabled={loading}><RefreshCw size={15}/> Refresh</button>{page!=='Settings'&&(accountName!=='viewer'||page==='Reports')&&<button className="btn btn-primary" onClick={()=>page==='Reports'?exportReport():openCreate(page==='Clients'?'contact':page==='Tasks'?'task':'project')}>{page==='Reports'?<Download size={16}/>:<Plus size={17}/>} {page==='Reports'?'Export CSV':page==='Clients'?'Add client':page==='Tasks'?'Add task':'New project'}</button>}</div></div>
    {accountName==='viewer'&&showReadOnlyNote&&<div className="demo-readonly-note" role="status"><span className="readonly-note-icon"><LockKeyhole size={16}/></span><div><b>PUBLIC PREVIEW ACCOUNT</b><span>You are exploring a read-only sample workspace. Creating, editing and deleting records are disabled. Your changes will not be saved.</span></div><button type="button" onClick={()=>setShowReadOnlyNote(false)} aria-label="Dismiss read-only notice"><X size={17}/></button></div>}{error&&<div className="error-banner"><CircleAlert size={17}/><span>{error}</span><button onClick={()=>setError('')} aria-label="Dismiss"><X size={15}/></button></div>}
    {loading?<div className="loading-panel"><div className="loader"/><b>Loading your workspace</b><span>Fetching projects, clients and activity…</span></div>:<>
     {page==='Overview'&&<>
      <section className="welcome-hero"><div className="welcome-copy"><span>THE OPERATIONS DESK FOR AMBITIOUS TEAMS</span><h2>See the whole picture.<br/>Move <i>work forward.</i></h2><p>Connect delivery, client context and team priorities. Spot friction early and keep important work moving.</p><button onClick={()=>changePage('Projects')}>See all projects <ArrowUpRight size={16}/></button><div className="hero-proof"><span><b>{String(active).padStart(2,'0')}</b> active projects</span><span><b>{String(tasks.length).padStart(2,'0')}</b> tracked tasks</span></div></div><div className="welcome-photo"><div className="photo-caption"><span>WORK IN PROGRESS, WELL ORGANISED</span><b>A little more clarity.<br/>A lot more momentum.</b></div></div></section>
      <section className="stats-grid">
       <Stat title="This month's revenue" value={money(latestRevenue)} delta={revenueChange} positive={revenueChange>=0} sub="illustrative demo data" icon={<Wallet size={18}/>}/>
       <Stat title="Active projects" value={String(active).padStart(2,'0')} sub="not marked completed" icon={<BriefcaseBusiness size={18}/>}/>
       <Stat title="Clients" value={String(contacts.length).padStart(2,'0')} sub="in this workspace" icon={<Building2 size={18}/>}/>
       <Stat title="Tasks completed" value={String(completed).padStart(2,'0')} sub={tasks.length?Math.round(completed/tasks.length*100)+'% of all tasks':'No tasks yet'} icon={<CheckCircle2 size={18}/>}/>
      </section>
      <section className="dashboard-grid">
       <div className="panel revenue-panel"><div className="panel-head"><div><h3>Revenue performance</h3><p>Sample monthly records  -  USD</p></div><div className="range-switch">{['3M','6M','12M'].map(item=><button key={item} className={range===item?'selected':''} onClick={()=>setRange(item)}>{item}</button>)}</div></div><div className="revenue-total"><strong>{money(totalRevenue)}</strong><span className="trend"><TrendingUp size={14}/> Demo totals</span><small>Across {revenue.length} sample records</small></div><div className="chart-wrap"><Suspense fallback={<div className="chart-empty">Preparing chart…</div>}><RevenueChart data={chartData}/></Suspense></div></div>
       <div className="panel activity-panel"><div className="panel-head"><div><h3>Recent activity</h3><p>Changes recorded in this workspace</p></div><span className="activity-count">{activity.length} events</span></div><ActivityList items={activity.slice(0,6)}/></div>
      </section>
      <section className="panel projects-panel"><div className="panel-head"><div><h3>Projects in motion</h3><p>A quick look at your current delivery pipeline</p></div><button className="text-action" onClick={()=>changePage('Projects')}>All projects <ArrowUpRight size={14}/></button></div><ProjectTable items={projects.slice(0,5)} onEdit={(p:Project)=>openEdit('project',p)} onDelete={(p:Project)=>void deleteItem('project',p.id)}/></section>
      <section className="delivery-radar">
       <div className="radar-intro"><span className="radar-kicker"><Sparkles size={14}/> DELIVERY RADAR</span><h3>Keep the next move<br/><i>in clear sight.</i></h3><p>A live view of the nearest project and task deadlines in this sample workspace.</p><button onClick={()=>changePage('Tasks')}>Open task board <ArrowRight size={15}/></button></div>
       <div className="radar-list"><div className="radar-list-head"><div><b>Upcoming milestones</b><span>Sorted by due date</span></div><CalendarClock size={19}/></div>
        {deliveryItems.length?deliveryItems.map(item=>{const days=Math.ceil((new Date(item.due+'T00:00:00').getTime()-new Date().setHours(0,0,0,0))/86400000);return <div className="radar-item" key={item.id}><span className={'radar-type '+item.kind.toLowerCase()}>{item.kind}</span><div className="radar-item-copy"><b>{item.title}</b><small>{item.related}</small></div><div className="radar-date"><b>{new Date(item.due+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})}</b><small>{days<0?Math.abs(days)+'d overdue':days===0?'Due today':days===1?'Tomorrow':'In '+days+' days'}</small></div></div>}):<div className="radar-empty">No upcoming deadlines. Your calendar can breathe.</div>}
       </div>
      </section>
     </>}
     {page==='Projects'&&<section className="panel listing-panel"><div className="panel-head listing-head"><div><h3>All projects</h3><p>{filteredProjects.length} of {projects.length} projects</p></div><select className="filter-select" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Planning</option><option>In progress</option><option>In review</option><option>Completed</option></select></div>{filteredProjects.length?<div className="project-cards">{filteredProjects.map(p=><ProjectCard key={p.id} project={p} onEdit={()=>openEdit('project',p)} onDelete={()=>void deleteItem('project',p.id)}/>)}</div>:<EmptyState title="No projects found" text="Try a different search or create your first project." action="Create project" onAction={()=>openCreate('project')}/>}</section>}
     {page==='Tasks'&&<section className="panel listing-panel"><div className="panel-head"><div><h3>Work in progress</h3><p>Move each task as work moves forward</p></div><span className="activity-count">{filteredTasks.length} tasks</span></div><div className="task-columns">{['Todo','In progress','Done'].map(status=><div className="task-column" key={status}><div className="column-title"><span className={'column-dot '+status.toLowerCase().replace(' ','-')}/><b>{status}</b><em>{filteredTasks.filter(t=>t.status===status).length}</em></div>{filteredTasks.filter(t=>t.status===status).map(t=><TaskCard key={t.id} task={t} onMove={(s:string)=>void moveTask(t,s)} onEdit={()=>openEdit('task',t)} onDelete={()=>void deleteItem('task',t.id)}/>)}{filteredTasks.filter(t=>t.status===status).length===0&&<div className="column-empty">Nothing here right now</div>}</div>)}</div></section>}
     {page==='Clients'&&<section className="panel listing-panel"><div className="panel-head"><div><h3>Client directory</h3><p>{filteredContacts.length} of {contacts.length} client relationships</p></div>{accountName!=='viewer'&&<button className="btn btn-secondary" onClick={()=>openCreate('contact')}><Plus size={15}/> Add client</button>}</div>{filteredContacts.length?<div className="client-list">{filteredContacts.map(c=><ClientRow key={c.id} client={c} onEdit={()=>openEdit('contact',c)} onDelete={()=>void deleteItem('contact',c.id)}/>)}</div>:<EmptyState title="No clients found" text="Add a client to start organising your relationships." action="Add client" onAction={()=>openCreate('contact')}/>}</section>}
     {page==='Reports'&&<><section className="stats-grid report-stats"><Stat title="Revenue records" value={String(revenue.length).padStart(2,'0')} sub="sample entries" icon={<CreditCard size={18}/>}/><Stat title="Project completion" value={projects.length?Math.round(projects.reduce((n,p)=>n+p.progress,0)/projects.length)+'%':'0%'} sub="average progress" icon={<CheckCircle2 size={18}/>}/><Stat title="Completed tasks" value={String(completed).padStart(2,'0')} sub="marked complete" icon={<Clock3 size={18}/>}/><Stat title="Client relationships" value={String(contacts.length).padStart(2,'0')} sub="saved contacts" icon={<Users size={18}/>}/></section><section className="panel report-chart"><div className="panel-head"><div><h3>Revenue history</h3><p>Illustrative demo revenue entries, not actual business earnings</p></div><span className="demo-tag">SAMPLE DATA</span></div><div className="chart-wrap report-chart-wrap"><Suspense fallback={<div className="chart-empty">Preparing chart…</div>}><RevenueChart data={chartData}/></Suspense></div></section><section className="panel projects-panel report-lower"><div className="panel-head"><div><h3>Project delivery</h3><p>Progress based on the current sample project records</p></div></div><div className="report-project-list">{projects.map(p=><div className="report-project" key={p.id}><div><b>{p.name}</b><span>{p.client}</span></div><div className="progress-track"><i style={{width:p.progress+'%'}}/></div><strong>{p.progress}%</strong></div>)}</div></section></>}
     {page==='Settings'&&<section className="panel listing-panel settings-panel"><div className="panel-head"><div><h3>Workspace details</h3><p>Configuration and technical information for this demo</p></div><span className="demo-tag">PORTFOLIO BUILD</span></div><div className="setting-row"><div><b>Workspace</b><small>Sample organisation used for the demonstration</small></div><span>Asterloom Workspace</span></div><div className="setting-row"><div><b>Account</b><small>{accountName==='viewer'?'Public read-only account':'Signed-in demo administrator'}</small></div><span>{accountName==='viewer'?'Guest viewer':'Workspace Admin'}</span></div><div className="setting-row"><div><b>API connection</b><small>Authenticated Django REST API</small></div><span className={'connection-pill '+(apiState==='Connected'?'is-connected':'')}>{apiState}</span></div><div className="setting-row"><div><b>Data storage</b><small>SQLite locally; PostgreSQL for hosted deployments</small></div><span>SQLite / PostgreSQL</span></div><div className="setting-row"><div><b>Authentication</b><small>Token-based API access</small></div><span>DRF Token Auth</span></div><div className="setting-row"><div><b>Project status</b><small>Independent portfolio demonstration, not a commercial hosted service</small></div><span className="demo-tag">DEMO</span></div></section>}
     <footer className="footer"><span>ASTERLOOM 27 - Independent operations workspace concept</span><div><span>Illustrative records - Portfolio demonstration</span></div><a className="built-by" href="https://www.linkedin.com/in/vornex01" target="_blank" rel="noopener noreferrer" aria-label="Built by VORNEX, visit LinkedIn profile">V&#937;RNEX <ArrowUpRight size={12}/></a></footer>
    </>}
   </div>
  </main>
  {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}><form className="modal" onSubmit={saveItem}><div className="modal-head"><div><span className="eyebrow">ASTERLOOM 27  -  WORKSPACE</span><h2>{editing.id?'Edit':'Create'} {modal==='contact'?'client':modal}</h2><p>Keep the workspace details accurate and up to date.</p></div><button type="button" className="icon-btn" onClick={()=>setModal(null)} aria-label="Close"><X size={18}/></button></div><label>{modal==='task'?'Task title':modal==='contact'?'Client name':'Project name'}<input className="modal-input" autoFocus required maxLength={modal==='task'?220:180} value={editing.name} onChange={e=>setEditing(v=>({...v,name:e.target.value}))} placeholder={modal==='task'?'e.g. Prepare launch checklist':modal==='contact'?'e.g. Jordan Lee':'e.g. Website refresh'}/></label>
   {modal==='contact'?<><label>Company<input className="modal-input" value={editing.company} onChange={e=>setEditing(v=>({...v,company:e.target.value}))} placeholder="Company or organisation"/></label><label>Email address<input className="modal-input" type="email" value={editing.email} onChange={e=>setEditing(v=>({...v,email:e.target.value}))} placeholder="name@company.com"/></label></>:modal==='project'?<><label>Client / company<input className="modal-input" value={editing.company} onChange={e=>setEditing(v=>({...v,company:e.target.value}))} placeholder="Client name"/></label><div className="form-grid"><label>Status<select className="modal-input" value={editing.status} onChange={e=>setEditing(v=>({...v,status:e.target.value}))}><option>Planning</option><option>In progress</option><option>In review</option><option>Completed</option></select></label><label>Progress (%)<input className="modal-input" type="number" min="0" max="100" value={editing.progress} onChange={e=>setEditing(v=>({...v,progress:e.target.value}))}/></label></div><label>Due date<input className="modal-input" type="date" value={editing.due_date} onChange={e=>setEditing(v=>({...v,due_date:e.target.value}))}/></label></>:<><label>Related project<input className="modal-input" list="project-options" value={editing.project} onChange={e=>setEditing(v=>({...v,project:e.target.value}))} placeholder="Choose or type a project"/><datalist id="project-options">{projects.map(p=><option key={p.id} value={p.name}/>)}</datalist></label><div className="form-grid"><label>Priority<select className="modal-input" value={editing.priority} onChange={e=>setEditing(v=>({...v,priority:e.target.value}))}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Status<select className="modal-input" value={editing.status==='Planning'?'Todo':editing.status} onChange={e=>setEditing(v=>({...v,status:e.target.value}))}><option>Todo</option><option>In progress</option><option>Done</option></select></label></div><label>Due date<input className="modal-input" type="date" value={editing.due_date} onChange={e=>setEditing(v=>({...v,due_date:e.target.value}))}/></label></>}
   {error&&<div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={()=>setModal(null)}>Cancel</button><button className="btn btn-primary" disabled={saving||!editing.name.trim()}>{saving?'Saving…':editing.id?'Save changes':'Create '+(modal==='contact'?'client':modal)}</button></div></form></div>}
  {notice&&<div className="toast"><CheckCircle2 size={17}/>{notice}</div>}
 </div>;
}

function Stat({title,value,delta,positive,sub,icon}:any){return <div className="stat-card"><div className="stat-top"><span>{title}</span><div className="stat-icon">{icon}</div></div><div className="stat-value">{value}</div><div className="stat-bottom">{delta!==undefined&&<span className={positive?'delta-positive':'delta-negative'}>{positive?<ArrowUpRight size={13}/>:<ArrowDownRight size={13}/>} {Math.abs(delta).toFixed(1)}%</span>}<small>{sub}</small></div></div>}
function Status({status}:{status:string}){return <span className={'status status-'+status.toLowerCase().replaceAll(' ','-')}><i/>{status}</span>}
function ProjectTable({items,onEdit,onDelete}:any){return <div className="table-wrap"><table><thead><tr><th>PROJECT</th><th>STATUS</th><th>PROGRESS</th><th>DUE DATE</th><th/></tr></thead><tbody>{items.map((p:Project)=><tr key={p.id}><td><div className="project-name"><div className={'project-symbol '+p.color}><FolderKanban size={16}/></div><div><b>{p.name}</b><small>{p.client||'Independent'}</small></div></div></td><td><Status status={p.status}/></td><td><div className="progress-cell"><div className="progress-track"><i style={{width:p.progress+'%'}}/></div><span>{p.progress}%</span></div></td><td className="date-cell">{dateLabel(p.due_date)}</td><td><ActionMenu onEdit={()=>onEdit(p)} onDelete={()=>onDelete(p)}/></td></tr>)}{items.length===0&&<tr><td colSpan={5}>No projects yet. Add one to get started.</td></tr>}</tbody></table></div>}
function ProjectCard({project:p,onEdit,onDelete}:any){return <article className="project-card"><div className={'project-cover '+imageFor(p.name)}><span>{p.client||'Independent project'}</span><ActionMenu onEdit={onEdit} onDelete={onDelete}/></div><div className="project-card-body"><div className="project-card-top"><Status status={p.status}/><span className="project-due"><CalendarDays size={13}/> {dateLabel(p.due_date)}</span></div><h3>{p.name}</h3><div className="project-progress-label"><span>Delivery progress</span><b>{p.progress}%</b></div><div className="progress-track"><i style={{width:p.progress+'%'}}/></div></div></article>}
function TaskCard({task:t,onMove,onEdit,onDelete}:any){return <article className="task-card"><div className="task-card-top"><span className={'priority '+t.priority.toLowerCase()}>{t.priority} priority</span><ActionMenu onEdit={onEdit} onDelete={onDelete}/></div><b>{t.title}</b><small>{t.project||'General task'}</small><div className="task-card-foot"><span><CalendarDays size={13}/>{dateLabel(t.due_date)}</span><select aria-label="Change task status" value={t.status} onChange={e=>onMove(e.target.value)}><option>Todo</option><option>In progress</option><option>Done</option></select></div></article>}
function ClientRow({client:c,onEdit,onDelete}:any){return <div className="client-row"><div className={'avatar client-avatar '+c.color}>{c.initials||c.name.slice(0,2).toUpperCase()}</div><div className="client-main"><b>{c.name}</b><small>{c.company||'Independent'}</small></div><a href={c.email?'mailto:'+c.email:undefined} className="client-email">{c.email||'No email added'}</a><span className="client-status">Client</span><ActionMenu onEdit={onEdit} onDelete={onDelete}/></div>}
function ActivityList({items}:{items:ActivityEvent[]}){if(!items.length)return <div className="activity-empty">Workspace changes will appear here as you work.</div>;return <div className="activity-list">{items.map(item=><div className="activity-item" key={item.id}><div className={'activity-icon '+item.category}>{item.category==='task'?<Check size={14}/>:item.category==='client'?<Users size={14}/>:item.category==='revenue'?<CreditCard size={14}/>:<FolderKanban size={14}/>}</div><div className="activity-copy"><b>{item.title}</b><small>{item.detail}</small><time>{new Date(item.created_at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</time></div></div>)}</div>}
function ActionMenu({onEdit,onDelete}:any){return <div className="action-menu"><button className="icon-btn tiny" aria-label="Edit or delete"><MoreHorizontal size={17}/></button><div className="action-popover"><button onClick={onEdit}><Edit3 size={14}/> Edit</button><button onClick={onDelete}><Trash2 size={14}/> Delete</button></div></div>}
function EmptyState({title,text,action,onAction}:any){return <div className="empty-state"><div className="empty-art"><FolderKanban size={25}/></div><h3>{title}</h3><p>{text}</p><button className="btn btn-primary" onClick={onAction}><Plus size={15}/>{action}</button></div>}
export default App;
