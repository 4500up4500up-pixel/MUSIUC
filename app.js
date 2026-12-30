(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const clone = x => JSON.parse(JSON.stringify(x));
  const defaults = clone(window.WORLD_MUSIC_DATA);
  let db = loadDB(), queue = db.tracks.slice(), currentIndex = -1, repeat = false, shuffle = false, activeAdminTab = "tracks";
  const audio = $("#audio");
  const safe = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function loadDB(){try{return JSON.parse(localStorage.getItem("worldMusicDB")) || clone(defaults)}catch{return clone(defaults)}}
  function saveDB(){localStorage.setItem("worldMusicDB",JSON.stringify(db));renderAll()}
  function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
  function time(sec){if(!isFinite(sec))return "0:00";return Math.floor(sec/60)+":"+String(Math.floor(sec%60)).padStart(2,"0")}
  function coverStyle(item){return item.cover || item.color || "linear-gradient(135deg,#315d43,#13231a)"}
  function trackRows(tracks){return tracks.length?tracks.map((t,i)=>`<div class="track-row"><span class="track-number">${String(i+1).padStart(2,"0")}</span><div class="track-cover" style="background:${safe(coverStyle(t))}">${t.coverUrl?`<img src="${safe(t.coverUrl)}" alt="">`:safe(t.title?.slice(0,1)||"♫")}</div><div class="track-info"><strong>${safe(t.title)}</strong><span>${safe(t.artist)}</span></div><span class="track-album">${safe(t.album||"單曲")}</span><span class="track-duration">${safe(t.duration||"—")}</span><button class="row-play" data-play="${safe(t.id)}">▶</button></div>`).join(""):`<div class="empty-state">目前沒有符合條件的歌曲。</div>`}
  function artistCards(items){return items.map(a=>`<article class="artist-card" data-artist="${safe(a.id)}"><div class="artist-photo" style="background:${safe(coverStyle(a))}">${a.photo?`<img src="${safe(a.photo)}" alt="${safe(a.name)}">`:safe(a.symbol||a.name?.slice(0,1))}</div><strong>${safe(a.name)}</strong><span>${safe(a.genre||"音樂藝人")}</span></article>`).join("")||`<div class="empty-state">尚未新增藝人。</div>`}
  function albumCards(items){return items.map(a=>`<article class="album-card" data-album="${safe(a.id)}"><div class="album-art" style="background:${safe(coverStyle(a))}">${a.cover?`<img src="${safe(a.cover)}" alt="${safe(a.title)}">`:safe(a.symbol||"♫")}</div><strong>${safe(a.title)}</strong><span>${safe(a.artist)} · ${safe(a.year||"")}</span><span class="album-sub">${safe(a.tracks||"專輯作品")}</span></article>`).join("")||`<div class="empty-state">尚未新增專輯。</div>`}
  function videoCards(items){return items.map(v=>`<article class="video-card" data-video="${safe(v.id)}"><div class="video-thumb" style="background:${safe(coverStyle(v))}">${v.thumbnail?`<img src="${safe(v.thumbnail)}" alt="">`:safe(v.symbol||"♫")}</div><strong>${safe(v.title)}</strong><span>${safe(v.artist)}</span></article>`).join("")||`<div class="empty-state">尚未新增影音。</div>`}
  function renderAll(){
    $("#featuredTracks").innerHTML=trackRows(db.tracks.slice(0,5));
    $("#homeArtists").innerHTML=artistCards(db.artists.slice(0,4));
    $("#allArtists").innerHTML=artistCards(db.artists);
    $("#homeAlbums").innerHTML=albumCards(db.albums.slice(0,4));
    $("#allAlbums").innerHTML=albumCards(db.albums);
    $("#homeVideos").innerHTML=videoCards(db.videos.slice(0,3));
    $("#allVideos").innerHTML=videoCards(db.videos);
    queue=db.tracks.slice();
    renderSearch();
    bindCards();
    if(currentIndex>=0 && queue[currentIndex]) updatePlayer(queue[currentIndex]);
  }
  function bindCards(){
    $$("[data-play]").forEach(b=>b.onclick=()=>playById(b.dataset.play));
    $$("[data-jump]").forEach(b=>b.onclick=()=>showView(b.dataset.jump));
    $$("[data-artist]").forEach(c=>c.onclick=()=>toast("藝人："+(db.artists.find(a=>a.id===c.dataset.artist)?.name||"")));
    $$("[data-album]").forEach(c=>c.onclick=()=>{const a=db.albums.find(x=>x.id===c.dataset.album);if(a){const list=db.tracks.filter(t=>t.album===a.title);if(list.length){queue=list;playIndex(0)}else toast("此專輯尚未加入可播放的 MP3 檔案。")}});
    $$("[data-video]").forEach(c=>c.onclick=()=>openVideo(c.dataset.video));
  }
  function renderSearch(){
    const q=($("#searchInput")?.value||"").trim().toLowerCase(), genre=$("#genreFilter")?.value||"";
    const list=db.tracks.filter(t=>(!q||[t.title,t.artist,t.album].join(" ").toLowerCase().includes(q))&&(!genre||t.genre===genre));
    $("#searchTracks").innerHTML=trackRows(list);
    $$("[data-play]").forEach(b=>b.onclick=()=>playById(b.dataset.play));
  }
  function showView(name){
    ["home","search","artists","albums","videos"].forEach(v=>$("#view-"+v).classList.toggle("hidden",v!==name));
    $$(".nav-link").forEach(a=>a.classList.toggle("active",a.dataset.view===name));
    if(name==="search")$("#searchInput").focus({preventScroll:true});
    window.location.hash=name;
  }
  function updatePlayer(t){
    $("#playerTitle").textContent=t.title;$("#playerArtist").textContent=t.artist;
    $("#playerCover").textContent=t.title?.slice(0,1)||"♫";$("#playerCover").style.background=coverStyle(t);
    const fav=JSON.parse(localStorage.getItem("worldMusicFavs")||"[]");
    $("#favoriteBtn").classList.toggle("liked",fav.includes(t.id));$("#favoriteBtn").textContent=fav.includes(t.id)?"♥":"♡";
  }
  function playIndex(i){
    if(!queue.length)return;
    currentIndex=(i+queue.length)%queue.length;const t=queue[currentIndex];updatePlayer(t);
    if(!t.audio){audio.removeAttribute("src");audio.load();$("#playBtn").textContent="▶";toast("示範歌曲尚未設定 MP3，請在管理後台填入音檔網址。");return}
    audio.src=t.audio;audio.play().then(()=>$("#playBtn").textContent="Ⅱ").catch(()=>toast("無法播放音檔，請確認 MP3 網址與檔案權限。"));
  }
  function playById(id){queue=db.tracks.slice();playIndex(queue.findIndex(t=>t.id===id));}
  function next(){if(!queue.length)return;if(shuffle){playIndex(Math.floor(Math.random()*queue.length));return}playIndex(currentIndex+1)}
  $("#playBtn").onclick=()=>{if(!audio.src){if(currentIndex<0)playIndex(0);return}if(audio.paused){audio.play();$("#playBtn").textContent="Ⅱ"}else{audio.pause();$("#playBtn").textContent="▶"}};
  $("#prevBtn").onclick=()=>{if(audio.currentTime>3){audio.currentTime=0}else playIndex(currentIndex-1)};
  $("#nextBtn").onclick=next;$("#shuffleBtn").onclick=()=>{shuffle=!shuffle;$("#shuffleBtn").style.color=shuffle?"var(--green)":"";toast(shuffle?"已開啟隨機播放":"已關閉隨機播放")};
  $("#repeatBtn").onclick=()=>{repeat=!repeat;audio.loop=repeat;$("#repeatBtn").style.color=repeat?"var(--green)":""};
  $("#volume").oninput=e=>audio.volume=Number(e.target.value);
  audio.volume=.8;audio.ontimeupdate=()=>{$("#progress").value=audio.duration?audio.currentTime/audio.duration*100:0;$("#currentTime").textContent=time(audio.currentTime);$("#duration").textContent=time(audio.duration)};
  $("#progress").oninput=e=>{if(audio.duration)audio.currentTime=Number(e.target.value)/100*audio.duration};
  audio.onended=()=>{if(!repeat)next()};
  $("#favoriteBtn").onclick=()=>{if(currentIndex<0)return toast("請先選擇歌曲");const fav=JSON.parse(localStorage.getItem("worldMusicFavs")||"[]"),id=queue[currentIndex].id;const nextFav=fav.includes(id)?fav.filter(x=>x!==id):[...fav,id];localStorage.setItem("worldMusicFavs",JSON.stringify(nextFav));updatePlayer(queue[currentIndex]);toast(nextFav.includes(id)?"已加入收藏":"已取消收藏")};
  $("#heroPlay").onclick=()=>{showView("search");if(db.tracks.length)playById(db.tracks[0].id)};
  $("#globalSearch").onkeydown=e=>{if(e.key==="Enter"){showView("search");$("#searchInput").value=e.target.value;renderSearch()}};
  $("#searchInput").oninput=renderSearch;$("#genreFilter").onchange=renderSearch;
  $("#openFavorites").onclick=()=>{const fav=JSON.parse(localStorage.getItem("worldMusicFavs")||"[]");queue=db.tracks.filter(t=>fav.includes(t.id));if(!queue.length)return toast("目前還沒有收藏歌曲");playIndex(0)};
  $("#openPlaylist").onclick=()=>{queue=db.tracks.slice();if(queue.length)playIndex(0);toast("已載入全部歌曲播放清單")};
  $$(".nav-link").forEach(a=>a.onclick=e=>{e.preventDefault();showView(a.dataset.view)});
  $("#backBtn").onclick=()=>history.back();$("#forwardBtn").onclick=()=>history.forward();
  $$(".modal-close").forEach(b=>b.onclick=()=>$("#"+b.dataset.close).classList.add("hidden"));
  $$(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.add("hidden")}));
  $("#loginOpen").onclick=()=>$("#loginModal").classList.remove("hidden");
  $("#loginForm").onsubmit=e=>{e.preventDefault();const email=$("#memberEmail").value.trim();localStorage.setItem("worldMusicMember",JSON.stringify({email}));$("#loginModal").classList.add("hidden");$("#loginOpen").textContent="會員中心";$("#userAvatar").style.display="grid";$("#userAvatar").textContent=email.slice(0,1).toUpperCase();toast("體驗會員登入成功")};
  const member=JSON.parse(localStorage.getItem("worldMusicMember")||"null");if(member){$("#loginOpen").textContent="會員中心";$("#userAvatar").style.display="grid";$("#userAvatar").textContent=member.email.slice(0,1).toUpperCase()}
  const adminConfig=window.WORLD_MUSIC_SUPABASE_CONFIG||{};
  let adminAuth=null, adminSession=null;
  if(window.supabase?.createClient && adminConfig.url && adminConfig.anonKey){
    adminAuth=window.supabase.createClient(adminConfig.url,adminConfig.anonKey);
    adminAuth.auth.getSession().then(({data})=>{adminSession=data.session});
    adminAuth.auth.onAuthStateChange((_event,session)=>{adminSession=session});
  }
  $("#adminOpen").onclick=()=>{
    if(!adminAuth){toast("管理員登入尚未設定：請先完成 Supabase 專案設定。");return}
    if(adminSession?.user?.email?.toLowerCase()===(adminConfig.adminEmail||"").toLowerCase()){
      $("#adminModal").classList.remove("hidden");renderAdmin();
    }else{$("#adminLoginModal").classList.remove("hidden")}
  };
  $("#adminLoginForm").onsubmit=async e=>{
    e.preventDefault();
    if(!adminAuth)return toast("Supabase 尚未完成設定。");
    const email=$("#adminEmail").value.trim().toLowerCase(), password=$("#adminPassword").value;
    if(email!==(adminConfig.adminEmail||"").toLowerCase())return toast("此帳號不是授權管理員。");
    const submit=e.target.querySelector('button[type="submit"]');submit.disabled=true;submit.textContent="驗證中…";
    try{
      const {data,error}=await adminAuth.auth.signInWithPassword({email,password});
      if(error)throw error;
      if(data.user?.email?.toLowerCase()!==(adminConfig.adminEmail||"").toLowerCase()){
        await adminAuth.auth.signOut();throw new Error("管理員帳號未獲授權");
      }
      adminSession=data.session;$("#adminPassword").value="";
      $("#adminLoginModal").classList.add("hidden");$("#adminModal").classList.remove("hidden");renderAdmin();
      toast("管理員登入成功");
    }catch(err){toast("登入失敗："+(err.message||"請檢查帳號密碼"))}
    finally{submit.disabled=false;submit.textContent="安全登入"}
  };
  $("#adminLogout").onclick=async()=>{
    if(adminAuth)await adminAuth.auth.signOut();
    adminSession=null;$("#adminModal").classList.add("hidden");toast("管理員已登出");
  };
  $$(".admin-tab").forEach(b=>b.onclick=()=>{activeAdminTab=b.dataset.tab;$$(".admin-tab").forEach(x=>x.classList.toggle("active",x===b));renderAdmin()});
  function fieldsFor(tab){return {tracks:[["title","歌曲名稱"],["artist","演唱藝人"],["album","所屬專輯"],["genre","曲風"],["audio","MP3 音檔網址"],["duration","歌曲長度"]],artists:[["name","藝人名稱"],["genre","音樂類型"],["bio","藝人介紹"],["photo","照片網址"],["color","封面漸層 CSS（選填）"]],albums:[["title","專輯名稱"],["artist","演唱藝人"],["year","發行年份"],["tracks","曲目資訊"],["cover","封面圖片網址"],["color","封面漸層 CSS（選填）"]],videos:[["title","影片標題"],["artist","藝人"],["youtube","YouTube 網址或影片 ID"],["thumbnail","縮圖網址"],["color","封面漸層 CSS（選填）"]] }[tab]}
  function renderAdmin(){
    const arr=db[activeAdminTab], fields=fieldsFor(activeAdminTab);
    $("#adminContent").innerHTML=`<form class="admin-form" id="adminForm">${fields.map(([key,label])=>`<label class="${key==="bio"?"wide":""}">${label}<input name="${key}" ${key==="title"||key==="name"?"required":""} placeholder="${label}"></label>`).join("")}<div class="wide"><button class="primary-btn" type="submit">＋ 新增${({tracks:"歌曲",artists:"藝人",albums:"專輯",videos:"影音"})[activeAdminTab]}</button></div></form><div class="admin-list">${arr.map(item=>`<div class="admin-item"><span>${safe(item.title||item.name)} <small>— ${safe(item.artist||item.genre||"")}</small></span><button data-delete="${safe(item.id)}">刪除</button></div>`).join("")||'<div class="empty-state">尚無資料</div>'}</div>`;
    $("#adminForm").onsubmit=e=>{e.preventDefault();const obj=Object.fromEntries(new FormData(e.target).entries());obj.id=activeAdminTab.slice(0,1)+Date.now();if(activeAdminTab==="tracks")obj.cover="linear-gradient(135deg,#315d43,#13231a)";if(activeAdminTab==="artists"){obj.symbol=obj.name.slice(0,1);obj.color=obj.color||"linear-gradient(145deg,#57885f,#1b3522)"}if(activeAdminTab==="albums"){obj.symbol=obj.title.slice(0,1);obj.color=obj.color||"linear-gradient(135deg,#315d43,#101d15)"}if(activeAdminTab==="videos"){obj.symbol="♫";obj.color=obj.color||"linear-gradient(135deg,#315d43,#101d15)"}db[activeAdminTab].unshift(obj);saveDB();renderAdmin();toast("已新增資料")};
    $$("[data-delete]").forEach(b=>b.onclick=()=>{if(confirm("確定刪除此筆資料？")){db[activeAdminTab]=db[activeAdminTab].filter(x=>x.id!==b.dataset.delete);saveDB();renderAdmin();toast("已刪除")}});
  }
  $("#exportData").onclick=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="world-music-data.json";a.click();URL.revokeObjectURL(a.href)};
  $("#importData").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());["tracks","artists","albums","videos"].forEach(k=>{if(!Array.isArray(data[k]))throw Error("格式錯誤")});db=data;saveDB();renderAdmin();toast("資料匯入成功")}catch{toast("匯入失敗：請確認 JSON 格式")}e.target.value=""};
  $("#resetData").onclick=()=>{if(confirm("確定還原所有示範資料？目前本機資料將被覆蓋。")){db=clone(defaults);saveDB();renderAdmin();toast("已還原示範資料")}};
  function openVideo(id){const v=db.videos.find(x=>x.id===id);if(!v)return;let idPart=v.youtube||"";const m=idPart.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);if(m)idPart=m[1];if(!/^[\w-]{11}$/.test(idPart)){toast("尚未設定有效的 YouTube 影片網址");return}$("#videoFrame").innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(idPart)}?autoplay=1" title="${safe(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;$("#videoModal").classList.remove("hidden")}
  $("#videoModal").addEventListener("click",e=>{if(e.target.id==="videoModal")$("#videoFrame").innerHTML=""});
  $("#year").textContent=new Date().getFullYear();
  const hash=location.hash.replace("#","");if(["home","search","artists","albums","videos"].includes(hash))showView(hash);
  renderAll();
})();