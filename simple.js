"use strict";
(() => {
  const stages = ['空盘', '第 1 轮', '第 2 轮', '第 3 轮', '第 4 轮', '第 5 轮', '第 6 轮', '第 7 轮'];
  const modes = document.querySelector('.modes');
  const rail = $('cases'), scrub = $('scrub'), rate = $('rate'), picture = $('table');
  const scene = document.querySelector('.stage');
  const recordings = clips.filter(clip => T.shots[clip.id]?.length);
  const frameTotal = recordings.reduce((total, clip) => total + T.shots[clip.id].length, 0);
  $('clipCount').textContent = recordings.length;
  const groups = [recordings, T.sim.map(run => ({
    id: 'sim-' + run.seed, title: '种子 ' + run.seed + ' · 七轮装盘',
    short: '种子 ' + run.seed, run,
    focus: run.rounds.at(-1).slide ? 1 : 6,
    jumps: stages.map((_, i) => i)
  }))];
  const help = [
    '共 ' + frameTotal + ' 张实拍关键帧。拖动逐帧查看，点照片放大。',
    '早期 11 盒仿真。左图俯视，右图侧视，灰色物品只用于避障。'
  ];
  const captions = [
    '实拍时间从首条事件算起，照片之间有跳时。1× 时每张显示 1.5 秒。',
    '每组展示开局及七轮结束画面。图内时钟含轮次切换，动作时间按各轮相加。'
  ];
  const selected = [0, 0];
  let mode = -1, item, frame = 0, timer, notice, currentHash;
  const set = (id, value) => { $(id).textContent = value; };
  const setPlaying = playing => {
    clearInterval(timer);
    timer = null;
    if (playing) {
      timer = setInterval(() => draw(frame + 1), 1500 / Number(rate.value));
    }
    const label = playing ? '暂停回放' : frame === +scrub.max ? '重新播放' : '播放回放';
    $('go').title = label;
    $('go').setAttribute('aria-label', label);
    $('go').querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
  };

  function draw(index) {
    frame = Math.max(0, Math.min(index, +scrub.max));
    let src, label, alt;
    if (mode === 0) {
      const [name, sec, text, camera] = T.shots[item.id][frame];
      src = 'photos/' + name;
      label = text;
      alt = item.title + '，' + camera + '，原始 +' + nice(sec) + ' 秒，' + text;
      set('clock', '原始 +' + nice(sec) + ' s');
      set('simulation', '实拍 · ' + camera);
      set('frameCount', (frame + 1) + ' / ' + (+scrub.max + 1) + ' 帧');
    } else {
      const run = item.run, round = run.rounds[frame - 1];
      src = linkForSim(run.seed, frame);
      label = round ? stages[frame] + ' · ' + round.cells : '空盘开局';
      alt = item.title + '，' + label + '，仿真俯视与侧视';
      set('clock', '累计 ' + nice(round?.elapsed || 0) + ' s');
      set('simulation', '仿真 · 种子 ' + run.seed);
      set('frameCount', '已入盘 ' + (round?.placed || 0) + ' / 11 盒');
      set('setup', guides[frame]);
      set('action', round
        ? '本轮动作 ' + nice(round.t) + ' 秒，托盘累计滑移 ' + nice(round.slide) + ' 毫米。'
        : '11 只常规盒为目标。另有 5 只短厚盒留在原位。');
    }
    $('still').href = src;
    $('still').setAttribute('aria-label', '放大原图，' + alt);
    picture.src = src;
    picture.alt = alt;
    set('now', label);
    scrub.value = frame;
    scrub.setAttribute('aria-valuetext', $('frameCount').textContent + '，' + label + '，' + $('clock').textContent);
    scrub.style.setProperty('--val', (frame / +scrub.max * 100) + '%');
    $('prevFrame').disabled = frame === 0;
    $('nextFrame').disabled = frame === +scrub.max;
    mark($('variants'), item.jumps.indexOf(frame));
    if (!timer || frame === +scrub.max) setPlaying(false);
  }
  const seek = index => {
    setPlaying(false);
    draw(index);
  };
  const focusPlayer = () => {
    if (scene.getBoundingClientRect().top < document.querySelector('header').offsetHeight) {
      scene.scrollIntoView({block: 'start'});
    }
  };
  function choose(kind, index, push = true) {
    const list = groups[kind];
    item = list[index];
    selected[kind] = index;
    currentHash = '#case-' + item.id;
    if (push && location.hash !== currentHash) history.pushState(null, '', currentHash);
    clearTimeout(notice);
    set('copied', '');
    if (mode !== kind) {
      mode = kind;
      scene.classList.toggle('is-sim', !!mode);
      rail.classList.toggle('live', !mode);
      mark(modes, mode);
      set('modeHelp', help[mode]);
      buttons(rail, list.map((c, i) => {
        const note = mode ? nice(c.run.duration_s) + ' 秒' : c.stamp;
        return '<span class="idx">' + pad(i + 1) + '</span><span>' + c.short + '<small>' +
          note + '</small></span><svg class="ico" aria-hidden="true"><use href="#chev"/></svg>';
      }), i => choose(kind, i), index);
    }
    mark(rail, index);
    set('legend', item.id === 'paired'
      ? '任务启动约 72 秒后触发保护，距本段首条事件约 46 秒。1× 时每张显示 1.5 秒。'
      : captions[mode]);
    const rows = T.shots[item.id];
    scrub.max = mode ? item.run.rounds.length : rows.length - 1;
    scrub.setAttribute('aria-label', mode ? '仿真轮次' : '实拍帧进度');
    $('dots').innerHTML = '<i style="left:' + 100 * item.focus / +scrub.max + '%"></i>';
    set('sceneName', item.title);
    set('number', mode ? '仿真　' + pad(index + 1) + ' / ' + pad(list.length)
                       : item.no + '　·　' + item.stamp);
    set('setupLabel', mode ? '本轮观察' : '看哪里');
    set('actionLabel', mode ? '动作与滑移' : '本轮记录');
    if (mode) {
      const run = item.run;
      set('tip', '终态最大侧偏 ' + nice(run.max_side_mm) + ' 毫米，前后最大偏差 ' +
        nice(run.max_depth_error_mm) + ' 毫米。' +
        (run.rounds.at(-1).slide ? '首轮托盘滑移，之后未再增大。' : '仿真结果只覆盖当前工位。'));
    } else {
      set('setup', item.intro);
      set('action', item.desc);
      set('tip', item.tip);
    }
    buttons($('variants'), mode ? stages : item.jumps.map(j => rows[j][2]), i => {
      seek(item.jumps[i]);
      focusPlayer();
    });
    seek(0);
  }

  function fromHash() {
    for (const [kind, list] of groups.entries()) {
      const index = list.findIndex(it => '#case-' + it.id === location.hash);
      if (index >= 0) {
        choose(kind, index, false);
        $('workbench').scrollIntoView({block: 'start'});
        return;
      }
    }
    if (!item || !location.hash) choose(0, 0, false);
  }
  modes.querySelectorAll('button').forEach((button, i) => {
    button.onclick = () => choose(i, selected[i]);
  });
  $('go').onclick = () => {
    if (!timer && frame === +scrub.max) seek(0);
    setPlaying(!timer);
  };
  $('rewind').onclick = () => seek(0);
  $('prevFrame').onclick = () => seek(frame - 1);
  $('nextFrame').onclick = () => seek(frame + 1);
  scrub.oninput = () => seek(+scrub.value);
  rate.onchange = () => { if (timer) setPlaying(true); };
  $('still').onclick = () => setPlaying(false);
  $('focus').onclick = () => {
    seek(item.focus);
    focusPlayer();
  };
  $('next').onclick = () => {
    choose(mode, (selected[mode] + 1) % groups[mode].length);
    $('workbench').scrollIntoView({block: 'start'});
  };
  $('conditions').onclick = () => {
    $('limits').hidden = !$('limits').hidden;
    $('conditions').setAttribute('aria-expanded', String(!$('limits').hidden));
  };
  $('copy').onclick = async () => {
    const target = new URL(currentHash, location.href);
    let copied = false;
    try {
      await navigator.clipboard.writeText(target.href);
      copied = true;
    } catch {
      const field = document.createElement('textarea');
      field.value = target.href;
      field.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.append(field);
      field.select();
      try { copied = document.execCommand('copy'); } catch {}
      field.remove();
      $('copy').focus({preventScroll: true});
    }
    if (target.hash !== currentHash) return;
    set('copied', copied ? '已复制本例链接' : target.href);
    $('copied').classList.toggle('manual', !copied);
    clearTimeout(notice);
    if (copied) notice = setTimeout(() => set('copied', ''), 2300);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPlaying(false); });
  window.addEventListener('hashchange', fromHash);
  document.querySelectorAll('.followup a').forEach(link => {
    if (!recordings.some(c => link.hash === '#case-' + c.id)) link.hidden = true;
    link.addEventListener('click', e => {
      if (location.hash === link.hash) {
        e.preventDefault();
        fromHash();
      }
    });
  });
  fromHash();
})();
