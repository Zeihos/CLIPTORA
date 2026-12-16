/* Dashboard complements the legacy editor; it only displays values returned by /api/status. */
(function(){
  'use strict';
  const el=id=>document.getElementById(id);
  const label=(id,value)=>{const n=el(id);if(n)n.textContent=String(value)};
  const safeText=value=>String(value??'');
  const seconds=value=>{const n=Math.max(0,Math.floor(Number(value)||0));return `${String(Math.floor(n/3600)).padStart(2,'0')}:${String(Math.floor(n/60)%60).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`};
  const sizeGB=bytes=>`${(Math.max(0,Number(bytes)||0)/1073741824).toFixed(2)} ГБ`;
  const withNode=(name,className)=>{const n=document.createElement('span');n.className=className||'';n.textContent=name;return n};
  const navigation=[['⌂','Главная','dashboard'],['▤','Библиотека','library'],['✧','Анализ','library'],['▦','Монтаж','selections'],['⇧','Экспорт','export'],['⚙','Настройки','setup']];
  window.openWorkspace=function(section){
    if(section==='dashboard'){el('workspaceDetails').open=false;el('dashboard').scrollIntoView({behavior:'smooth'});return;}
    const panel=el('workspaceDetails');panel.open=true;
    requestAnimationFrame(()=>{const target=el(section)||panel;target.scrollIntoView({behavior:'smooth',block:'start'});});
  };
  window.dashPlayFirst=function(){
    const clips=(typeof state!=='undefined'&&Array.isArray(state.clips)?state.clips:[]).filter(c=>c.enabled);
    if(clips.length && typeof window.playClip==='function')window.playClip(clips[0].id);
    else if(clips.length && typeof playClip==='function')playClip(clips[0].id);
    else if(typeof toast==='function')toast('Добавь видео и создай подборку сцен');
  };
  window.dashExport=function(){
    if(!((typeof state!=='undefined'&&state.clips)||[]).some(c=>c.enabled)){toast('Сначала создай или добавь сцены');return;}
    el('resolution').value=el('dashResolution').value;
    el('pacingMode').value=el('dashPacing').value;
    el('captions').checked=el('dashCaptions').checked;
    if(typeof render==='function')render();
  };
  const sidebar=document.querySelector('.side nav');
  if(sidebar){sidebar.innerHTML='';for(const [symbol,name,target] of navigation){
    const link=document.createElement('a');link.href='#'+target;link.title=name;
    if(target==='dashboard')link.className='on';
    link.append(withNode(symbol),withNode(name,'nav-text'));
    link.addEventListener('click',e=>{e.preventDefault();openWorkspace(target);sidebar.querySelectorAll('a').forEach(a=>a.classList.toggle('on',a===link))});sidebar.append(link);
  }}
  const player=el('player'),mount=el('dashPlayerMount');
  if(player&&mount){mount.append(player);player.classList.add('dash-video');}
  // The default preview is an honest placeholder, not simulated gaming footage.
  function update(){
    if(typeof state==='undefined'||!Array.isArray(state.files))return;
    label('dashStatus',(state.busy?'◉ '+(state.task||'Анализ'):(state.error?'● Ошибка':'● Готов к работе')));
    label('dashBytes',sizeGB(state.total_bytes));
    label('dashRam',state.python_rss_mib==null?'Не измерено':`${state.python_rss_mib} МиБ`);
    label('dashAnalysisTime',seconds(state.analysis_performance?.total_completed_seconds));
    label('dashClips',state.clips.filter(c=>c.enabled).length);
    label('dashDone',state.analysis_queue?.complete||0);
    label('dashDuration',`${(Number(state.total_seconds||0)/3600).toFixed(1)} ч`);
    label('dashClipCount',`${state.clips.filter(c=>c.enabled).length} сцен`);
    label('dashWhisperStatus',state.whisper_installed?(state.settings?.whisper?'Включён':'Доступен'):'Не установлен');
    label('dashSubtitle',el('dashCaptions').checked?'Включены':'Выключены');
    label('dashQueueCount',`${state.files.length} файлов`);
    const q=state.analysis_queue||{};
    label('dashQueueSummary',`${q.complete||0} готово · ${q.running||0} в работе · ${q.pending||0} ожидает`);
    const qhost=el('dashQueueList');qhost.replaceChildren();
    const files=state.files.slice(0,7);
    if(!files.length){qhost.append(withNode('Выбери папку с видеозаписями.','dash-empty-list'));}
    files.forEach(f=>{
      const row=document.createElement('div');row.className='dash-queue-row';
      const mark=withNode('▣','dash-row-symbol');
      const title=document.createElement('div');title.className='dash-row-body';
      title.append(withNode(f.name||f.relative||'Видеозапись','dash-row-name'),withNode(`${seconds(f.duration)} · ${sizeGB(f.size||0)}`));
      const status=f.analysis_state||'pending';const words={complete:'✓ Готово',running:'◌ В работе',pending:'Ожидает',failed:'Ошибка'};
      const badge=withNode(words[status]||'Ожидает','dash-row-state '+status);
      row.append(mark,title,badge);qhost.append(row);
    });
    if(state.files.length>7)qhost.append(withNode(`И ещё ${state.files.length-7} записей · полный список в библиотеке`,'dash-muted-mini'));
    const sceneHost=el('dashSceneList');sceneHost.replaceChildren();
    const enabled=state.clips.filter(c=>c.enabled).slice(0,6);
    if(!enabled.length)sceneHost.append(withNode('Создай подборку, чтобы здесь появились сцены.','dash-empty-list'));
    for(const clip of enabled){
      const row=document.createElement('button');row.type='button';row.className='dash-scene-row';row.title='Воспроизвести сцену';
      const body=document.createElement('span');body.className='dash-row-body';
      body.append(withNode(clip.label||clip.source_name||'Сцена','dash-row-name'),withNode(clip.source_name||'Игровая запись'));
      row.append(withNode('▶','dash-row-symbol'),body,withNode(`${seconds(clip.start)} – ${seconds(clip.end)}`,'dash-row-time'));
      row.addEventListener('click',()=>{if(typeof playClip==='function')playClip(clip.id)});sceneHost.append(row);
    }
    const empty=el('dashPreviewEmpty');if(empty)empty.style.display=player?.currentSrc?'none':'flex';
    const p=state.last_output||'';
    label('dashExportStatus',p?'Последний результат: '+p:'После экспорта результат появится здесь.');
    el('dashExportButton').disabled=!!state.busy||!state.clips.some(c=>c.enabled);
  }
  if(player){player.addEventListener('loadedmetadata',()=>{el('dashPreviewEmpty').style.display='none'});player.addEventListener('emptied',()=>{el('dashPreviewEmpty').style.display='flex'});}
  el('dashCaptions').addEventListener('change',()=>{label('dashSubtitle',el('dashCaptions').checked?'Включены':'Выключены')});
  // Existing editor refresh is authoritative; this dashboard mirrors its status safely.
  setInterval(update,1850);update();
})();
