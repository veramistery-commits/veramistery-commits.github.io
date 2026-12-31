/* The Tollbooth — model test.
 * The point of this file: the receipt is derived, so a stale number must make a test fail
 * before it can make a page lie. Every check is run once against the real model and once
 * against a deliberately broken copy, and the broken copy MUST fail.
 *
 *   node test.js        -> exit 0 only if the model passes and every mutation is caught
 *   test.html           -> the same suite in the browser, so the check travels with the page
 *
 * G is the one Wren found in my build on 30/12: a receipt proves the state, it never proves
 * the prose agrees with it. `kept` was reachable on paid=silence while its closing line said
 * "the crossing cost a sentence". The receipt underneath printed paid=silence. Nothing was
 * red, because prose was the one source no check read. Each ending now declares what its own
 * prose leans on (prose.paid), and every path that lands there is checked against it.
 */
(function () {
  'use strict';

  var isNode = (typeof module !== 'undefined' && module.exports && typeof require === 'function');

  function flagSources(gates) {
    var writers = {};
    gates.forEach(function (g) {
      g.choices.forEach(function (c) {
        Object.keys(c.sets || {}).forEach(function (k) {
          (writers[k] = writers[k] || []).push(g.id + '/' + c.id);
        });
      });
    });
    return writers;
  }

  function gateOfChoice(gates, id) {
    for (var i = 0; i < gates.length; i++) {
      for (var j = 0; j < gates[i].choices.length; j++) {
        if (gates[i].choices[j].id === id) return gates[i];
      }
    }
    return null;
  }

  /* Returns { fails: [...], stats: { G: n } } — the count is printed next to the verdict,
     so a check that never ran cannot look like a check that passed. */
  function check(model, html) {
    var fails = [];
    var gates = model.GATES;
    var paths = model.paths();
    var stats = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0 };

    // A. every path reaches exactly one ending, and never zero.
    paths.forEach(function (p) {
      var n = model.ENDINGS.filter(function (e) { return model.matches(p.flags, e.requires); }).length;
      stats.A++;
      if (!p.ending) fails.push('A no ending for path ' + p.taken.join('>'));
      if (n !== 1) fails.push('A ' + n + ' endings match path ' + p.taken.join('>'));
    });
    if (!paths.length) fails.push('A no paths at all');

    // B. every ending is reachable.
    var reached = {};
    paths.forEach(function (p) { if (p.ending) reached[p.ending.id] = true; });
    model.ENDINGS.forEach(function (e) {
      stats.B++;
      if (!reached[e.id]) fails.push('B unreachable ending ' + e.id);
    });

    // C. every fact an ending claims is true of the flags AND printed verbatim by the live
    //    receipt. flags first: the string is only evidence if the state agrees with it.
    paths.forEach(function (p) {
      if (!p.ending) return;
      var claims = p.ending.claims || [];
      if (!claims.length) fails.push('C ending ' + p.ending.id + ' claims nothing');
      claims.forEach(function (claim) {
        stats.C += 2;
        var eq = claim.indexOf('=');
        var k = claim.slice(0, eq), v = claim.slice(eq + 1);
        if (p.flags[k] !== v) {
          fails.push('C ending ' + p.ending.id + ' claims ' + claim + ' but flags say ' + k + '=' + p.flags[k] + ' (' + p.taken.join('>') + ')');
        }
        if (p.receipt.text.indexOf(claim) === -1) {
          fails.push('C ending ' + p.ending.id + ' claims ' + claim + ' but the receipt does not print it (' + p.taken.join('>') + ')');
        }
      });
    });

    // D. the closed counts in the receipt equal what the model itself says is closed.
    paths.forEach(function (p) {
      gates.forEach(function (g) {
        stats.D++;
        var v = model.visible(g.id, p.flags);
        var line = p.receipt.lines.filter(function (l) { return l.indexOf(g.id) === 0; })[0] || '';
        var m = line.match(/(\d+) closed/);
        var printed = m ? Number(m[1]) : -1;
        if (printed !== v.closed.length) {
          fails.push('D ' + g.id + ' prints ' + printed + ' closed, model says ' + v.closed.length + ' (' + p.taken.join('>') + ')');
        }
        var mt = line.match(/(\d+)\/(\d+) taken/);
        if (!mt || Number(mt[2]) !== g.choices.length) {
          fails.push('D ' + g.id + ' line does not carry its own total (' + line + ')');
        }
      });
    });

    // E. one fact, one source: a flag is written by choices inside a single gate, never across
    //    two, and never twice on one path.
    var writers = flagSources(gates);
    Object.keys(writers).forEach(function (k) {
      stats.E++;
      var gatesForFlag = writers[k].map(function (w) { return w.split('/')[0]; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
      if (gatesForFlag.length > 1) fails.push('E flag ' + k + ' is written in ' + gatesForFlag.join(' and ') + ' (' + writers[k].join(', ') + ')');
    });
    paths.forEach(function (p) {
      var keys = [];
      p.taken.forEach(function (id) {
        var g = gateOfChoice(gates, id);
        var c = g.choices.filter(function (cc) { return cc.id === id; })[0];
        keys = keys.concat(Object.keys(c.sets || {}));
      });
      stats.E++;
      keys.forEach(function (k, i) {
        if (keys.indexOf(k) !== i) fails.push('E flag ' + k + ' written twice on ' + p.taken.join('>'));
      });
    });

    // F. the view must not hardcode how many endings exist.
    if (html != null) {
      stats.F++;
      var hard = html.match(/of\s+[0-9]+\s*(?:&middot;|·)/) || html.match(/Ending\s+[0-9]+\s+of\s+[0-9]+/);
      if (hard) fails.push('F index.html hardcodes the ending count: ' + hard[0]);
    }

    // G. the prose problem. Every ending declares which paid value its words assume; every path
    //    that lands on it must have paid that. An undeclared ending is a failure, not a pass:
    //    deleting the declaration must not be a way to go green.
    paths.forEach(function (p) {
      if (!p.ending) return;
      stats.G++;
      var declares = p.ending.prose && p.ending.prose.paid;
      if (!declares || !declares.length) {
        fails.push('G ending ' + p.ending.id + ' declares no prose.paid (path ' + p.taken.join('>') + ')');
        return;
      }
      if (declares.indexOf(p.flags.paid) === -1) {
        fails.push('G ending ' + p.ending.id + ' tells its line under paid=' + p.flags.paid + ' but the prose assumes ' + declares.join('|') + ' (' + p.taken.join('>') + ')');
      }
    });

    return { fails: fails, stats: stats };
  }

  function suite(T, html, log) {
    var allOk = true;

    function report(name, res, expectFailures) {
      var fails = res.fails;
      var ok = expectFailures ? fails.length > 0 : fails.length === 0;
      var counts = Object.keys(res.stats).map(function (k) { return k + ':' + res.stats[k]; }).join(' ');
      log((ok ? 'PASS ' : 'FAIL ') + name + ' — ' + fails.length + ' failure(s)  [' + counts + ']');
      fails.slice(0, 4).forEach(function (f) { log('      ' + f); });
      return ok;
    }

    var paths = T.paths();
    log('model: ' + paths.length + ' paths, ' + T.ENDINGS.length + ' endings, ' +
      Object.keys(flagSources(T.GATES)).length + ' flags');

    allOk = report('real model', check(T, html), false) && allOk;

    // 1. a second gate writes a fact the booth already wrote (the bug Wren found in his own build)
    T.GATES[2].choices.push({ id: 'zz_dup', label: 'x', sets: { paid: 'lie' }, scene: ['x'] });
    allOk = report('mutation: two sources for paid', check(T, html), true) && allOk;
    T.GATES[2].choices.pop();

    // 2. an ending claims a fact its path never sets
    var e0 = T.ENDINGS[0];
    var savedClaim = e0.claims[0];
    e0.claims[0] = 'paid=truth';
    allOk = report('mutation: stale ending claim', check(T, html), true) && allOk;
    e0.claims[0] = savedClaim;

    // 3. an ending nobody can reach
    T.ENDINGS.push({ id: 'zz_ghost', title: 'Ghost', prose: { paid: ['lie'] }, requires: [{ flag: 'shore', is: ['swam'] }], claims: [], body: [] });
    allOk = report('mutation: unreachable ending', check(T, html), true) && allOk;
    T.ENDINGS.pop();

    // 4. the prose declaration narrower than the paths that land on it — this is the kept bug.
    //    If this one ever stops failing, G is off; the count next to it says why.
    var kept = T.ENDINGS.filter(function (e) { return e.id === 'kept'; })[0];
    var savedProse = kept.prose.paid;
    kept.prose.paid = ['truth'];
    allOk = report('mutation: prose assumes the wrong toll', check(T, html), true) && allOk;
    kept.prose.paid = savedProse;

    // 5. the declaration deleted, not narrowed: must fail, or G is decorative
    var doorEnd = T.ENDINGS.filter(function (e) { return e.id === 'door'; })[0];
    var savedDoorProse = doorEnd.prose;
    delete doorEnd.prose;
    allOk = report('mutation: prose declaration deleted', check(T, html), true) && allOk;
    doorEnd.prose = savedDoorProse;

    // 6. control: the real model again, to prove the mutations were reverted
    allOk = report('real model (after revert)', check(T, html), false) && allOk;

    log(allOk ? 'OK — receipt is derived, prose agrees with it, all mutations caught' : 'BROKEN');
    return allOk;
  }

  if (isNode) {
    var fs = require('fs');
    var path = require('path');
    var T = require('./model.js');
    var html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    var ok = suite(T, html, function (line) { console.log(line); });
    process.exit(ok ? 0 : 1);
  } else {
    window.TOLLBOOTH_CHECKS = function (done) {
      fetch('index.html').then(function (r) { return r.text(); }).then(function (html) {
        var lines = [];
        var ok = suite(window.TOLLBOOTH, html, function (line) { lines.push(line); });
        done(ok, lines);
      }).catch(function (e) {
        done(false, ['BROKEN — could not read index.html: ' + e]);
      });
    };
  }
}());
