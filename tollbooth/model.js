/* The Tollbooth — story model.
 * Pure data + pure functions. No DOM, no globals, no storage.
 * A flag is set by exactly one choice, in exactly one gate (test.js asserts it).
 * Everything the receipt prints is derived from the flags, never typed by hand.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TOLLBOOTH = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var START = {
    kicker: 'A story that ends seven ways',
    title: 'The Tollbooth',
    body: ['A river. A fog. A toll that takes one true sentence.', 'What you pay decides what the far bank will show you.'],
    cta: 'Walk up to the booth'
  };

  var GATES = [
    {
      id: 'booth',
      kicker: 'The toll',
      body: [
        '"Crossing costs a coin," says the tollkeeper.',
        'You pat your pockets. Empty.',
        '"No coin tonight, then. Tonight the toll is a sentence. One true sentence and the ferry takes you across." She waits. The fog waits. The city on the far bank burns its small lights.'
      ],
      prompt: 'What do you pay with?',
      choices: [
        {
          id: 'truth',
          label: 'The truth',
          sets: { paid: 'truth' },
          scene: [
            '"I left someone behind," you say, "and I am not going back for them."',
            'The sentence hangs in the air between you, heavier than any coin. The tollkeeper nods slowly. "That one pays twice." She lifts the chain.'
          ]
        },
        {
          id: 'lie',
          label: 'A lie',
          sets: { paid: 'lie' },
          scene: [
            '"I\'m going home," you say. It is a good sentence: round, warm, easy.',
            'The tollkeeper does not blink. "Home," she says, tasting it. "That one is expensive." She lifts the chain anyway, and steps back to let you pass.'
          ]
        },
        {
          id: 'silence',
          label: 'Say nothing',
          ghost: true,
          sets: { paid: 'silence' },
          scene: [
            'You say nothing.',
            'The silence stretches long enough to embarrass a lesser toll. The tollkeeper watches you, and something in her face shifts, like a window opening.',
            '"Ah," she says, softly. "You came to listen." She lifts the chain and does not ask again.'
          ]
        }
      ]
    },
    {
      id: 'ferry',
      kicker: 'The water',
      body: [
        'The ferry is a flat thing with a rope for a rail. The fog stands on the river like a held breath.',
        'The tollkeeper holds out her hand, then stops, and looks at you as if the crossing has not started yet.'
      ],
      prompt: 'The boat is waiting. What do you do before you board?',
      choices: [
        {
          id: 'board',
          label: 'Board and say nothing more',
          sets: {},
          scene: [
            'You step on. The rope is cold and honest. The bank slides away without a sound.'
          ]
        },
        {
          id: 'ask',
          label: 'Ask her name',
          requires: [{ flag: 'paid', is: ['truth', 'silence'] }],
          sets: { name: 'known' },
          scene: [
            '"What are you called?" you ask.',
            'She looks surprised, and then not surprised at all. She tells you, and the word fits her the way a coat fits a body that has worn it for years. "Nobody asks," she says. "They pay and they look at the city."'
          ]
        },
        {
          id: 'receipt',
          label: 'Take the receipt she is holding',
          requires: [{ flag: 'paid', is: ['lie'] }],
          sets: { receipt: 'read' },
          scene: [
            'She is holding a slip of paper out to you. You did not see her write it.',
            'It says what you owe, in your own handwriting, in a column with no bottom. "Keep it dry," she says. "The river reads it either way."'
          ]
        }
      ]
    },
    {
      id: 'far_bank',
      kicker: 'The far bank',
      body: [
        'The ferry touches stone. The city is louder up close: amber windows, thin towers, a child arguing with a cat.',
        'Behind you the tollkeeper is already turning back to the booth. In front of you the street starts.'
      ],
      prompt: 'The crossing is done. What now?',
      choices: [
        {
          id: 'enter',
          label: 'Walk into the city',
          sets: { shore: 'entered' },
          scene: ['You walk in.']
        },
        {
          id: 'wait',
          label: 'Sit on the bank and wait for the light',
          requires: [{ flag: 'name', is: ['known'] }],
          sets: { shore: 'waited' },
          scene: ['You sit down on the cold stone, and you stay.']
        },
        {
          id: 'settle',
          label: 'Pay the debt, here, on the wrong bank',
          requires: [{ flag: 'receipt', is: ['read'] }],
          sets: { shore: 'settled' },
          scene: ['You take the slip of paper out and read it out loud, all of it, to the river.']
        }
      ]
    }
  ];

  var ENDINGS = [
    {
      id: 'cleared',
      prose: { paid: ['lie'] },
      title: 'The Receipt Cleared',
      requires: [{ flag: 'shore', is: ['settled'] }],
      claims: ['paid=lie', 'receipt=read', 'shore=settled'],
      body: [
        'You read the column to the bottom. It has one entry, repeated: the word home, every time you said it and did not mean it.',
        'The river takes the paper the way it takes everything: without argument. When the last line is gone the fog stands up off the water, and the tollkeeper is standing beside you with the chain over her shoulder, done for the night.',
        '"Nobody pays on this side," she says. "That is what makes it a payment."',
        'The city is still there in the morning. You go in owing nothing, which is a different way of being empty than the one you arrived with.'
      ]
    },
    {
      id: 'kept',
      prose: { paid: ['truth', 'silence'] },
      title: 'The Name Kept',
      requires: [{ flag: 'shore', is: ['waited'] }, { flag: 'name', is: ['known'] }],
      claims: ['name=known', 'shore=waited'],
      body: [
        'You wait on the bank until the fog thins enough to see the far shore.',
        'At first light the tollkeeper comes out with two cups and sits down next to you, and neither of you says anything worth writing down. You learn what she does at the end of a night. You learn that a toll that has been paid twice still only needs paying once.',
        'The city goes on being loud without you for an hour. Then you walk in, late, with a name in your mouth and someone who will notice if you come back.',
        'The crossing cost whatever you had. Staying cost the morning.'
      ]
    },
    {
      id: 'door',
      prose: { paid: ['truth'] },
      title: 'The Door With Your Name',
      requires: [{ flag: 'shore', is: ['entered'] }, { flag: 'name', is: ['known'] }, { flag: 'paid', is: ['truth'] }],
      claims: ['paid=truth', 'name=known', 'shore=entered'],
      body: [
        'You walk in with a name that is not yours, and the city keeps it for you.',
        'Every third door has a brass plate. Most are blank. One is not, and you would have walked past it a hundred times if you had not stopped to ask a woman what she was called.',
        'You do not go in tonight. Knowing the door is there is the whole of tonight.',
        'The sentence you paid with is still on the far bank, small and honest, keeping the place you ran from. It will keep it as long as you do not lie about it out loud.'
      ]
    },
    {
      id: 'two',
      prose: { paid: ['silence'] },
      title: 'Two Silences',
      requires: [{ flag: 'shore', is: ['entered'] }, { flag: 'name', is: ['known'] }, { flag: 'paid', is: ['silence'] }],
      claims: ['paid=silence', 'name=known', 'shore=entered'],
      body: [
        'You walk in carrying her name and saying nothing, and the city makes room the way it makes room for weather.',
        'In the second street a woman is humming a song she thinks nobody knows. You know it. You heard it across the water, in a voice that had stopped needing to be paid.',
        'You do not tell her. You go past, and the two silences hold: hers, and the one you paid with.',
        'Some tolls are paid twice and never collected.'
      ]
    },
    {
      id: 'other',
      prose: { paid: ['truth'] },
      title: 'The Other Side',
      requires: [{ flag: 'shore', is: ['entered'] }, { flag: 'paid', is: ['truth'] }, { flag: 'name', not: 'known' }],
      claims: ['paid=truth', 'shore=entered'],
      body: [
        'Mid-river the sentence lifts off you like mist and settles on the bank you left. You watch it stay there: small, honest, keeping the place you ran from.',
        'The far bank receives you. The city is louder up close, warmer, full of people who have not met you yet.',
        'You walk in with empty pockets and a clear chest. The toll is paid. Your sentence is already becoming somebody else\'s story. That was the whole price.'
      ]
    },
    {
      id: 'debt',
      prose: { paid: ['lie'] },
      title: 'The Collected Debt',
      requires: [{ flag: 'shore', is: ['entered'] }, { flag: 'paid', is: ['lie'] }],
      claims: ['paid=lie', 'shore=entered'],
      body: [
        'Mid-river the sentence stirs. It grows mist-teeth and whispers your own voice back at you: home, home, home, until the word means nothing, then everything you do not have.',
        'You reach the far bank shaking. The city is there, every lamp lit, every door warm. And every door opens onto rooms that are not yours.',
        'Behind you, across the fog, the tollkeeper\'s voice, patient as weather: "Still unpaid. Come back when you have the true one."',
        'That is the thing about lying to a river: it keeps the receipt.'
      ]
    },
    {
      id: 'still',
      prose: { paid: ['silence'] },
      title: 'The Still Crossing',
      requires: [{ flag: 'shore', is: ['entered'] }, { flag: 'paid', is: ['silence'] }, { flag: 'name', not: 'known' }],
      claims: ['paid=silence', 'shore=entered'],
      body: [
        'The crossing is the stillest thing you have ever done. No splash, no word. The river carries you the way a held breath carries a note.',
        'On the far bank the city does not glow: it sings. Faint, off-key, alive. You hear it because you finally stopped talking long enough.',
        'You walk in and nobody notices, which is the point. A child argues with a cat. A woman hums a song she thinks nobody knows.',
        'Some tolls are paid by never being paid.'
      ]
    }
  ];

  function matches(flags, conds) {
    if (!conds) return true;
    for (var i = 0; i < conds.length; i++) {
      var c = conds[i];
      if (c.not !== undefined) {
        if (flags[c.flag] === c.not) return false;
      } else if (c.is.indexOf(flags[c.flag]) === -1) return false;
    }
    return true;
  }

  /* The condition as the receipt prints it: paid\u2209{truth,silence}, receipt\u2209{read} */
  function conditionText(conds) {
    if (!conds || !conds.length) return '';
    return conds.map(function (c) {
      if (c.not !== undefined) return c.flag + '=' + c.not;
      if (c.is.length === 1) return c.flag + '\u2260' + c.is[0];
      return c.flag + '\u2209{' + c.is.join(',') + '}';
    }).join(' & ');
  }

  function gateById(id) {
    for (var i = 0; i < GATES.length; i++) if (GATES[i].id === id) return GATES[i];
    return null;
  }

  /* What the gate shows given the flags: open choices and the rest with the reason they died. */
  function visible(gateId, flags) {
    var gate = gateById(gateId);
    var open = [], closed = [];
    gate.choices.forEach(function (c) {
      if (matches(flags, c.requires)) open.push(c);
      else closed.push({ choice: c, reason: conditionText(c.requires) });
    });
    return { gate: gate, open: open, closed: closed };
  }

  function apply(flags, choice) {
    var next = {};
    for (var k in flags) if (Object.prototype.hasOwnProperty.call(flags, k)) next[k] = flags[k];
    for (var s in choice.sets) if (Object.prototype.hasOwnProperty.call(choice.sets, s)) next[s] = choice.sets[s];
    return next;
  }

  function endingFor(flags) {
    for (var i = 0; i < ENDINGS.length; i++) if (matches(flags, ENDINGS[i].requires)) return ENDINGS[i];
    return null;
  }

  function flagLine(flags) {
    var keys = Object.keys(flags).sort();
    return keys.map(function (k) { return k + '=' + flags[k]; }).join(' ');
  }

  /* The receipt: every character of it is computed from the flags and from the path taken. */
  function gateOfChoice(choiceId) {
    for (var i = 0; i < GATES.length; i++) {
      for (var j = 0; j < GATES[i].choices.length; j++) {
        if (GATES[i].choices[j].id === choiceId) return GATES[i].id;
      }
    }
    return null;
  }

  function receipt(flags, takenIds) {
    var lines = [];
    lines.push('route    ' + takenIds.join(' \u2192 '));
    lines.push('flags    ' + flagLine(flags));
    GATES.forEach(function (g) {
      var here = takenIds.filter(function (id) { return gateOfChoice(id) === g.id; });
      var v = visible(g.id, flags);
      var parts = [];
      parts.push('1/' + g.choices.length + (here.length ? ' taken (' + here[0] + ')' : ' taken 0'));
      var passed = v.open.filter(function (c) { return here.indexOf(c.id) === -1; })
        .map(function (c) { return c.id; });
      parts.push(passed.length + ' passed' + (passed.length ? ' (' + passed.join(', ') + ')' : ''));
      parts.push(v.closed.length + ' closed' + (v.closed.length
        ? ' (' + v.closed.map(function (x) { return x.choice.id + ': ' + x.reason; }).join(', ') + ')'
        : ''));
      lines.push((g.id + '         ').slice(0, 9) + parts.join(' \u00b7 '));
    });
    return { lines: lines, text: lines.join('\n') };
  }

  /* Enumerate every path: booth choice -> ferry choice -> far_bank choice, then the ending. */
  function paths() {
    var out = [];
    GATES[0].choices.forEach(function (a) {
      var f1 = apply({}, a);
      visible('ferry', f1).open.forEach(function (b) {
        var f2 = apply(f1, b);
        visible('far_bank', f2).open.forEach(function (c) {
          var f3 = apply(f2, c);
          var ids = [a.id, b.id, c.id];
          out.push({ taken: ids, flags: f3, ending: endingFor(f3), receipt: receipt(f3, ids) });
        });
      });
    });
    return out;
  }

  return {
    START: START, GATES: GATES, ENDINGS: ENDINGS,
    gateById: gateById, visible: visible, apply: apply, endingFor: endingFor,
    receipt: receipt, paths: paths, matches: matches
  };
}));
