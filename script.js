  // ── THEME ──
  const ST = localStorage.getItem('tf_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', ST);
  document.getElementById('themeToggle').checked = ST === 'light';
  function toggleTheme(el) {
    const t = el.checked ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('tf_theme', t);
  }

  // ── MOBILE MENU ──
  function toggleMenu() { document.getElementById('mobileMenu').classList.toggle('open'); }

  // ── NAV SCROLL ──
  function goHome() { showPage('home'); }
  function scrollTo_(id, btn) {
    showPage('home');
    setTimeout(() => {
      const el = document.getElementById('sec-' + id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
    document.querySelectorAll('.nav-link').forEach(b => b.classList.remove('active-link'));
    if (btn) btn.classList.add('active-link');
  }

  // ── SESSION ──
  let currentUser = JSON.parse(localStorage.getItem('tf_session') || 'null');
  refreshNavAuth();

  function refreshNavAuth() {
    const loggedIn = !!currentUser;
    ['nbLogin','nbSignup','mmLogin','mmSignup'].forEach(id => {
      const el = document.getElementById(id); if (el) el.style.display = loggedIn ? 'none' : '';
    });
    ['nbLogout','mmLogout'].forEach(id => {
      const el = document.getElementById(id); if (el) el.style.display = loggedIn ? '' : 'none';
    });
  }

  // ── PAGE ROUTING ──
  function showPage(name) {
    if (name === 'dashboard' && !currentUser) { showPage('login'); return; }
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + name).classList.add('active');
    window.scrollTo(0, 0);
    document.getElementById('mobileMenu').classList.remove('open');
    ['loginErr','regErr','regSuc'].forEach(id => { const e = document.getElementById(id); if(e) e.classList.remove('show'); });
    const fab = document.getElementById('aiFab');
    if (fab) fab.style.display = name === 'dashboard' ? 'flex' : 'none';
    if (name !== 'dashboard' && chatOpen) { chatOpen = false; const box = document.getElementById('aiChatbox'); if(box) box.classList.remove('open'); }
    if (name === 'dashboard') {
      document.getElementById('dashName').textContent = currentUser.firstName;
      document.getElementById('dashDate').textContent = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
      loadTasks(); render();
    }
  }

  // ── REGISTER ──
  function doRegister() {
    const first = v('regFirst'), last = v('regLast');
    const email = v('regEmail').toLowerCase(), pass = v('regPass'), conf = v('regConf');
    const err = document.getElementById('regErr'), suc = document.getElementById('regSuc');
    err.classList.remove('show'); suc.classList.remove('show');
    if (!first || !last) return showErr(err,'Please enter your full name.');
    if (!email.includes('@')) return showErr(err,'Please enter a valid email.');
    if (pass.length < 6) return showErr(err,'Password must be at least 6 characters.');
    if (pass !== conf) return showErr(err,'Passwords do not match.');
    const users = JSON.parse(localStorage.getItem('tf_users')||'[]');
    if (users.find(u => u.email === email)) return showErr(err,'This email is already registered.');
    users.push({ firstName: first, lastName: last, email, password: pass });
    localStorage.setItem('tf_users', JSON.stringify(users));
    suc.classList.add('show');
    setTimeout(() => showPage('login'), 1800);
  }

  // ── LOGIN ──
  function doLogin() {
    const email = v('loginEmail').toLowerCase(), pass = v('loginPass');
    const err = document.getElementById('loginErr');
    err.classList.remove('show');
    const users = JSON.parse(localStorage.getItem('tf_users')||'[]');
    const user = users.find(u => u.email === email && u.password === pass);
    if (!user) return showErr(err,'Incorrect email or password. Please try again.');
    currentUser = user;
    localStorage.setItem('tf_session', JSON.stringify(user));
    refreshNavAuth();
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPass').value = '';
    showPage('dashboard');
  }

  // ── LOGOUT ──
  function doLogout() {
    currentUser = null;
    localStorage.removeItem('tf_session');
    refreshNavAuth();
    showPage('home');
  }

  function v(id) { return document.getElementById(id).value.trim(); }
  function showErr(el, msg) { el.textContent = msg; el.classList.add('show'); }

  // ── TASKS ──
  let tasks = [], filter = 'all', editingId = null;
  const taskKey = () => 'tf_tasks_' + (currentUser ? currentUser.email : '_');
  function loadTasks() { tasks = JSON.parse(localStorage.getItem(taskKey()) || '[]'); }
  function saveTasks() { localStorage.setItem(taskKey(), JSON.stringify(tasks)); }
  function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2,6); }

  function addTask() {
    const inp = document.getElementById('taskInput');
    const text = inp.value.trim();
    if (!text) { inp.focus(); return; }
    const pri = document.getElementById('priSel').value;
    tasks.unshift({ id: genId(), text, pri, done: false, date: new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short'}) });
    saveTasks(); inp.value = ''; inp.focus(); render();
  }

  function toggleTask(id) {
    const t = tasks.find(t => t.id === id);
    if (t) { t.done = !t.done; saveTasks(); render(); }
  }

  function deleteTask(id) {
    const el = document.getElementById('t-' + id);
    if (el) { el.classList.add('removing'); setTimeout(() => { tasks = tasks.filter(t => t.id !== id); saveTasks(); render(); }, 280); }
  }

  function startEdit(id) { editingId = id; render(); const i = document.getElementById('ei-'+id); if(i){i.focus();i.select();} }
  function finishEdit(id) {
    const i = document.getElementById('ei-'+id); if(!i)return;
    const val = i.value.trim();
    if (val) { const t = tasks.find(t=>t.id===id); if(t) t.text = val; saveTasks(); }
    editingId = null; render();
  }

  function setFilter(f, btn) {
    filter = f;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    render();
  }

  function clearDone() { tasks = tasks.filter(t => !t.done); saveTasks(); render(); }

  function getFiltered() {
    switch(filter) {
      case 'active':    return tasks.filter(t => !t.done);
      case 'completed': return tasks.filter(t => t.done);
      case 'high':      return tasks.filter(t => t.pri === 'high');
      case 'medium':    return tasks.filter(t => t.pri === 'medium');
      case 'low':       return tasks.filter(t => t.pri === 'low');
      default: return tasks;
    }
  }

  function pEmoji(p) { return p==='high'?'🔴':p==='medium'?'⚡':'🟢'; }
  function escH(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  function render() {
    const list = document.getElementById('tasksList'); if(!list) return;
    const filtered = getFiltered();
    const total = tasks.length, done = tasks.filter(t=>t.done).length, left = total - done;
    const pct = total ? Math.round((done/total)*100) : 0;
    const high = tasks.filter(t=>t.pri==='high').length;
    document.getElementById('sTotal').textContent = total;
    document.getElementById('sDone').textContent = done;
    document.getElementById('sLeft').textContent = left;
    document.getElementById('pPct').textContent = pct + '%';
    document.getElementById('pFill').style.width = pct + '%';
    document.getElementById('remText').textContent =
      (left===0 && total>0) ? '🎉 All tasks done!' : left===1 ? '1 task remaining' : left>1 ? `${left} tasks remaining` : '';

    // PIE CHART UPDATE
    updatePieChart(total, done, high, left, pct);

    if (!filtered.length) {
      list.innerHTML = `<div class="empty-state">
        <div class="empty-icon">✦</div>
        <div class="empty-title">${tasks.length===0?'No tasks yet':'Nothing here'}</div>
        <div class="empty-sub">${tasks.length===0?'Add your first task above':'Try a different filter'}</div>
      </div>`; return;
    }

    list.innerHTML = filtered.map(t => `
      <div class="task-item p${t.pri[0]} ${t.done?'done':''}" id="t-${t.id}">
        <label class="chk-wrap">
          <input type="checkbox" ${t.done?'checked':''} onchange="toggleTask('${t.id}')" />
          <div class="chk-box"><svg class="chk-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg></div>
        </label>
        <div class="t-body">
          ${editingId===t.id
            ? `<input class="edit-input" id="ei-${t.id}" value="${t.text.replace(/"/g,'&quot;')}"
                onblur="finishEdit('${t.id}')"
                onkeydown="if(event.key==='Enter')finishEdit('${t.id}');if(event.key==='Escape'){editingId=null;render()}" />`
            : `<div class="t-text">${escH(t.text)}</div>`}
          <div class="t-meta">
            <span class="pri-badge ${t.pri[0]}">${pEmoji(t.pri)} ${t.pri}</span>
            <span class="t-date">${t.date}</span>
          </div>
        </div>
        <div class="t-actions">
          <button class="act-btn edt" onclick="startEdit('${t.id}')" title="Edit">✏️</button>
          <button class="act-btn del" onclick="deleteTask('${t.id}')" title="Delete">🗑️</button>
        </div>
      </div>`).join('');
  }
  // ── PIE CHART ──
  function updatePieChart(total, done, high, left, pct) {
    const circumference = 2 * Math.PI * 42; // ~264
    const pieDoneEl = document.getElementById('pieDone');
    const pieHighEl = document.getElementById('pieHigh');
    const piePct = document.getElementById('piePct');
    const legDone = document.getElementById('legDone');
    const legHigh = document.getElementById('legHigh');
    const legLeft = document.getElementById('legLeft');
    if (!pieDoneEl) return;

    const doneFrac = total ? done / total : 0;
    const highFrac = total ? Math.min(high / total, 1 - doneFrac) : 0;
    const doneDash = doneFrac * circumference;
    const highDash = highFrac * circumference;
    const highOffset = -(doneDash);

    pieDoneEl.style.strokeDasharray = `${doneDash} ${circumference - doneDash}`;
    pieHighEl.style.strokeDasharray = `${highDash} ${circumference - highDash}`;
    pieHighEl.style.strokeDashoffset = highOffset;

    piePct.textContent = pct + '%';
    legDone.textContent = done;
    legHigh.textContent = high;
    legLeft.textContent = left;
  }

  // ── AI CHATBOT ──
  const GEMINI_KEY = 'AIzaSyBZrj5xf7xfOBJ23sP2GtoZmwjNNled9AM';
 
  let chatOpen = false;
  let aiChatHistory = [];

  function toggleChatbox() {
    chatOpen = !chatOpen;
    const box = document.getElementById('aiChatbox');
    box.classList.toggle('open', chatOpen);
    if (chatOpen) setTimeout(() => document.getElementById('aiChatInput').focus(), 300);
  }

  function sendChip(el) {
    document.getElementById('aiChatInput').value = el.textContent.trim();
    sendAiMsg();
  }

  function appendAiMsg(role, text, isTyping = false) {
    const msgs = document.getElementById('aiMessages');
    const div = document.createElement('div');
    div.className = 'ai-msg' + (role === 'user' ? ' user' : '');
    if (isTyping) {
      div.id = 'typingIndicator';
      div.innerHTML = `<div class="ai-msg-avatar">✦</div><div class="ai-bubble typing"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>`;
    } else {
      const avatarContent = role === 'user' ? '👤' : '✦';
      const avatarClass = role === 'user' ? '' : '';
      div.innerHTML = `<div class="ai-msg-avatar">${avatarContent}</div><div class="ai-bubble">${text.replace(/\n/g,'<br>')}</div>`;
    }
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return div;
  }

  async function sendAiMsg() {
    const inp = document.getElementById('aiChatInput');
    const msg = inp.value.trim();
    if (!msg) return;

    const key = GEMINI_KEY;

    inp.value = '';
    appendAiMsg('user', msg);
    document.getElementById('quickChips').style.display = 'none';

    aiChatHistory.push({ role: 'user', content: msg });

    const sendBtn = document.getElementById('aiSendBtn');
    sendBtn.disabled = true;
    const typingDiv = appendAiMsg('bot', '', true);

    // Build task context
    const total = tasks.length;
    const done = tasks.filter(t=>t.done).length;
    const high = tasks.filter(t=>t.pri==='high'&&!t.done).map(t=>t.text);
    const medium = tasks.filter(t=>t.pri==='medium'&&!t.done).map(t=>t.text);
    const low = tasks.filter(t=>t.pri==='low'&&!t.done).map(t=>t.text);
    const pct = total ? Math.round((done/total)*100) : 0;

    const systemContext = `You are Taskflow AI, a friendly and smart productivity assistant embedded in a to-do app. 
You have access to the user's current task data:
- Total tasks: ${total}, Completed: ${done} (${pct}%)
- Pending High priority tasks: ${high.join(', ') || 'none'}
- Pending Medium priority tasks: ${medium.join(', ') || 'none'}  
- Pending Low priority tasks: ${low.join(', ') || 'none'}

Be concise, warm, and helpful. If the user asks in Bengali, reply in Bengali. If in English, reply in English. 
Keep responses short (3-5 sentences max) unless a detailed breakdown is needed. Use emojis sparingly.`;

    const contents = [
      { role: 'user', parts: [{ text: systemContext + '\n\nUser message: ' + msg }] },
      ...aiChatHistory.slice(1)
    ];

    try {
      const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`;

      // Build messages for Gemini multi-turn format
      const geminiContents = [];
      // Always start with system context as first user turn
      if (aiChatHistory.length === 1) {
        geminiContents.push({ role: 'user', parts: [{ text: systemContext + '\n\nUser: ' + msg }] });
      } else {
        geminiContents.push({ role: 'user', parts: [{ text: systemContext }] });
        geminiContents.push({ role: 'model', parts: [{ text: 'Understood! I have full access to your task data. How can I help?' }] });
        // Add conversation history (convert roles)
        for (const m of aiChatHistory) {
          geminiContents.push({ role: m.role === 'assistant' ? 'model' : m.role, parts: [{ text: m.content }] });
        }
      }

      const res = await fetch(GEMINI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: geminiContents })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'কোনো response পাইনি।';
      typingDiv.remove();
      appendAiMsg('bot', reply);
      aiChatHistory.push({ role: 'assistant', content: reply });
      if (aiChatHistory.length > 20) aiChatHistory = aiChatHistory.slice(-20);
    } catch(e) {
      typingDiv.remove();
      appendAiMsg('bot', '❌ Error: ' + (e.message || 'AI-তে পৌঁছানো যায়নি। একটু পরে আবার চেষ্টা করো।'));
    } finally {
      sendBtn.disabled = false;
      inp.focus();
    }
  }

  // Show FAB when on dashboard
  const _origShowPage = showPage;

  // ── GEMINI AI (legacy analyze button, kept for compatibility) ──
  async function askGemini() {
    const key = document.getElementById('geminiKey').value.trim();
    if (!key) { document.getElementById('aiResponse').textContent = '⚠️ Please enter your Gemini API Key above.'; return; }
    if (!tasks.length) { document.getElementById('aiResponse').textContent = '📝 Add some tasks first, then I can analyze them!'; return; }

    const btn = document.getElementById('aiBtn');
    const resp = document.getElementById('aiResponse');
    btn.disabled = true;
    btn.innerHTML = '<span class="ai-spinner"></span> Analyzing…';
    resp.textContent = '';

    const total = tasks.length;
    const done = tasks.filter(t=>t.done).length;
    const high = tasks.filter(t=>t.pri==='high' && !t.done);
    const medium = tasks.filter(t=>t.pri==='medium' && !t.done);
    const low = tasks.filter(t=>t.pri==='low' && !t.done);
    const pct = total ? Math.round((done/total)*100) : 0;

    const prompt = `You are a productivity coach. Analyze this to-do list and give short, actionable advice (3-4 sentences max, friendly tone):
- Total tasks: ${total}, Completed: ${done} (${pct}%)
- Pending High priority: ${high.map(t=>t.text).join(', ') || 'none'}
- Pending Medium priority: ${medium.map(t=>t.text).join(', ') || 'none'}
- Pending Low priority: ${low.map(t=>t.text).join(', ') || 'none'}
Give a brief insight on progress and what to focus on next.`;

    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response received.';
      resp.textContent = text;
    } catch(e) {
      resp.textContent = '❌ Error: ' + (e.message || 'Could not reach Gemini. Check your API key.');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg> Analyze Tasks';
    }
  }