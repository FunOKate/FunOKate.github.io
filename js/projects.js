(function () {
  var LS_FOLLOW = 'followedProjects';
  var LS_TAGS = 'projectTags';
  var LS_TODO = 'todoLists';

  function getJSON(key, def) {
    try { return JSON.parse(localStorage.getItem(key)) || def; } catch (e) { return def; }
  }
  function setJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function isFollowed(name) {
    return getJSON(LS_FOLLOW, []).some(function (p) { return p.name === name; });
  }
  function toggleFollow(project) {
    var list = getJSON(LS_FOLLOW, []);
    var idx = -1;
    for (var i = 0; i < list.length; i++) { if (list[i].name === project.name) { idx = i; break; } }
    if (idx >= 0) { list.splice(idx, 1); } else { list.push(project); }
    setJSON(LS_FOLLOW, list);
    return idx < 0;
  }

  function getTags(name) {
    return getJSON(LS_TAGS, {})[name] || [];
  }
  function addTag(name, tag) {
    var all = getJSON(LS_TAGS, {});
    if (!all[name]) { all[name] = []; }
    if (all[name].indexOf(tag) < 0) { all[name].push(tag); }
    setJSON(LS_TAGS, all);
  }

  function getTodos(name) {
    return getJSON(LS_TODO, {})[name] || [];
  }
  function addTodo(name, text) {
    var all = getJSON(LS_TODO, {});
    if (!all[name]) { all[name] = []; }
    all[name].push(text);
    setJSON(LS_TODO, all);
  }

  function renderCards() {
    var cards = document.querySelectorAll('.project-card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var name = card.getAttribute('data-name');
      var followBtn = card.querySelector('.icon-follow');
      if (followBtn) {
        var on = isFollowed(name);
        followBtn.classList.toggle('active', on);
        followBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      var tagsWrap = card.querySelector('.project-tags');
      if (tagsWrap) {
        var tags = getTags(name);
        tagsWrap.innerHTML = tags.map(function (t) { return '<span class="tag-pill">#' + t + '</span>'; }).join('');
      }
    }
  }

  function bindHome() {
    var cards = document.querySelectorAll('.project-card');
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        var project = {
          name: card.getAttribute('data-name'),
          desc: card.getAttribute('data-desc'),
          url: card.getAttribute('data-url'),
          date: card.getAttribute('data-date')
        };
        var followBtn = card.querySelector('.icon-follow');
        var tagBtn = card.querySelector('.icon-tag');
        if (followBtn) {
          followBtn.addEventListener('click', function (e) {
            e.preventDefault();
            toggleFollow(project);
            renderCards();
          });
        }
        if (tagBtn) {
          tagBtn.addEventListener('click', function (e) {
            e.preventDefault();
            var tag = window.prompt('輸入標籤關鍵字：');
            if (tag && tag.trim()) { addTag(project.name, tag.trim()); renderCards(); }
          });
        }
      })(cards[i]);
    }
  }

  function renderFollowPage() {
    var wrap = document.getElementById('follow-list');
    if (!wrap) { return; }
    var list = getJSON(LS_FOLLOW, []);
    if (!list.length) {
      wrap.innerHTML = '<p class="follow-empty">尚未跟進任何專案。回到首頁，在專案卡片右上角點 ⭐ 即可加入跟進。</p>';
      return;
    }
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      var todos = getTodos(p.name);
      var items = todos.map(function (t) { return '<li class="todo-item">' + t + '</li>'; }).join('');
      html += '<section class="follow-cat" data-name="' + p.name + '">'
        + '<div class="follow-cat-head">'
        + '<h3 class="follow-cat-name"><a href="' + p.url + '" target="_blank" rel="noopener">' + p.name + '</a></h3>'
        + (p.date ? '<span class="follow-cat-date">' + p.date + '</span>' : '')
        + '</div>'
        + '<button class="todo-add" type="button" data-name="' + p.name + '">＋ 新增待辦</button>'
        + '<ul class="todo-list">' + items + '</ul>'
        + '</section>';
    }
    wrap.innerHTML = html;

    var addBtns = wrap.querySelectorAll('.todo-add');
    for (var j = 0; j < addBtns.length; j++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var name = btn.getAttribute('data-name');
          var text = window.prompt('新增待辦事項：');
          if (text && text.trim()) { addTodo(name, text.trim()); renderFollowPage(); }
        });
      })(addBtns[j]);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderCards();
    bindHome();
    renderFollowPage();
  });
})();
