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

  // ── AI CHATBOT (Gemini API + Smart Rule Engine Fallback) ──
  const GEMINI_KEY = 'AIzaSyAKIEmSflJuSx8S-zWiDz3jot30sqBX0C4';
  let aiChatHistory = [];
  let chatOpen = false;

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
      const avatar = role === 'user' ? '👤' : '✦';
      div.innerHTML = `<div class="ai-msg-avatar">${avatar}</div><div class="ai-bubble">${text.replace(/\n/g,'<br>')}</div>`;
    }
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return div;
  }

  // ── Smart AI Brain (No API needed) ──
  function getAIReply(msg) {
    const q = msg.toLowerCase();
    const total   = tasks.length;
    const done    = tasks.filter(t => t.done).length;
    const left    = total - done;
    const pct     = total ? Math.round((done / total) * 100) : 0;
    const highT   = tasks.filter(t => t.pri === 'high' && !t.done);
    const medT    = tasks.filter(t => t.pri === 'medium' && !t.done);
    const lowT    = tasks.filter(t => t.pri === 'low' && !t.done);
    const highNames  = highT.map(t => `"${t.text}"`).join(', ');
    const medNames   = medT.map(t => `"${t.text}"`).join(', ');
    const lowNames   = lowT.map(t => `"${t.text}"`).join(', ');
    const doneNames  = tasks.filter(t => t.done).map(t => `"${t.text}"`).join(', ');

    // ── No tasks ──
    if (total === 0) {
      if (q.includes('task') || q.includes('কাজ') || q.includes('analyze') || q.includes('focus') || q.includes('priority'))
        return '📋 এখনো কোনো task নেই! উপরের input box-এ task add করো, তারপর আমি তোমাকে help করতে পারব। 😊';
    }

    // ── Greetings ──
    if (/^(hi|hello|হ্যালো|হেই|hey|নমস্কার|হই|হ্যালো|yo|sup)\b/.test(q))
      return `হ্যালো! 👋 আমি Taskflow AI। তোমার ${total}টা task track করছি। কী জানতে চাও?`;

    if (/ক্যামন আছ|কেমন আছ|how are you|whats up|what's up/.test(q))
      return `আমি দারুণ আছি! 😄 তোমার ${left}টা task বাকি আছে — চলো একটু productive হই!`;

    // ── All tasks completed ──
    if (total > 0 && left === 0) {
      if (/focus|করব|কি করব|next|এখন|task/.test(q))
        return `🎉 অসাধারণ! তুমি সব ${total}টা task শেষ করে ফেলেছ! আজকের দিনটা তোমার — নতুন task add করো বা বিশ্রাম নাও। 🏆`;
    }

    // ── Analyze / Summary ──
    if (/analyze|analysis|summary|সারাংশ|overview|report|breakdown|বিশ্লেষণ/.test(q)) {
      let r = `📊 **Task Summary:**\n\n`;
      r += `✅ মোট ${total}টা task — ${done}টা সম্পন্ন (${pct}%)\n`;
      r += `⏳ বাকি আছে ${left}টা task\n\n`;
      if (highT.length) r += `🔴 High Priority (${highT.length}টা): ${highNames}\n`;
      if (medT.length)  r += `⚡ Medium (${medT.length}টা): ${medNames}\n`;
      if (lowT.length)  r += `🟢 Low (${lowT.length}টা): ${lowNames}\n`;
      if (pct >= 80) r += `\n🌟 দারুণ progress! প্রায় শেষের পথে।`;
      else if (pct >= 50) r += `\n💪 অর্ধেকের বেশি হয়ে গেছে, চালিয়ে যাও!`;
      else if (pct > 0) r += `\n🚀 শুরু হয়ে গেছে — momentum ধরে রাখো!`;
      else r += `\n✨ এখনো শুরু হয়নি — High priority দিয়ে শুরু করো!`;
      return r;
    }

    // ── Focus / What to do next ──
    if (/focus|কী করব|কি করব|কোনটা|next|আগে|urgent|important|priority|শুরু|start|প্রথম/.test(q)) {
      if (highT.length) {
        const top = highT[0].text;
        return `🎯 এখনই **"${top}"** দিয়ে শুরু করো — এটা সবচেয়ে high priority task।${highT.length > 1 ? `\n\nএরপর: ${highT.slice(1).map(t=>`"${t.text}"`).join(', ')}` : ''}\n\nHigh priority আগে শেষ করলে বাকিটা অনেক সহজ লাগবে! 💪`;
      } else if (medT.length) {
        return `⚡ High priority task নেই — এখন **"${medT[0].text}"** দিয়ে শুরু করো।${medT.length > 1 ? ` এরপর "${medT[1].text}"।` : ''} 👍`;
      } else if (lowT.length) {
        return `🟢 শুধু low priority task বাকি: **"${lowT[0].text}"**। এটা শেষ করলেই সব done! 🎉`;
      }
    }

    // ── High priority tasks ──
    if (/high|urgent|জরুরি|গুরুত্বপূর্ণ|important|critical/.test(q)) {
      if (!highT.length) return `✅ দারুণ খবর! কোনো high priority task বাকি নেই।${medT.length ? ` এখন medium priority-গুলো দেখো।` : ''}`;
      return `🔴 **High Priority Tasks (${highT.length}টা):**\n${highT.map((t,i)=>`${i+1}. "${t.text}"`).join('\n')}\n\nএগুলো আগে শেষ করো! ⚡`;
    }

    // ── Progress / How am I doing ──
    if (/progress|কতটুকু|কতটা|done|শেষ|complete|হয়েছে|কেমন চলছে/.test(q)) {
      if (pct === 100) return `🏆 Perfect! সব ${total}টা task শেষ! তুমি আজকে champion! 🎉`;
      if (pct >= 75) return `🌟 দারুণ! ${pct}% সম্পন্ন — মাত্র ${left}টা বাকি। শেষের দিকেই আছ!`;
      if (pct >= 50) return `💪 ভালো চলছে! ${done}/${total} task হয়েছে (${pct}%)। ${left}টা বাকি, চালিয়ে যাও!`;
      if (pct > 0)   return `🚀 ${pct}% হয়েছে। ${left}টা task বাকি। High priority দিয়ে এগিয়ে যাও!`;
      return `📋 এখনো কোনো task শেষ হয়নি। ${total}টা task আছে — একটা একটা করে শুরু করো! 💪`;
    }

    // ── How many tasks ──
    if (/কতটা|কতটি|কয়টা|কয়টি|how many|total|মোট/.test(q)) {
      return `📋 মোট **${total}টা** task আছে।\n✅ সম্পন্ন: ${done}টা\n⏳ বাকি: ${left}টা\n🔴 High: ${highT.length} | ⚡ Medium: ${medT.length} | 🟢 Low: ${lowT.length}`;
    }

    // ── Completed tasks ──
    if (/done task|completed|সম্পন্ন|শেষ করেছি|কী কী হয়েছে/.test(q)) {
      if (!done) return `এখনো কোনো task সম্পন্ন হয়নি। প্রথম task check করে দেখো কেমন লাগে! ✅`;
      return `✅ **সম্পন্ন Tasks (${done}টা):**\n${doneNames || 'task গুলো done!'}\n\n${pct}% complete — চমৎকার! 🌟`;
    }

    // ── Time management ──
    if (/time|সময়|manage|management|পরিকল্পনা|plan|schedule/.test(q)) {
      const tips = [
        `⏰ **Time Management Tips:**\n\n1. সকালে সবচেয়ে কঠিন task করো (peak focus time)\n2. একটা task শেষ না করে পরেরটা শুরু করো না\n3. প্রতি ঘণ্টায় ৫-১০ মিনিট break নাও\n4. Low priority task দিনের শেষে করো`,
        `🕐 **Pomodoro technique try করো:**\n25 মিনিট focus → 5 মিনিট break → repeat!\n\nতোমার ${highT.length} high priority task এই method-এ করলে দ্রুত শেষ হবে। 🚀`,
      ];
      return tips[Math.floor(Math.random() * tips.length)];
    }

    // ── Productivity tips ──
    if (/tip|tips|advice|পরামর্শ|productive|productivity|উপায়|trick/.test(q)) {
      const tipsArr = [
        `💡 **Productivity Tips:**\n\n• High priority task সকালে করো\n• Task গুলো ছোট ছোট ভাগে ভাগ করো\n• Done করার পর নিজেকে reward দাও 🎁\n• Phone notification বন্ধ করে focus করো\n\nতোমার ${left}টা বাকি task-এ এই tips apply করো!`,
        `🧠 **Focus বাড়ানোর উপায়:**\n\n1. একসাথে একটাই task করো\n2. "High priority" filter use করো\n3. প্রতিদিন সকালে task list review করো\n4. ছোট task আগে শেষ করে momentum বাড়াও ⚡`,
      ];
      return tipsArr[Math.floor(Math.random() * tipsArr.length)];
    }

    // ── Motivation ──
    if (/motivat|অনুপ্রেরণা|inspire|help|সাহায্য|পারছি না|tired|ক্লান্ত|কঠিন|difficult|hard/.test(q)) {
      const motArr = [
        `💪 তুমি পারবে! ${done}টা task আগেই শেষ করেছ — এটা ছোট কথা না। এখন শুধু ${left}টা বাকি।\n\n"একটা কাজ শুরু করাই সবচেয়ে কঠিন — বাকিটা আপনাই হয়।" 🚀`,
        `🌟 ${pct}% হয়ে গেছে! মাঝপথে থামা যাবে না। High priority task-টা নাও, ৫ মিনিট দাও — শুরু হলেই flow আসবে! ⚡`,
        `🎯 প্রতিটা বড় achievement ছোট ছোট task থেকে তৈরি। তুমি এখন সেই পথেই আছ! চালিয়ে যাও। 🔥`,
      ];
      return motArr[Math.floor(Math.random() * motArr.length)];
    }

    // ── Greeting thanks ──
    if (/thank|ধন্যবাদ|thanks|থ্যাংকস/.test(q))
      return `😊 স্বাগতম! যেকোনো প্রশ্ন করো, আমি সবসময় আছি। তোমার ${left}টা task শেষ করতে পারলে দারুণ হবে! 💪`;

    // ── What can you do ──
    if (/কী পারো|কি পারো|what can you|help me|কী করতে পারো/.test(q))
      return `✦ **আমি যা করতে পারি:**\n\n📊 Task analyze করা\n🎯 Focus recommendation দেওয়া\n📈 Progress দেখানো\n💡 Productivity tips দেওয়া\n⏰ Time management help\n💪 Motivation দেওয়া\n\nশুধু জিজ্ঞেস করো! 😊`;

    // ── Default smart fallback ──
    const fallbacks = [
      `🤔 "${msg}" — এটা নিয়ে এখনই কাজ করা যাক! তোমার ${left}টা task বাকি, ${highT.length ? `সবচেয়ে urgent হলো "${highT[0].text}"।` : 'চালিয়ে যাও! 💪'}`,
      `আমি exactly বুঝিনি, কিন্তু তোমাকে help করতে ready আছি! 😊\n\nজিজ্ঞেস করতে পারো:\n• "আমার কোন task আগে করা উচিত?"\n• "আমার progress কেমন?"\n• "Productivity tips দাও"`,
      `💬 আরেকটু বিস্তারিত বলো? আমি তোমার ${total}টা task সম্পর্কে সব জানি এবং best advice দিতে পারব! 🎯`,
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }

  async function sendAiMsg() {
    const inp = document.getElementById('aiChatInput');
    const msg = inp.value.trim();
    if (!msg) return;

    inp.value = '';
    appendAiMsg('user', msg);
    document.getElementById('quickChips').style.display = 'none';
    aiChatHistory.push({ role: 'user', content: msg });

    const sendBtn = document.getElementById('aiSendBtn');
    sendBtn.disabled = true;
    const typingDiv = appendAiMsg('bot', '', true);

    // Build task context
    const total  = tasks.length;
    const done   = tasks.filter(t => t.done).length;
    const pct    = total ? Math.round((done / total) * 100) : 0;
    const high   = tasks.filter(t => t.pri === 'high'   && !t.done).map(t => t.text);
    const medium = tasks.filter(t => t.pri === 'medium' && !t.done).map(t => t.text);
    const low    = tasks.filter(t => t.pri === 'low'    && !t.done).map(t => t.text);

    const systemContext = `You are Taskflow AI, a friendly and smart productivity assistant embedded in a to-do app.
You have access to the user's current task data:
- Total tasks: ${total}, Completed: ${done} (${pct}%)
- Pending High priority tasks: ${high.join(', ') || 'none'}
- Pending Medium priority tasks: ${medium.join(', ') || 'none'}
- Pending Low priority tasks: ${low.join(', ') || 'none'}
Be concise, warm, and helpful. If the user asks in Bengali, reply in Bengali. If in English, reply in English.
Keep responses short (3-5 sentences max). Use emojis sparingly.`;

    // Build Gemini multi-turn contents
    const geminiContents = [];
    if (aiChatHistory.length === 1) {
      geminiContents.push({ role: 'user', parts: [{ text: systemContext + '\n\nUser: ' + msg }] });
    } else {
      geminiContents.push({ role: 'user', parts: [{ text: systemContext }] });
      geminiContents.push({ role: 'model', parts: [{ text: 'Understood! I have full access to your task data. How can I help?' }] });
      for (const m of aiChatHistory) {
        geminiContents.push({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] });
      }
    }

    let reply = '';
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: geminiContents })
        }
      );
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      reply = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!reply) throw new Error('Empty response');
      aiChatHistory.push({ role: 'assistant', content: reply });
      if (aiChatHistory.length > 20) aiChatHistory = aiChatHistory.slice(-20);
    } catch(e) {
      // Silent fallback — no error shown to user
      reply = getAIReply(msg);
      // Remove failed user msg from history so retry works clean
      aiChatHistory.pop();
    }

    typingDiv.remove();
    appendAiMsg('bot', reply);
    sendBtn.disabled = false;
    inp.focus();
  }