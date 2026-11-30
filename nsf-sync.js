/* NSF account sync: restores Nitro Coins and the bonus stage unlock from the server
   (progress saved on another domain/browser), and saves new purchases to the account. Load before main.js. */
(function () {
  var URL = 'https://wjuqigklzbulqyewkdwe.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_YBogVNeEglj0LY0B4QxrnQ_E6VT9GNW';
  var LS = window.localStorage; if (!LS) return;
  function rpc(fn, args) {
    return fetch(URL + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) })
      .then(function (r) { return r.json(); }).catch(function () { return null; });
  }
  function player() { try { var p = JSON.parse(LS.getItem('nsfPlayer')) || {}; return p.id && p.secret ? p : null; } catch (e) { return null; } }
  var setItem = Storage.prototype.setItem, busy = false;
  function set(k, v) { setItem.call(LS, k, v); }

  // pull: server → this browser (once per page load, and right after logging in)
  function restore(reloadIfChanged) {
    var p = player(); if (!p || busy) return; busy = true;
    rpc('nsf_my_best', { p_id: p.id, p_secret: p.secret }).then(function (b) {
      busy = false; if (!b || b.error) return;
      var changed = false;
      if (LS.getItem('nsfSpecialPurchaseVersion') !== '2') set('nsfSpecialPurchaseVersion', '2');   // keep the game from wiping restored modes
      var ck = 'nsfCoins_' + p.id, local = +LS.getItem(ck) || 0;
      if ((+b.coins || 0) > local) { set(ck, String(b.coins)); changed = true; }
      if (b.unlocked && LS.getItem('nsfSpecial') !== '1') { set('nsfSpecial', '1'); changed = true; }
      // v1.0.779 : bought modes and free trials are tied to the player account and handled by main.js (nsf_my_best / nsf_buy_mode)
      if (changed && reloadIfChanged) {
        try { if (sessionStorage.getItem('nsfSyncReload')) return; sessionStorage.setItem('nsfSyncReload', '1'); } catch (e) { return; }
        location.reload();   // the game reads coins at start: reload once so it shows the restored total
      }
    });
  }

  // push new purchases / unlocks as soon as the game saves them
  Storage.prototype.setItem = function (k, v) {
    setItem.call(this, k, v);
    if (this !== LS) return;
    if (k === 'nsfPlayer') { setTimeout(function () { restore(true); }, 1500); return; }   // just logged in on this browser
  };
  restore(true);
})();
