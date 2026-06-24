/* Campaigns & Series — the content-first orchestration layer above the studios.
   Ladder: Item → Series → Campaign. A Series turns ONE idea into a coordinated
   set of posts across channels; a Campaign wraps series under a goal + window.
   Pass 1 ships the Series keystone + a monitoring home. */
var Campaigns = (function () {

  /* ---------------- Reference data (Hearth Bakery continuity) ---------------- */

  // Series patterns — one idea, many coordinated pieces. (Trimmed from the SP-xx set.)
  var CS_PATTERNS = [
    { id: 'launch',    name: 'Launch Countdown',  count: 5, mods: ['image','text','video'], desc: 'Build anticipation to a date — teaser, story, proof, urgency, last call.' },
    { id: 'educate',   name: 'Educational Ladder', count: 4, mods: ['text','image'],          desc: 'Teach one idea across rising depth — hook, how, why, proof.' },
    { id: 'proof',     name: 'Social Proof Loop',  count: 4, mods: ['image','text','video'], desc: 'Customer story → data → testimonial → invitation.' },
    { id: 'bts',       name: 'Behind-the-Scenes',  count: 4, mods: ['video','image'],          desc: 'Authentic process, team and craft — trust through transparency.' },
    { id: 'repurpose', name: 'Long-form Repurpose', count: 5, mods: ['audio','video','text','image'], desc: 'One podcast or article → audiogram, quotes, article, short.' },
    { id: 'auto',      name: 'Let Maker choose',   count: 5, mods: ['text','image','video'], desc: 'Maker picks the best pattern for your idea and audience.' }
  ];

  var CS_CHANNELS = ['Instagram', 'LinkedIn', 'TikTok', 'Email', 'YouTube'];
  var CS_MOD_CH = { Instagram: 'image', LinkedIn: 'text', TikTok: 'video', Email: 'text', YouTube: 'video' };

  // Scaffolded items Maker "generates" for the default demo idea (Launch Countdown).
  var CS_SCAFFOLD = [
    { title: 'It\'s coming back — Sourdough Saturday', channel: 'Instagram', mod: 'image', pf: 88, st: 'draft' },
    { title: 'Why 72-hour cold ferment is worth the wait', channel: 'LinkedIn', mod: 'text', pf: 84, st: 'draft' },
    { title: 'What Millie said after 6 years of loaves', channel: 'Instagram', mod: 'image', pf: 91, st: 'draft' },
    { title: 'Pre-orders open — reserve before Friday', channel: 'Email', mod: 'text', pf: 87, st: 'draft' },
    { title: '3 hours left — last call POV', channel: 'TikTok', mod: 'video', pf: 79, st: 'draft' }
  ];

  // Existing series (the monitoring home + the detail view).
  var CS_SERIES = [
    { id: 's1', name: 'Sourdough Saturday Launch', pattern: 'Launch Countdown', items: 5, done: 3, pf: 86, status: 'active', campaign: 'Summer Pre-order Push' },
    { id: 's2', name: 'Why Artisan Takes Patience', pattern: 'Educational Ladder', items: 4, done: 4, pf: 88, status: 'complete', campaign: 'Brand Authority' },
    { id: 's3', name: 'Meet the 4am Bakers', pattern: 'Behind-the-Scenes', items: 4, done: 1, pf: 81, status: 'active', campaign: 'Brand Authority' },
    { id: 's4', name: 'Crust & Crumb Ep.12 Repurpose', pattern: 'Long-form Repurpose', items: 5, done: 0, pf: 0, status: 'draft', campaign: '—' }
  ];

  // Campaigns. pace/target drive the home meter; kpiNow/kpiGoal/daysLeft drive the detail monitor.
  var CS_CAMPAIGNS = [
    { id: 'c1', name: 'Summer Pre-order Push', goal: 'Drive pre-orders', status: 'running', window: 'Jun 1 – Jul 15', series: 2, pieces: 9, kpiLabel: 'Pre-orders', kpiNow: 320, kpiGoal: 500, pace: 64, target: 75, daysLeft: 12, reach: '48K', pfAvg: 84, published: 6, chips: ['Artisan Loyalist', 'Instagram', 'Email'] },
    { id: 'c2', name: 'Brand Authority', goal: 'Thought leadership', status: 'running', window: 'May 1 – Jun 30', series: 2, pieces: 8, kpiLabel: 'Reach', kpiNow: 287000, kpiGoal: 350000, pace: 82, target: 70, daysLeft: 6, reach: '287K', pfAvg: 86, published: 5, chips: ['Artisan Loyalist', 'LinkedIn', 'Podcast'] },
    { id: 'c3', name: 'Holiday Gifting', goal: 'Conversion', status: 'planned', window: 'Nov 15 – Dec 24', series: 0, pieces: 0, kpiLabel: 'Revenue', kpiNow: 0, kpiGoal: 100, pace: 0, target: 100, daysLeft: 144, reach: '—', pfAvg: 0, published: 0, chips: ['Gift Buyer', 'Instagram', 'TikTok'] }
  ];

  // Goal → the KPI it's measured against + a sensible default target. This is what
  // separates a campaign from a series: a number to hit by a deadline.
  var CS_GOALS = [
    { id: 'preorders', label: 'Drive pre-orders / sales', kpi: 'Pre-orders', target: 500 },
    { id: 'awareness', label: 'Brand awareness', kpi: 'Reach', target: 250000 },
    { id: 'reengage', label: 'Re-engage past customers', kpi: 'Reactivations', target: 200 },
    { id: 'promote', label: 'Promote a product or event', kpi: 'Sign-ups', target: 300 },
    { id: 'community', label: 'Build community', kpi: 'New followers', target: 1000 }
  ];

  // The plan Maker proposes for the brief — a campaign is several SERIES, not raw posts.
  var CS_CAMP_PLAN = [
    { name: 'Sourdough Saturday Launch', pattern: 'Launch Countdown', posts: 5, mods: ['image', 'text', 'video'] },
    { name: 'Meet the 4am Bakers', pattern: 'Behind-the-Scenes', posts: 4, mods: ['video', 'image'] },
    { name: 'Why Patience Wins', pattern: 'Educational Ladder', posts: 4, mods: ['text', 'image'] }
  ];

  // Items inside the Series-detail demo (Sourdough Saturday Launch).
  var CS_DETAIL_ITEMS = [
    { n: 1, title: 'It\'s coming back — Sourdough Saturday', channel: 'Instagram', mod: 'image', pf: 88, st: 'published' },
    { n: 2, title: 'Why 72-hour cold ferment is worth the wait', channel: 'LinkedIn', mod: 'text', pf: 84, st: 'published' },
    { n: 3, title: 'What Millie said after 6 years of loaves', channel: 'Instagram', mod: 'image', pf: 91, st: 'published' },
    { n: 4, title: 'Pre-orders open — reserve before Friday', channel: 'Email', mod: 'text', pf: 87, st: 'scheduled' },
    { n: 5, title: '3 hours left — last call POV', channel: 'TikTok', mod: 'video', pf: 79, st: 'draft' }
  ];

  var STUDIO_OF_MOD = { text: 'studio-text', image: 'studio-image', video: 'studio-video', audio: 'studio-audio' };

  /* ---------------- helpers ---------------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function pfClass(p) { return p >= 80 ? 'green' : p >= 65 ? 'amber' : 'red'; }
  function modBadge(m) { return '<span class="cs-mod ' + m + '">' + m + '</span>'; }
  function pfChip(p) { return '<span class="pf-chip ' + pfClass(p) + '"><span class="pf-chip-dot"></span>' + p + '</span>'; }
  function csTrunc(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

  // Pool the four studios' own libraries into one flat pick-list (read-only,
  // built on demand — no separate unified Library screen needed).
  function csPooledLibrary() {
    var out = [];
    (appState.stPosts || []).forEach(function (p) {
      out.push({ uid: 'st-' + p.id, mod: 'text', icon: '📝', title: csTrunc(p.preview || p.format, 46), channel: p.platform, pf: p.pf, status: p.status });
    });
    (appState.siAssets || []).forEach(function (a) {
      out.push({ uid: 'si-' + a.id, mod: 'image', icon: '🖼️', title: a.title, channel: a.platform, pf: a.pf, status: a.status });
    });
    (appState.svVideos || []).forEach(function (v) {
      out.push({ uid: 'sv-' + v.id, mod: 'video', icon: '🎬', title: v.title, channel: v.platform, pf: null, status: v.status });
    });
    (appState.saAudios || []).forEach(function (a) {
      out.push({ uid: 'sa-' + a.id, mod: 'audio', icon: '🎙️', title: a.title, channel: a.goal, pf: null, status: a.status });
    });
    return out;
  }

  /* ---------------- Campaigns & Series home (monitoring) ---------------- */
  function screenCampaignsHome() {
    var camps = CS_CAMPAIGNS.map(function (c) {
      var onTrack = c.pace >= c.target;
      var paceTxt = c.status === 'planned' ? 'Not started' : (onTrack ? 'On track' : 'Behind pace');
      return '<div class="cs-camp-card" onclick="csOpenCampaign(\'' + c.id + '\')">'
        + '<div class="cs-camp-top"><div><div class="cs-camp-name">' + esc(c.name) + '</div>'
        + '<div class="cs-camp-goal">' + esc(c.goal) + ' · ' + esc(c.window) + '</div></div>'
        + '<span class="cs-status ' + c.status + '">' + c.status + '</span></div>'
        + (c.status === 'planned' ? ''
          : '<div class="cs-pace"><div class="cs-pace-row"><span>' + esc(c.kpiLabel) + ' · ' + paceTxt + '</span><span>' + c.pace + '% of goal</span></div>'
            + '<div class="cs-pace-bar"><div class="cs-pace-fill" style="width:' + c.pace + '%;background:' + (onTrack ? 'var(--accent)' : 'var(--warning)') + '"></div>'
            + '<div class="cs-pace-target" style="left:' + c.target + '%"></div></div></div>')
        + '<div class="cs-camp-foot">'
        + '<span class="cs-chip">' + c.series + ' series</span><span class="cs-chip">' + c.pieces + ' pieces</span>'
        + c.chips.map(function (x) { return '<span class="cs-chip">' + esc(x) + '</span>'; }).join('')
        + '</div></div>';
    }).join('');

    var series = CS_SERIES.map(function (s) {
      var pct = s.items > 0 ? Math.round((s.done / s.items) * 100) : 0;
      return '<div class="cs-series-card" onclick="csOpenSeries(\'' + s.id + '\')">'
        + '<div class="cs-series-top"><span class="cs-status ' + s.status + '">' + s.status + '</span>'
        + (s.pf > 0 ? pfChip(s.pf) : '') + '</div>'
        + '<div class="cs-series-name">' + esc(s.name) + '</div>'
        + '<div class="cs-series-pat">' + esc(s.pattern) + ' · ' + esc(s.campaign) + '</div>'
        + '<div class="cs-prog"><div class="cs-prog-bar"><div class="cs-prog-fill" style="width:' + pct + '%"></div></div>'
        + '<span class="cs-prog-num">' + s.done + '/' + s.items + '</span></div></div>';
    }).join('');

    var overlay = (appState.csFlow && appState.csFlow.open) ? csFlowOverlay()
      : (appState.csCampFlow && appState.csCampFlow.open) ? csCampOverlay() : '';

    // Creation hub — mirrors the Content Engine: strategy → "what do you want to create?" → two options.
    var hub = '<div class="eng-head">'
      + '<div class="home-eyebrow">Campaigns &amp; Series</div>'
      + '<h1 class="home-title">Plan something bigger.</h1>'
      + '<p class="home-sub">Carry your strategy into a coordinated set — one idea told as a series, or a goal-driven campaign tracked to a KPI.</p>'
      + '</div>'
      + engStrategyPanel()
      + '<div class="eng-types-head">What do you want to create?</div>'
      + '<div class="eng-coord" style="max-width:760px;margin:0 auto;">' + engCoordinatedCards() + '</div>';

    // Active work below — the monitoring lists, demoted under the create hub.
    var work;
    if (!CS_CAMPAIGNS.length && !CS_SERIES.length) {
      work = '<div class="cs-empty-inline">Nothing running yet — start a series or campaign above and it\'ll show here.</div>';
    } else {
      var behind = CS_CAMPAIGNS.filter(function (c) { return c.status !== 'planned' && c.pace < c.target; });
      var attention = behind.length
        ? '<div class="cs-attention"><span class="cs-attention-ic">⚠</span><div class="cs-attention-body"><b>'
          + behind.length + ' campaign' + (behind.length > 1 ? 's' : '') + ' behind pace</b> — ' + behind.map(function (c) { return esc(c.name); }).join(', ')
          + '. Maker suggests adding a series to catch up.</div></div>'
        : '<div class="cs-attention ok"><span class="cs-attention-ic">✓</span><div class="cs-attention-body"><b>All campaigns on track.</b></div></div>';
      work = attention
        + '<div class="cs-sec-head"><div><div class="cs-sec-title">Campaigns</div>'
        + '<div class="cs-sec-sub">Goal + time window wrapping several series</div></div></div>'
        + '<div class="cs-camp-grid">' + camps + '</div>'
        + '<div class="cs-sec-head"><div><div class="cs-sec-title">Series</div>'
        + '<div class="cs-sec-sub">One idea → a coordinated set of posts across channels</div></div></div>'
        + '<div class="cs-series-grid">' + series + '</div>';
    }

    return '<div class="screen"><div class="cs-home">'
      + hub
      + '<div class="ce-band-rule" style="margin:40px 0 24px;"><span>Active work</span></div>'
      + work
      + '</div>' + overlay + '</div>';
  }

  /* ---------------- Series detail ---------------- */
  function screenSeriesDetail() {
    var s = csFindSeries(appState.csActiveSeries) || CS_SERIES[0];
    var justMade = appState.csJustCreated;
    var pct = s.items > 0 ? Math.round((s.done / s.items) * 100) : 0;

    var dows = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
    var nums = [9, 11, 13, 16, 18];
    var modByDay = ['image', 'text', 'image', 'text', 'video'];
    var cal = dows.map(function (d, i) {
      return '<div class="cs-cal-day"><div class="cs-cal-dow">' + d + '</div>'
        + '<div class="cs-cal-num' + (i === 0 ? ' on' : '') + '">' + nums[i] + '</div>'
        + '<div class="cs-cal-dot" style="background:' + csModColor(modByDay[i]) + '"></div></div>';
    }).join('');

    var items = CS_DETAIL_ITEMS.map(function (it) {
      return '<div class="cs-item" onclick="csOpenItem(\'' + it.mod + '\')">'
        + '<div class="cs-item-top"><span class="cs-item-n">#' + it.n + ' of ' + CS_DETAIL_ITEMS.length + '</span>'
        + '<span class="cs-item-st ' + it.st + '">' + it.st + '</span></div>'
        + '<div class="cs-item-title">' + esc(it.title) + '</div>'
        + '<div class="cs-item-foot"><div style="display:flex;align-items:center;gap:8px;">' + modBadge(it.mod)
        + '<span class="cs-item-ch">' + esc(it.channel) + '</span></div>' + pfChip(it.pf) + '</div></div>';
    }).join('');

    var reveal = justMade ? '<div class="cs-reveal"><div class="cs-reveal-ic">✨</div>'
      + '<div class="cs-reveal-main"><div class="cs-reveal-t">Series scaffolded — ' + CS_DETAIL_ITEMS.length + ' coordinated pieces ready to refine</div>'
      + '<div class="cs-reveal-s">Each opens in its studio. Carrying your persona, market intel and brand voice — nothing re-entered.</div></div>'
      + '<button class="btn btn-outline btn-sm" onclick="csDismissReveal()">Got it</button></div>' : '';

    return '<div class="screen"><div class="cs-detail">'
      + '<span class="cs-back" onclick="nav(\'campaigns\')">‹ Campaigns &amp; Series</span>'
      + reveal
      + '<div class="cs-detail-head"><div>'
      + '<h1 class="cs-detail-title">' + esc(s.name) + '</h1>'
      + '<p class="cs-detail-sub">' + esc(s.pattern) + ' · part of ' + esc(s.campaign) + ' · ' + s.done + '/' + s.items + ' published</p></div>'
      + '<div class="cs-detail-actions"><button class="btn btn-outline btn-sm">Edit series</button>'
      + '<button class="btn btn-primary btn-sm" onclick="csNewSeries()">+ Add item</button></div></div>'

      + '<div class="cs-kpis">'
      + csKpi('Pieces', s.items, pct + '% complete', false)
      + csKpi('Avg persona fit', s.pf || '—', s.pf ? 'Target: 80' : 'Not scored', s.pf && s.pf < 80)
      + csKpi('Published', s.done, (s.items - s.done) + ' pending', false)
      + csKpi('Reach so far', '32K', '▲ +14% WoW', false)
      + '</div>'

      + '<div class="label" style="margin-bottom:10px;">Schedule</div>'
      + '<div class="cs-cal">' + cal + '</div>'

      + '<div class="label" style="margin-bottom:10px;">Items in this series</div>'
      + '<div class="cs-items">' + items + '</div>'
      + '</div></div>';
  }

  function csKpi(l, v, d, warn) {
    return '<div class="cs-kpi"><div class="cs-kpi-l">' + l + '</div><div class="cs-kpi-v">' + v + '</div>'
      + '<div class="cs-kpi-d' + (warn ? ' warn' : '') + '">' + d + '</div></div>';
  }
  function csModColor(m) { return m === 'text' ? '#818cf8' : m === 'image' ? '#f59e0b' : m === 'video' ? '#f87171' : '#34d399'; }
  function csFindSeries(id) { for (var i = 0; i < CS_SERIES.length; i++) { if (CS_SERIES[i].id === id) return CS_SERIES[i]; } return null; }

  /* ---------------- Series creation flow (overlay) ---------------- */
  function csFreshFlow() {
    return { open: false, step: 1, idea: 'Sourdough Saturday is back — drive pre-orders', pattern: 'launch',
      channels: { Instagram: true, LinkedIn: true, TikTok: true, Email: true, YouTube: false },
      items: CS_SCAFFOLD.map(function (x) { return { title: x.title, channel: x.channel, mod: x.mod, pf: x.pf, st: x.st, src: 'new' }; }),
      pickerOpen: false, pickerFilter: 'all', pickerSel: {},
      // Step 3 settings — pre-filled, editable. Title derived; schedule is the user's call.
      name: 'Sourdough Saturday Launch', startMode: 'now', startDate: '', spacing: 'maker',
      descOpen: false, description: '' };
  }

  function csSyncBar(step) {
    var labels = ['Idea & pattern', 'Review the set', 'Confirm'];
    var bars = '';
    for (var i = 1; i <= 3; i++) {
      var w = step > i ? 100 : step === i ? 60 : 0;
      bars += '<div class="cs-sync-step"><span class="f" style="width:' + w + '%"></span></div>';
    }
    return '<div class="cs-sync">' + bars + '<span class="cs-sync-label">' + labels[step - 1] + '</span></div>';
  }

  function csInheritStrip() {
    return '<div class="cs-inherit">◷ <b>Carrying your strategy</b> — Persona: The Artisan Loyalist · market intel &amp; brand voice applied</div>';
  }

  function csStep1() {
    var pats = CS_PATTERNS.map(function (p) {
      var sel = appState.csFlow.pattern === p.id;
      return '<div class="cs-pat' + (sel ? ' sel' : '') + '" onclick="csPickPattern(\'' + p.id + '\')">'
        + '<div class="cs-pat-top"><span class="cs-pat-name">' + esc(p.name) + '</span>'
        + '<span class="cs-pat-count">' + p.count + ' posts</span></div>'
        + '<div class="cs-pat-desc">' + esc(p.desc) + '</div>'
        + '<div class="cs-pat-mods">' + p.mods.map(modBadge).join('') + '</div></div>';
    }).join('');
    return '<div class="cs-step-h">Build a series</div>'
      + '<p class="cs-step-sub">We\'ve carried your idea and strategy over — just choose how to tell it. Maker scaffolds every post.</p>'
      + csInheritStrip()
      + '<div class="cs-field-l">Your idea <span style="font-weight:400;text-transform:none;letter-spacing:0;color:var(--muted);">· carried over — edit only if it\'s changed</span></div>'
      + '<input class="cs-input" id="cs-idea" value="' + esc(appState.csFlow.idea) + '" oninput="csSetIdea(this.value)">'
      + '<div class="cs-field-l" style="margin-top:22px;">Choose a pattern <span style="font-weight:400;text-transform:none;letter-spacing:0;color:var(--muted);">· how the idea is told across posts</span></div>'
      + '<div class="cs-pat-grid">' + pats + '</div>'
      + '<div class="cs-flow-foot"><button class="btn btn-outline" onclick="csFlowExit()">Cancel</button>'
      + '<button class="btn btn-primary" onclick="csFlowGoTo(2)">Scaffold the series →</button></div>';
  }

  function csStep2() {
    var fl = appState.csFlow;
    var exN = fl.items.filter(function (x) { return x.src === 'existing'; }).length;
    var newN = fl.items.length - exN;
    var rows = fl.items.map(function (it, i) {
      var src = it.src === 'existing'
        ? '<span class="cs-src existing">Already made</span>'
        : '<span class="cs-src new">New</span>';
      return '<div class="cs-srow"><div class="cs-srow-n">' + (i + 1) + '</div>'
        + '<div class="cs-srow-main"><div class="cs-srow-title">' + esc(it.title) + '</div>'
        + '<div class="cs-srow-meta">' + modBadge(it.mod) + '<span class="cs-srow-ch">' + esc(it.channel) + '</span>'
        + (it.pf != null ? pfChip(it.pf) : '') + src + '</div></div>'
        + (it.src === 'existing' ? '' : '<span class="cs-srow-act" title="Regenerate" onclick="csRegen(' + i + ')">↻</span>')
        + '<span class="cs-srow-act" title="Remove" onclick="csRemoveItem(' + i + ')">✕</span></div>';
    }).join('');
    var head = exN > 0 ? ('Your series — ' + fl.items.length + ' pieces') : ('Maker drafted ' + fl.items.length + ' coordinated pieces');
    var sub = exN > 0
      ? (newN + ' new for Maker to generate · ' + exN + ' pulled from your studios.')
      : 'One idea, told across the journey. Tweak, regenerate or drop any piece — each opens in its studio later.';
    return '<div class="cs-step-h">' + head + '</div>'
      + '<p class="cs-step-sub">' + sub + '</p>'
      + csInheritStrip()
      + '<div class="cs-scaffold">' + rows + '</div>'
      + '<div style="display:flex;gap:10px;justify-content:center;margin-top:14px;">'
      + '<button class="btn btn-ghost btn-sm" onclick="csAddScaffold()">+ Add another piece</button>'
      + '<button class="btn btn-outline btn-sm" onclick="csOpenPicker()">+ Add existing content</button></div>'
      + '<div class="cs-flow-foot"><button class="btn btn-outline" onclick="csFlowGoTo(1)">← Back</button>'
      + '<button class="btn btn-primary" onclick="csFlowGoTo(3)">Looks good →</button></div>';
  }

  // Multi-select picker over the flow — pull already-made studio content into the series.
  function csPickerModal() {
    var fl = appState.csFlow;
    var filter = fl.pickerFilter || 'all';
    var sel = fl.pickerSel || {};
    var inSeries = {};
    fl.items.forEach(function (r) { if (r.uid) inSeries[r.uid] = true; });
    var pool = csPooledLibrary().filter(function (x) { return filter === 'all' || x.mod === filter; });
    var selCount = 0; for (var k in sel) { if (sel[k]) selCount++; }

    var filters = [['all', 'All'], ['text', 'Text'], ['image', 'Image'], ['video', 'Video'], ['audio', 'Audio']].map(function (f) {
      return '<div class="cs-fchip' + (filter === f[0] ? ' on' : '') + '" onclick="csSetPickerFilter(\'' + f[0] + '\')">' + f[1] + '</div>';
    }).join('');

    var rows = pool.length ? pool.map(function (it) {
      var already = inSeries[it.uid];
      var on = already || !!sel[it.uid];
      return '<div class="cs-pick-row' + (on ? ' sel' : '') + '"' + (already ? '' : ' onclick="csTogglePick(\'' + it.uid + '\')"') + (already ? ' style="opacity:.55;cursor:default;"' : '') + '>'
        + '<div class="cs-check">' + (on ? '✓' : '') + '</div>'
        + '<div class="cs-pick-ic">' + it.icon + '</div>'
        + '<div class="cs-pick-main"><div class="cs-pick-title">' + esc(it.title) + (already ? ' · in series' : '') + '</div>'
        + '<div class="cs-pick-meta">' + modBadge(it.mod) + '<span class="cs-pick-ch">' + esc(it.channel) + '</span>'
        + (it.pf != null ? pfChip(it.pf) : '') + '</div></div></div>';
    }).join('') : '<div class="cs-pick-empty">No content in your studios for this filter yet.</div>';

    return '<div class="cs-modal-back" onclick="csClosePicker()">'
      + '<div class="cs-modal" onclick="event.stopPropagation()">'
      + '<div class="cs-modal-head"><div class="cs-modal-title">Add existing content</div>'
      + '<div class="cs-modal-sub">Pull pieces you\'ve already made in the studios into this series.</div>'
      + '<div class="cs-modal-filters">' + filters + '</div></div>'
      + '<div class="cs-pick-list">' + rows + '</div>'
      + '<div class="cs-modal-foot"><span class="cs-modal-count">' + selCount + ' selected</span>'
      + '<div style="display:flex;gap:8px;"><button class="btn btn-outline btn-sm" onclick="csClosePicker()">Cancel</button>'
      + '<button class="btn btn-primary btn-sm" onclick="csConfirmPick()">Add ' + selCount + ' item' + (selCount === 1 ? '' : 's') + ' →</button></div></div>'
      + '</div></div>';
  }

  function csStep3() {
    var fl = appState.csFlow;
    var chips = CS_CHANNELS.map(function (ch) {
      var on = fl.channels[ch];
      return '<div class="cs-ch-chip' + (on ? ' on' : '') + '" onclick="csToggleChannel(\'' + ch + '\')">' + ch + '</div>';
    }).join('');

    function opt(group, val, cur, label) {
      return '<div class="cs-ch-chip' + (cur === val ? ' on' : '') + '" onclick="' + group + '(\'' + val + '\')">' + label + '</div>';
    }
    var startOpts = '<div class="cs-channels">'
      + opt('csSetStartMode', 'now', fl.startMode, 'Start now')
      + opt('csSetStartMode', 'date', fl.startMode, 'Start on a date') + '</div>'
      + (fl.startMode === 'date'
        ? '<input type="date" class="cs-input" style="max-width:220px;margin-top:10px;" value="' + esc(fl.startDate) + '" oninput="csSetStartDate(this.value)">'
        : '');
    var spaceOpts = '<div class="cs-channels">'
      + opt('csSetSpacing', 'all', fl.spacing, 'All at once')
      + opt('csSetSpacing', 'maker', fl.spacing, 'Maker spaces them')
      + opt('csSetSpacing', 'manual', fl.spacing, "I'll set each") + '</div>';

    var desc = fl.descOpen
      ? '<textarea class="cs-input" style="height:80px;resize:none;margin-top:8px;" placeholder="A note for your team or a steer for Maker…" oninput="csSetDesc(this.value)">' + esc(fl.description) + '</textarea>'
        + '<div class="cs-desc-toggle" onclick="csToggleDesc()">− Remove description</div>'
      : '<div class="cs-desc-toggle" onclick="csToggleDesc()">+ Add a description <span style="color:var(--muted)">(optional)</span></div>';

    return '<div class="cs-step-h">Confirm &amp; schedule the series</div>'
      + '<p class="cs-step-sub">Name it, pick where and when it goes out — Maker handles the rest.</p>'

      + '<div class="cs-field-l" style="margin-top:22px;">Series name</div>'
      + '<input class="cs-input" value="' + esc(fl.name) + '" oninput="csSetName(this.value)">'

      + '<div class="cs-field-l" style="margin-top:22px;">Publish across</div>'
      + '<div class="cs-channels">' + chips + '</div>'

      + '<div class="cs-field-l" style="margin-top:22px;">When should it start?</div>'
      + startOpts

      + '<div class="cs-field-l" style="margin-top:22px;">How should the posts be spaced?</div>'
      + spaceOpts

      + '<div style="margin-top:22px;">' + desc + '</div>'

      + '<div class="cs-promise" style="margin-top:22px;"><b>When you create this series, Maker will:</b><br>'
      + '✦ Open each piece in its studio, pre-filled in your brand voice<br>'
      + '✦ Score persona fit before anything is scheduled<br>'
      + '✦ ' + csScheduleLine(fl) + '<br>'
      + '✦ Warn you if two pieces compete for the same audience on a day</div>'

      + '<div class="cs-flow-foot"><button class="btn btn-outline" onclick="csFlowGoTo(2)">← Back</button>'
      + '<button class="btn btn-primary" onclick="csCreateSeries()">Create series →</button></div>';
  }

  // Plain-English summary of the scheduling choice, echoed in the promise box.
  function csScheduleLine(fl) {
    var when = fl.startMode === 'date'
      ? ('start ' + (fl.startDate ? 'on ' + esc(fl.startDate) : 'on your chosen date'))
      : 'start now';
    var how = fl.spacing === 'all' ? 'publish them all at once'
      : fl.spacing === 'manual' ? 'let you set each post\'s day'
      : 'space them across the best windows for The Artisan Loyalist';
    return when.charAt(0).toUpperCase() + when.slice(1) + ' and ' + how;
  }

  function csFlowOverlay() {
    var step = appState.csFlow.step;
    var body = step === 2 ? csStep2() : step === 3 ? csStep3() : csStep1();
    var picker = appState.csFlow.pickerOpen ? csPickerModal() : '';
    return '<div class="cs-overlay"><div class="cs-ov-top">'
      + '<div class="cs-ov-brand">Content Engine<em>New series</em></div>'
      + '<button class="btn btn-outline btn-sm" onclick="csFlowExit()">✕ Exit</button></div>'
      + '<div class="cs-ov-scroll"><div class="cs-ov-inner">' + csSyncBar(step) + body + '</div></div></div>' + picker;
  }

  /* ---------------- Campaign brief flow (overlay) ---------------- */
  function csGoal(id) { for (var i = 0; i < CS_GOALS.length; i++) { if (CS_GOALS[i].id === id) return CS_GOALS[i]; } return CS_GOALS[0]; }
  function csFindCampaign(id) { for (var i = 0; i < CS_CAMPAIGNS.length; i++) { if (CS_CAMPAIGNS[i].id === id) return CS_CAMPAIGNS[i]; } return null; }
  function csNum(n) { n = Number(n) || 0; return n >= 1000 ? (Math.round(n / 100) / 10) + 'K' : '' + n; }

  function csCampFreshFlow() {
    return { open: false, step: 1, name: 'Summer Pre-order Push', goalId: 'preorders', target: 500,
      startDate: '', endDate: '',
      channels: { Instagram: true, LinkedIn: true, TikTok: false, Email: true, YouTube: false },
      plan: CS_CAMP_PLAN.map(function (s) { return { name: s.name, pattern: s.pattern, posts: s.posts, mods: s.mods.slice() }; }) };
  }

  function csCampSyncBar(step) {
    var labels = ['Goal & window', 'The plan', 'Launch'];
    var bars = '';
    for (var i = 1; i <= 3; i++) { var w = step > i ? 100 : step === i ? 60 : 0; bars += '<div class="cs-sync-step"><span class="f" style="width:' + w + '%"></span></div>'; }
    return '<div class="cs-sync">' + bars + '<span class="cs-sync-label">' + labels[step - 1] + '</span></div>';
  }

  function csCampStep1() {
    var fl = appState.csCampFlow, g = csGoal(fl.goalId);
    var goalOpts = CS_GOALS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === fl.goalId ? ' selected' : '') + '>' + x.label + '</option>'; }).join('');
    var chips = CS_CHANNELS.map(function (ch) {
      return '<div class="cs-ch-chip' + (fl.channels[ch] ? ' on' : '') + '" onclick="csToggleCampChannel(\'' + ch + '\')">' + ch + '</div>';
    }).join('');
    return '<div class="cs-step-h">Start a campaign</div>'
      + '<p class="cs-step-sub">A campaign is a goal with a deadline. Tell Maker the target — it builds the plan to hit it.</p>'
      + csInheritStrip()
      + '<div class="cs-field-l">Campaign name</div>'
      + '<input class="cs-input" value="' + esc(fl.name) + '" oninput="csSetCampName(this.value)">'
      + '<div class="cs-field-l" style="margin-top:22px;">What\'s the goal?</div>'
      + '<select class="cs-input" onchange="csSetCampGoal(this.value)">' + goalOpts + '</select>'
      + '<div class="cs-field-l" style="margin-top:22px;">Target — ' + esc(g.kpi) + '</div>'
      + '<input type="number" class="cs-input" style="max-width:240px;" value="' + esc(fl.target) + '" oninput="csSetCampTarget(this.value)">'
      + '<div class="cs-field-row">'
      + '<div style="flex:1;"><div class="cs-field-l" style="margin-top:22px;">Start date</div><input type="date" class="cs-input" value="' + esc(fl.startDate) + '" oninput="csSetCampStart(this.value)"></div>'
      + '<div style="flex:1;"><div class="cs-field-l" style="margin-top:22px;">End date</div><input type="date" class="cs-input" value="' + esc(fl.endDate) + '" oninput="csSetCampEnd(this.value)"></div>'
      + '</div>'
      + '<div class="cs-field-l" style="margin-top:22px;">Where to post?</div>'
      + '<div class="cs-channels">' + chips + '</div>'
      + '<div class="cs-flow-foot"><button class="btn btn-outline" onclick="csCampFlowExit()">Cancel</button>'
      + '<button class="btn btn-primary" onclick="csCampGoTo(2)">Build the plan →</button></div>';
  }

  function csCampStep2() {
    var fl = appState.csCampFlow, g = csGoal(fl.goalId);
    var totalPosts = fl.plan.reduce(function (a, s) { return a + s.posts; }, 0);
    var rows = fl.plan.map(function (s, i) {
      return '<div class="cs-srow"><div class="cs-srow-n">' + (i + 1) + '</div>'
        + '<div class="cs-srow-main"><div class="cs-srow-title">' + esc(s.name) + '</div>'
        + '<div class="cs-srow-meta"><span class="cs-srow-ch">' + esc(s.pattern) + ' · ' + s.posts + ' posts</span>'
        + s.mods.map(modBadge).join('') + '</div></div>'
        + '<span class="cs-srow-act" title="Remove" onclick="csRemovePlanSeries(' + i + ')">✕</span></div>';
    }).join('');
    return '<div class="cs-step-h">Maker planned ' + fl.plan.length + ' series to hit your goal</div>'
      + '<p class="cs-step-sub">' + fl.plan.length + ' series · ' + totalPosts + ' posts, working toward ' + csNum(fl.target) + ' ' + esc(g.kpi.toLowerCase()) + '. Drop any series or add more.</p>'
      + csInheritStrip()
      + '<div class="cs-scaffold">' + rows + '</div>'
      + '<div style="text-align:center;margin-top:14px;"><button class="btn btn-ghost btn-sm" onclick="csAddPlanSeries()">+ Add another series</button></div>'
      + '<div class="cs-flow-foot"><button class="btn btn-outline" onclick="csCampGoTo(1)">← Back</button>'
      + '<button class="btn btn-primary" onclick="csCampGoTo(3)">Looks good →</button></div>';
  }

  function csCampSum(label, val) {
    return '<div style="display:flex;justify-content:space-between;gap:16px;padding:10px 0;border-bottom:1px solid var(--border);font-size:13px;">'
      + '<span style="color:var(--muted);">' + label + '</span><span style="color:var(--text);font-weight:600;text-align:right;">' + val + '</span></div>';
  }
  function csCampStep3() {
    var fl = appState.csCampFlow, g = csGoal(fl.goalId);
    var totalPosts = fl.plan.reduce(function (a, s) { return a + s.posts; }, 0);
    var chans = CS_CHANNELS.filter(function (c) { return fl.channels[c]; });
    var win = (fl.startDate || 'start now') + ' → ' + (fl.endDate || 'open end');
    var targetTxt = csNum(fl.target) + ' ' + esc(g.kpi.toLowerCase());
    return '<div class="cs-step-h">Confirm &amp; launch the campaign</div>'
      + '<p class="cs-step-sub">Maker spins up each series, generates the content, and tracks pace toward your goal.</p>'
      + '<div class="card" style="margin-top:8px;padding:4px 18px;">'
      + csCampSum('Campaign', esc(fl.name))
      + csCampSum('Goal', esc(g.label))
      + csCampSum('Target', targetTxt)
      + csCampSum('Window', esc(win))
      + csCampSum('Plan', fl.plan.length + ' series · ' + totalPosts + ' posts')
      + csCampSum('Channels', chans.length ? esc(chans.join(', ')) : '—')
      + '</div>'
      + '<div class="cs-promise" style="margin-top:18px;"><b>On launch, Maker will:</b><br>'
      + '✦ Create all ' + fl.plan.length + ' series and scaffold every post<br>'
      + '✦ Apply your persona, market intel and brand voice to each piece<br>'
      + '✦ Schedule across the window and flag audience clashes<br>'
      + '✦ Track pace toward ' + targetTxt + ' and warn you the moment you fall behind</div>'
      + '<div class="cs-flow-foot"><button class="btn btn-outline" onclick="csCampGoTo(2)">← Back</button>'
      + '<button class="btn btn-primary" onclick="csCreateCampaign()">Launch campaign →</button></div>';
  }

  function csCampOverlay() {
    var step = appState.csCampFlow.step;
    var body = step === 2 ? csCampStep2() : step === 3 ? csCampStep3() : csCampStep1();
    return '<div class="cs-overlay"><div class="cs-ov-top">'
      + '<div class="cs-ov-brand">Content Engine<em>New campaign</em></div>'
      + '<button class="btn btn-outline btn-sm" onclick="csCampFlowExit()">✕ Exit</button></div>'
      + '<div class="cs-ov-scroll"><div class="cs-ov-inner">' + csCampSyncBar(step) + body + '</div></div></div>';
  }

  /* ---------------- Campaign detail (monitoring — a control loop, not a scoreboard) ---------------- */
  function screenCampaignDetail() {
    var c = csFindCampaign(appState.csActiveCampaign) || CS_CAMPAIGNS[0];
    var onTrack = c.pace >= c.target;
    var planned = c.status === 'planned';
    var paceTxt = planned ? 'Not started yet' : (onTrack ? 'On track' : 'Behind pace');
    var statusCls = planned ? 'planned' : onTrack ? 'ok' : 'behind';

    var seriesInCamp = CS_SERIES.filter(function (s) { return s.campaign === c.name; });
    var seriesRows = seriesInCamp.length ? seriesInCamp.map(function (s) {
      var pct = s.items > 0 ? Math.round((s.done / s.items) * 100) : 0;
      return '<div class="cs-srow" style="cursor:pointer;" onclick="csOpenSeries(\'' + s.id + '\')">'
        + '<div class="cs-srow-main"><div class="cs-srow-title">' + esc(s.name) + '</div>'
        + '<div class="cs-srow-meta"><span class="cs-srow-ch">' + esc(s.pattern) + '</span>' + (s.pf > 0 ? pfChip(s.pf) : '') + '</div></div>'
        + '<div style="display:flex;align-items:center;gap:8px;"><div class="cs-prog-bar" style="width:90px;"><div class="cs-prog-fill" style="width:' + pct + '%"></div></div>'
        + '<span class="cs-prog-num">' + s.done + '/' + s.items + '</span></div>'
        + '<span style="font-size:18px;color:var(--muted);margin-left:4px;">›</span></div>';
    }).join('') : '<div class="cs-pick-empty">No series yet — add the first one to start filling this campaign.</div>';

    var reveal = appState.csCampJustCreated ? '<div class="cs-reveal"><div class="cs-reveal-ic">🚀</div>'
      + '<div class="cs-reveal-main"><div class="cs-reveal-t">Campaign launched — ' + seriesInCamp.length + ' series scaffolded and tracking</div>'
      + '<div class="cs-reveal-s">Maker is generating content and will flag the moment you fall behind pace. Carrying your strategy — nothing re-entered.</div></div>'
      + '<button class="btn btn-outline btn-sm" onclick="csDismissCampReveal()">Got it</button></div>' : '';

    return '<div class="screen"><div class="cs-detail">'
      + '<span class="cs-back" onclick="nav(\'campaigns\')">‹ Campaigns &amp; Series</span>'
      + reveal
      + '<div class="cs-detail-head"><div>'
      + '<h1 class="cs-detail-title">' + esc(c.name) + '</h1>'
      + '<p class="cs-detail-sub">' + esc(c.goal) + ' · ' + esc(c.window) + ' · <span class="cs-status ' + c.status + '" style="display:inline-block;">' + c.status + '</span></p></div>'
      + '<div class="cs-detail-actions"><button class="btn btn-outline btn-sm">Edit campaign</button>'
      + '<button class="btn btn-primary btn-sm" onclick="csNewSeries()">+ Add series</button></div></div>'

      // pace-to-goal hero
      + '<div class="cs-pace-hero">'
      + '<div class="cs-pace-hero-top"><div><div class="cs-kpi-l">' + esc(c.kpiLabel) + ' · pace to goal</div>'
      + '<div class="cs-pace-hero-val">' + csNum(c.kpiNow) + ' <span>/ ' + csNum(c.kpiGoal) + '</span></div></div>'
      + '<div class="cs-pace-hero-status ' + statusCls + '">' + paceTxt + (planned ? '' : ' · ' + c.daysLeft + ' days left') + '</div></div>'
      + '<div class="cs-pace-bar" style="height:9px;"><div class="cs-pace-fill" style="width:' + c.pace + '%;background:' + (onTrack ? 'var(--accent)' : 'var(--warning)') + '"></div>'
      + '<div class="cs-pace-target" style="left:' + c.target + '%"></div></div>'
      + '<div class="cs-pace-hero-foot">' + c.pace + '% of goal reached · target pace marker at ' + c.target + '%' + (onTrack || planned ? '' : ' — Maker suggests adding a series to catch up') + '</div>'
      + '</div>'

      // KPI cards
      + '<div class="cs-kpis">'
      + csKpi('Pieces published', c.published, (c.pieces - c.published) + ' in progress', false)
      + csKpi('Reach', c.reach, planned ? 'Not started' : '▲ this window', false)
      + csKpi('Avg persona fit', c.pfAvg || '—', c.pfAvg ? 'Gate: 65 min' : '—', c.pfAvg && c.pfAvg < 80)
      + csKpi('Series', seriesInCamp.length, 'in this campaign', false)
      + '</div>'

      // guardrails surfaced ON the campaign (the v5 gap we flagged)
      + '<div class="cs-guard">🛡 <b>Guardrails active</b> — persona-fit gate (min 65 to schedule) · frequency cap 2 / channel / day · cannibalization alerts on. <span style="color:var(--primary-hover);cursor:pointer;">Adjust</span></div>'

      + '<div class="label" style="margin:8px 0 10px;">Series in this campaign</div>'
      + '<div class="cs-scaffold">' + seriesRows + '</div>'
      + '</div></div>';
  }

  /* ---------------- window-exposed actions ---------------- */
  function init() {
    if (!appState.csFlow) appState.csFlow = csFreshFlow();
    if (!appState.csCampFlow) appState.csCampFlow = csCampFreshFlow();
    if (!appState.csActiveSeries) appState.csActiveSeries = 's1';
    if (!appState.csActiveCampaign) appState.csActiveCampaign = 'c1';
  }

  window.screenCampaignsHome = function () { return screenCampaignsHome(); };
  window.screenSeriesDetail = function () { return screenSeriesDetail(); };
  window.screenCampaignDetail = function () { return screenCampaignDetail(); };

  window.csOpenSeries = function (id) { appState.csActiveSeries = id; appState.csJustCreated = false; nav('series-detail'); };
  window.csOpenCampaign = function (id) { appState.csActiveCampaign = id; appState.csCampJustCreated = false; nav('campaign-detail'); };
  window.csOpenItem = function (mod) { nav(STUDIO_OF_MOD[mod] || 'studio-text'); };
  window.csDismissReveal = function () { appState.csJustCreated = false; renderContent(); };
  window.csDismissCampReveal = function () { appState.csCampJustCreated = false; renderContent(); };

  window.csNewSeries = function () { appState.csFlow = csFreshFlow(); appState.csFlow.open = true; nav('campaigns'); };
  window.csNewCampaign = function () { appState.csCampFlow = csCampFreshFlow(); appState.csCampFlow.open = true; appState.csCampJustCreated = false; nav('campaigns'); };

  /* campaign brief flow */
  window.csCampFlowExit = function () { appState.csCampFlow.open = false; renderContent(); };
  window.csCampGoTo = function (n) { appState.csCampFlow.step = n; renderContent(); };
  window.csSetCampName = function (v) { appState.csCampFlow.name = v; };       // no re-render: keep focus
  window.csSetCampGoal = function (id) { var fl = appState.csCampFlow; fl.goalId = id; fl.target = csGoal(id).target; renderContent(); };
  window.csSetCampTarget = function (v) { appState.csCampFlow.target = v; };
  window.csSetCampStart = function (d) { appState.csCampFlow.startDate = d; };
  window.csSetCampEnd = function (d) { appState.csCampFlow.endDate = d; };
  window.csToggleCampChannel = function (ch) { appState.csCampFlow.channels[ch] = !appState.csCampFlow.channels[ch]; renderContent(); };
  window.csRemovePlanSeries = function (i) { appState.csCampFlow.plan.splice(i, 1); renderContent(); };
  window.csAddPlanSeries = function () { appState.csCampFlow.plan.push({ name: 'Customer Spotlight Loop', pattern: 'Social Proof Loop', posts: 4, mods: ['image', 'text', 'video'] }); renderContent(); };
  window.csCreateCampaign = function () {
    var fl = appState.csCampFlow, camp = csFindCampaign('c1');
    // Materialize the planned series into the campaign so the detail reflects the brief (dedupe by name).
    fl.plan.forEach(function (p) {
      var exists = CS_SERIES.some(function (s) { return s.name === p.name && s.campaign === camp.name; });
      if (!exists) CS_SERIES.push({ id: 'cs' + (CS_SERIES.length + 1), name: p.name, pattern: p.pattern, items: p.posts, done: 0, pf: 0, status: 'draft', campaign: camp.name });
    });
    fl.open = false; appState.csActiveCampaign = 'c1'; appState.csCampJustCreated = true; nav('campaign-detail');
  };

  window.csFlowExit = function () { appState.csFlow.open = false; renderContent(); };
  window.csFlowGoTo = function (n) { appState.csFlow.step = n; renderContent(); };
  window.csSetIdea = function (v) { appState.csFlow.idea = v; };
  window.csPickPattern = function (id) { appState.csFlow.pattern = id; renderContent(); };
  window.csToggleChannel = function (ch) { appState.csFlow.channels[ch] = !appState.csFlow.channels[ch]; renderContent(); };
  window.csSetName = function (v) { appState.csFlow.name = v; };           // no re-render: keep input focus
  window.csSetDesc = function (v) { appState.csFlow.description = v; };     // no re-render: keep textarea focus
  window.csSetStartMode = function (m) { appState.csFlow.startMode = m; renderContent(); };
  window.csSetStartDate = function (d) { appState.csFlow.startDate = d; };
  window.csSetSpacing = function (s) { appState.csFlow.spacing = s; renderContent(); };
  window.csToggleDesc = function () { appState.csFlow.descOpen = !appState.csFlow.descOpen; renderContent(); };
  window.csRemoveItem = function (i) { appState.csFlow.items.splice(i, 1); renderContent(); };
  window.csRegen = function (i) { renderContent(); };
  window.csAddScaffold = function () {
    var extra = { title: 'Bonus: customer unboxing repost', channel: 'Instagram', mod: 'image', pf: 82, st: 'draft', src: 'new' };
    appState.csFlow.items.push(extra); renderContent();
  };

  /* existing-content picker */
  window.csOpenPicker = function () { appState.csFlow.pickerOpen = true; appState.csFlow.pickerSel = {}; appState.csFlow.pickerFilter = 'all'; renderContent(); };
  window.csClosePicker = function () { appState.csFlow.pickerOpen = false; renderContent(); };
  window.csSetPickerFilter = function (m) { appState.csFlow.pickerFilter = m; renderContent(); };
  window.csTogglePick = function (uid) { var s = appState.csFlow.pickerSel; s[uid] = !s[uid]; renderContent(); };
  window.csConfirmPick = function () {
    var fl = appState.csFlow, sel = fl.pickerSel || {};
    csPooledLibrary().forEach(function (it) {
      if (!sel[it.uid]) return;
      var exists = fl.items.some(function (r) { return r.uid === it.uid; });
      if (!exists) fl.items.push({ uid: it.uid, title: it.title, channel: it.channel, mod: it.mod, pf: it.pf, st: it.status ? String(it.status).toLowerCase() : 'draft', src: 'existing' });
    });
    fl.pickerOpen = false; renderContent();
  };

  window.csCreateSeries = function () {
    appState.csFlow.open = false;
    appState.csActiveSeries = 's1';   // demo: route to the flagship series detail
    appState.csJustCreated = true;
    nav('series-detail');
  };

  return { init: init, screenCampaignsHome: screenCampaignsHome, screenSeriesDetail: screenSeriesDetail, screenCampaignDetail: screenCampaignDetail };
})();
