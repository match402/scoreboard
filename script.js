// ===== STATE =====
const state = {
    teams: [],
    history: {},
    pendingTeams: null
};

// ===== UTILITIES =====
const sleep = ms => new Promise(r => setTimeout(r, ms));

let _stepResolve = null;
function advanceStep() {
    if (_stepResolve) {
        _stepResolve(); _stepResolve = null;
        const btn = document.getElementById('stepBtn');
        if (btn) btn.style.display = 'none';
    }
}
function waitForStep() {
    const btn = document.getElementById('stepBtn');
    if (btn) btn.style.display = 'inline-block';
    return new Promise(r => { _stepResolve = r; });
}

function toFW(n) {
    return String(n).replace(/[0-9]/g, c => String.fromCharCode(c.charCodeAt(0) + 0xFEE0));
}

function fmt(val) {
    if (val === null) return 'x';
    if (val === undefined || val === '') return '';
    const n = Number(val);
    if (isNaN(n)) return String(val);
    return n < 10 ? toFW(n) : String(n);
}

function padName4(name) {
    const chars = Array.from(name).slice(0, CONFIG.MAX_TEAM_NAME_LEN);
    const justify = chars.length === 1 ? 'center' : 'space-between';
    return '<span class="name-flex" style="justify-content:' + justify + '">' +
        chars.map(function(c) { return '<span>' + c + '</span>'; }).join('') +
        '</span>';
}

// ===== SIMULATION =====
function calcProb(diff) {
    return Math.min((CONFIG.CALC_PROB_BASE - diff) / 100, CONFIG.CALC_PROB_MAX);
}

function makeRoller(prob0) {
    const q = 1 - prob0;
    const t = [
        prob0,
        prob0 + q * 0.166 / 0.29,
        prob0 + q * (0.166 + 0.078) / 0.29,
        prob0 + q * (0.166 + 0.078 + 0.0255) / 0.29,
        prob0 + q * (0.166 + 0.078 + 0.0255 + 0.0125) / 0.29,
    ];
    function roll() {
        const r = Math.random();
        for (let i = 0; i < t.length; i++) if (r < t[i]) return i;
        return 5;
    }
    return function() {
        let s = roll();
        if (s === 5) { let e; do { e = roll(); s += e; } while (e === 5); }
        return s;
    };
}

function rollTie() {
    function base() {
        const r = Math.random();
        if (r < 0.30) return 0;
        if (r < 0.55) return 1;
        if (r < 0.75) return 2;
        if (r < 0.88) return 3;
        if (r < 0.97) return 4;
        return 5;
    }
    let s = base();
    if (s === 5) { let e; do { e = base(); s += e; } while (e === 5); }
    return s;
}

function simulate(t1, t2, matchIndex, allowTie) {
    let senkou, koukou, ts, tk;
    if (matchIndex % 2 === 0) {
        senkou = t1; koukou = t2;
        ts = t1.attack - t2.pitcher;
        tk = t2.attack - t1.pitcher;
    } else {
        senkou = t2; koukou = t1;
        ts = t2.attack - t1.pitcher;
        tk = t1.attack - t2.pitcher;
    }

    const rollS = makeRoller(calcProb(ts));
    const rollK = makeRoller(calcProb(tk));

    const sS = [], sK = [];
    let sumS = 0, sumK = 0, sayonara = false;

    for (let j = 0; j < 9; j++) {
        const v = rollS();
        sS.push(v); sumS += v;
    }

    for (let j = 0; j < 9; j++) {
        const v = rollK();
        if (j === 8 && sumK > sumS) {
            sayonara = true;
            sK.push(null);
            break;
        }
        const vActual = (j === 8 && sumK + v > sumS) ? (sumS + 1 - sumK) : v;
        sK.push(vActual); sumK += vActual;
    }

    if (!allowTie) {
        while (sumS === sumK) {
            const es = rollTie(), ek = rollTie();
            sS.push(es); sumS += es;
            const ekActual = (sumK + ek > sumS) ? (sumS - sumK + 1) : ek;
            sK.push(ekActual); sumK += ekActual;
        }
    }

    return { senkou: senkou, koukou: koukou, sS: sS, sK: sK, sumS: sumS, sumK: sumK, sayonara: sayonara };
}

// ===== SCREEN MANAGEMENT =====
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(function(s) { s.style.display = 'none'; });
    document.getElementById(id).style.display = 'block';
}

// ===== SCREEN 1: TEAM SETUP =====

function loadBulk() {
    const raw = document.getElementById('bulkInput').value.trim();
    if (!raw) return;

    const teams = [];
    const errors = [];
    raw.split('\n').forEach(function(line, idx) {
        line = line.trim();
        if (!line) return;
        const parts = line.split(/[\s　\t]+/);
        if (parts.length < 3) { errors.push((idx + 1) + '行目: カラム不足'); return; }
        const name = parts[0];
        const pitcher = parseFloat(parts[1]);
        const attack = parseFloat(parts[2]);
        if (!name || isNaN(pitcher) || isNaN(attack)) {
            errors.push((idx + 1) + '行目: 数値が読めません');
            return;
        }
        teams.push({ name: name, pitcher: pitcher, attack: attack });
    });

    if (errors.length) { alert('エラー:\n' + errors.join('\n')); return; }
    if (teams.length < 2) { alert('2チーム以上必要です'); return; }

    applyTeams(teams);
}

function generateTeamInputs() {
    const n = parseInt(document.getElementById('teamCountInput').value);
    if (!n || n < 2) return;
    const div = document.getElementById('teamInputFields');
    div.innerHTML = Array.from({ length: n }, function(_, i) {
        return '<div class="team-row">' +
            '<span class="row-num">' + (i + 1) + '.</span>' +
            '<input type="text" placeholder="チーム名" class="t-name" maxlength="20">' +
            '<input type="number" placeholder="投手力" class="t-pitcher" step="0.1">' +
            '<input type="number" placeholder="攻撃力" class="t-attack" step="0.1">' +
            '</div>';
    }).join('');
    document.getElementById('confirmBtn').style.display = 'inline-block';
}

function confirmTeams() {
    const names = Array.from(document.querySelectorAll('.t-name'));
    const pitchers = Array.from(document.querySelectorAll('.t-pitcher'));
    const attacks = Array.from(document.querySelectorAll('.t-attack'));

    const teams = [];
    for (let i = 0; i < names.length; i++) {
        const name = names[i].value.trim();
        const pitcher = parseFloat(pitchers[i].value);
        const attack = parseFloat(attacks[i].value);
        if (!name || isNaN(pitcher) || isNaN(attack)) {
            alert((i + 1) + '番目のチームの入力が不完全です');
            return;
        }
        teams.push({ name: name, pitcher: pitcher, attack: attack });
    }
    applyTeams(teams);
}

// 4文字超のチームがあれば略称画面へ、なければそのままマッチ画面へ
function applyTeams(teams) {
    const longTeams = teams.filter(function(t) { return t.name.length > CONFIG.MAX_TEAM_NAME_LEN; });
    if (longTeams.length > 0) {
        state.pendingTeams = teams;
        showRenameScreen(longTeams);
    } else {
        finalizeTeams(teams);
    }
}

// ===== SCREEN 1.5: RENAME =====

function showRenameScreen(longTeams) {
    const div = document.getElementById('renameFields');
    div.innerHTML = longTeams.map(function(t) {
        return '<div class="rename-row">' +
            '<span class="rename-orig">' + t.name + '</span>' +
            '<span class="rename-arrow">→</span>' +
            '<input type="text" class="rename-input" maxlength="' + CONFIG.MAX_TEAM_NAME_LEN + '" placeholder="' + CONFIG.MAX_TEAM_NAME_LEN + '文字以内" data-orig="' + t.name + '">' +
            '</div>';
    }).join('');
    document.getElementById('renameBulkInput').value = '';
    showScreen('renameScreen');
}

function loadRenameBulk() {
    const raw = document.getElementById('renameBulkInput').value.trim();
    if (!raw) return;
    const lines = raw.split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l; });
    const inputs = Array.from(document.querySelectorAll('.rename-input'));
    lines.forEach(function(line, i) {
        if (i < inputs.length) inputs[i].value = line;
    });
}

function confirmRenames() {
    const inputs = Array.from(document.querySelectorAll('.rename-input'));
    const teams = state.pendingTeams;
    for (let i = 0; i < inputs.length; i++) {
        const shortName = inputs[i].value.trim();
        const origName = inputs[i].dataset.orig;
        if (!shortName) { alert(origName + ' の略称を入力してください'); return; }
        if (shortName.length > CONFIG.MAX_TEAM_NAME_LEN) { alert('"' + shortName + '" は' + CONFIG.MAX_TEAM_NAME_LEN + '文字以内にしてください'); return; }
        const team = teams.find(function(t) { return t.name === origName; });
        if (team) { team.fullName = team.name; team.name = shortName; }
    }
    finalizeTeams(teams);
}

function finalizeTeams(teams) {
    state.teams = teams;
    state.pendingTeams = null;
    state.history = {};
    teams.forEach(function(t) { t.fullName = t.fullName || t.name; state.history[t.name] = []; });

    // datalist を更新
    document.getElementById('teamList').innerHTML = teams.map(function(t) {
        return '<option value="' + t.name + '">';
    }).join('');

    // 初期値をセット
    document.getElementById('senkouSelect').value = teams[0].name;
    if (teams.length >= 2) {
        document.getElementById('koukouSelect').value = teams[1].name;
    }

    updateHistory();
    showScreen('matchScreen');
}

// ===== SCREEN 2: MATCH SETUP =====
function buildHistoryInningTable(m, myName) {
    var myS = m.myScores, oppS = m.oppScores;
    var cols = myS.length;
    var hdr = '<tr><th class="mi-name"></th>';
    for (var i = 0; i < cols; i++) hdr += '<th>' + (i + 1) + '</th>';
    hdr += '<th class="mi-r">R</th></tr>';

    function makeRow(name, scores, total, isKoukou) {
        var cells = '<td class="mi-name">' + padName4(name) + '</td>';
        var lastIdx = scores.length - 1;
        scores.forEach(function(v, idx) {
            if (v === null) {
                cells += '<td class="mi-cell">x</td>';
            } else if (isKoukou && m.walkOff && idx === lastIdx) {
                cells += '<td class="mi-cell">' + v + '<span class="wx">×</span></td>';
            } else {
                cells += '<td class="mi-cell">' + v + '</td>';
            }
        });
        cells += '<td class="mi-r">' + total + '</td>';
        return '<tr>' + cells + '</tr>';
    }

    var oppShort = m.opponentShort || m.opponent;
    var rows = m.iAmKoukou
        ? makeRow(oppShort, oppS, m.opp, false) + makeRow(myName, myS, m.own, true)
        : makeRow(myName, myS, m.own, false) + makeRow(oppShort, oppS, m.opp, true);

    return '<div style="overflow-x:auto;margin-top:4px">' +
           '<table class="inning-table"><thead>' + hdr + '</thead><tbody>' + rows + '</tbody></table>' +
           '</div>';
}

function updateHistory() {
    const div = document.getElementById('historyDisplay');
    const sName = document.getElementById('senkouSelect').value;
    const kName = document.getElementById('koukouSelect').value;
    const selected = [sName, kName].filter(function(n) { return n; });
    const entries = Object.entries(state.history).filter(function(e) {
        return selected.indexOf(e[0]) !== -1 && e[1].length > 0;
    });
    if (!entries.length) { div.innerHTML = ''; return; }
    div.innerHTML = entries.map(function(e) {
        const name = e[0], matches = e[1];
        const displayName = (matches[0] && matches[0].myFullName) || name;
        const cutoff = Math.max(0, matches.length - CONFIG.HISTORY_INNING_COUNT);
        function scoreLine(m) {
            var wx = '<span class="wx">×</span>';
            var left  = m.own + (m.walkOff && m.iAmKoukou  ? wx : '');
            var right = m.opp + (m.walkOff && !m.iAmKoukou ? wx : '');
            return (m.myFullName || name) + ' ' + left + '-' + right + '  ' + m.opponent;
        }
        const olderLines = matches.slice(0, cutoff).map(scoreLine);
        const recentBlocks = matches.slice(cutoff).map(function(m) {
            const line = scoreLine(m);
            return m.myScores ? line + buildHistoryInningTable(m, name) : line;
        });
        const body = olderLines.concat(recentBlocks).join('<br>');
        return '<div class="history-block"><strong>' + displayName + 'の勝ち上がり</strong><br>' + body + '</div>';
    }).join('');
}

function startMatch() {
    const sName = document.getElementById('senkouSelect').value;
    const kName = document.getElementById('koukouSelect').value;
    if (sName === kName) { alert('異なるチームを選択してください'); return; }
    let t1 = state.teams.find(function(t) { return t.name === sName; });
    let t2 = state.teams.find(function(t) { return t.name === kName; });
    const matchCount = parseInt(document.getElementById('matchCountInput').value) || 1;

    if (matchCount === 1) {
        if (_matchRunning) return;
        if (Math.random() < 0.5) { var tmp = t1; t1 = t2; t2 = tmp; }
        // 前の stepResolve を破棄
        _stepResolve = null;
        document.getElementById('stepBtn').style.display = 'none';
        runSingleMatch(t1, t2);
    } else {
        runMultiMatch(t1, t2, matchCount);
    }
}

// ===== SCREEN 3: SINGLE MATCH (ANIMATED SCOREBOARD) =====
var NUM_COLS = CONFIG.NUM_COLS;
var _matchRunning = false;

function scaleBoard() {
    const wrap = document.querySelector('.sb-wrap');
    const table = document.getElementById('scoreboardTable');
    if (!wrap || !table) return;
    table.style.transform = '';
    wrap.style.height = '';
    const available = wrap.clientWidth;
    const natural = table.scrollWidth;
    if (natural > available && available > 0) {
        const scale = available / natural;
        table.style.transform = 'scale(' + scale + ')';
        wrap.style.height = (table.offsetHeight * scale) + 'px';
    }
}

window.addEventListener('resize', scaleBoard);

function initBoard(sName, kName) {
    const hdr = document.getElementById('headerRow');
    let hdrHtml = '<th class="name-col"></th>';
    for (let i = 0; i < NUM_COLS; i++) {
        hdrHtml += '<th id="hdr' + i + '" style="width:' + CONFIG.SB_COL_INNING_W + 'px">' + (i + 1) + '</th>';
    }
    hdrHtml += '<th class="r-col" style="width:' + CONFIG.SB_COL_R_W + 'px">R</th>';
    hdr.innerHTML = hdrHtml;

    [['rowS', 'S', sName], ['rowK', 'K', kName]].forEach(function(info) {
        const rowId = info[0], pfx = info[1], name = info[2];
        let html = '<td class="team-name">' + padName4(name) + '</td>';
        for (let i = 0; i < NUM_COLS; i++) {
            html += '<td class="score cell" id="c' + pfx + i + '" style="color:transparent">０</td>';
        }
        html += '<td class="score r-col" id="r' + pfx + '">０</td>';
        document.getElementById(rowId).innerHTML = html;
    });

    document.getElementById('resultMsg').textContent = '';
    document.getElementById('nextMatchBtn').style.display = 'none';
    scaleBoard();
}

async function runSingleMatch(t1, t2) {
    _matchRunning = true;
    const res = simulate(t1, t2, 0);
    const senkou = res.senkou, koukou = res.koukou;
    const sS = res.sS, sK = res.sK;
    const sumS = res.sumS, sumK = res.sumK;

    const stepMode = document.querySelector('input[name="dispMode"]:checked').value === 'step';
    showScreen('scoreboardScreen');
    initBoard(senkou.name, koukou.name);

    let runS = 0, runK = 0;

    for (let i = 0; i < sS.length; i++) {
        const col = i % NUM_COLS;

        if (i >= NUM_COLS) {
            document.getElementById('hdr' + col).textContent = i + 1;
            var cs = document.getElementById('cS' + col);
            cs.style.color = 'transparent'; cs.textContent = '０';
            var ck = document.getElementById('cK' + col);
            ck.style.color = 'transparent'; ck.textContent = '０';
        }

        if (stepMode) await waitForStep(); else await sleep(CONFIG.AUTO_SPEED_MS);
        runS += sS[i];
        var _cs = document.getElementById('cS' + col);
        _cs.style.color = ''; _cs.textContent = fmt(sS[i]);
        document.getElementById('rS').textContent = fmt(runS);

        if (stepMode) await waitForStep(); else await sleep(CONFIG.AUTO_SPEED_MS);
        const kv = sK[i];
        if (kv !== null && kv !== undefined) runK += kv;
        var _ck = document.getElementById('cK' + col);
        _ck.style.color = ''; _ck.textContent = fmt(kv);
        document.getElementById('rK').textContent = fmt(runK);
    }

    document.getElementById('stepBtn').style.display = 'none';

    // 後攻が最終打席で勝ち越したなら×を付加（9回・延長共通）
    if (!res.sayonara && sumK > sumS) {
        var lastIdx = sK.length - 1;
        var lastCol = lastIdx % NUM_COLS;
        var ckLast = document.getElementById('cK' + lastCol);
        ckLast.innerHTML = fmt(sK[lastIdx]) + '<span class="wx">×</span>';
    }

    const winner = sumS > sumK ? senkou.name : koukou.name;
    const ws = Math.max(sumS, sumK), ls = Math.min(sumS, sumK);
    document.getElementById('resultMsg').textContent = winner + ' 勝利  ' + ws + ' - ' + ls;
    document.getElementById('nextMatchBtn').style.display = 'inline-block';
    _matchRunning = false;

    var walkOff = !res.sayonara && sumK > sumS;
    if (state.history[senkou.name]) {
        state.history[senkou.name].push({ own: sumS, opp: sumK, opponent: koukou.fullName, opponentShort: koukou.name, myFullName: senkou.fullName,
            myScores: sS.slice(), oppScores: sK.slice(), iAmKoukou: false,
            sayonara: res.sayonara, walkOff: walkOff });
    }
    if (state.history[koukou.name]) {
        state.history[koukou.name].push({ own: sumK, opp: sumS, opponent: senkou.fullName, opponentShort: senkou.name, myFullName: koukou.fullName,
            myScores: sK.slice(), oppScores: sS.slice(), iAmKoukou: true,
            sayonara: res.sayonara, walkOff: walkOff });
    }
}

// ===== SCREEN 4: MULTI MATCH =====

function buildInningTable(r) {
    const cols = r.sS.length;
    // 9回裏でサヨナラ勝ち: 延長なし・sayonaraフラグなし・後攻が勝利
    const walkOff = cols === 9 && !r.sayonara && r.sumK > r.sumS;

    let hdr = '<tr><th class="mi-name"></th>';
    for (let i = 0; i < cols; i++) hdr += '<th>' + (i + 1) + '</th>';
    hdr += '<th class="mi-r">R</th></tr>';

    function makeRow(name, scores, total, isKoukou) {
        let cells = '<td class="mi-name">' + padName4(name) + '</td>';
        var lastIdx = scores.length - 1;
        scores.forEach(function(v, idx) {
            if (v === null) {
                cells += '<td class="mi-cell null-cell">x</td>';
            } else if (isKoukou && walkOff && idx === lastIdx) {
                cells += '<td class="mi-cell walk-off">' + v + '<span class="wx">×</span></td>';
            } else {
                cells += '<td class="mi-cell">' + v + '</td>';
            }
        });
        cells += '<td class="mi-r">' + total + '</td>';
        return '<tr>' + cells + '</tr>';
    }

    return '<div class="inning-wrap"><table class="inning-table"><thead>' + hdr + '</thead><tbody>' +
        makeRow(r.senkou.name, r.sS, r.sumS, false) +
        makeRow(r.koukou.name, r.sK, r.sumK, true) +
        '</tbody></table></div>';
}

function runMultiMatch(t1, t2, matchCount) {
    let w = 0, l = 0, d = 0;
    let total1 = 0, total2 = 0;
    let streak = 0, maxWin = 0, maxLose = 0;
    const matchBlocks = [];

    for (let i = 0; i < matchCount; i++) {
        const r = simulate(t1, t2, i, true);
        const sc1 = i % 2 === 0 ? r.sumS : r.sumK;
        const sc2 = i % 2 === 0 ? r.sumK : r.sumS;
        total1 += sc1; total2 += sc2;

        let result;
        if (sc1 > sc2) {
            w++; streak = streak >= 0 ? streak + 1 : 1;
            if (streak > maxWin) maxWin = streak;
            result = 'win';
        } else if (sc1 < sc2) {
            l++; streak = streak <= 0 ? streak - 1 : -1;
            if (streak < maxLose) maxLose = streak;
            result = 'lose';
        } else {
            d++; streak = 0; result = 'draw';
        }

        const walkOffMatch = r.sS.length === 9 && !r.sayonara && r.sumK > r.sumS;
        const labels = { win: '勝', lose: '負', draw: '分' };
        const label = labels[result];

        // t1を常に左、t2を常に右に固定。×は後攻チームの得点の後
        const t1IsKoukou = (i % 2 !== 0);
        const leftScore  = sc1 + (walkOffMatch && t1IsKoukou  ? '<span class="wx">×</span>' : '');
        const rightScore = sc2 + (walkOffMatch && !t1IsKoukou ? '<span class="wx">×</span>' : '');

        matchBlocks.push(
            '<div class="match-block ' + result + '">' +
            '<div class="match-header">' +
            '<span class="match-num">第' + (i + 1) + '試合</span>' +
            '<span class="match-score">' + (t1.fullName||t1.name) + '  ' + leftScore + '-' + rightScore + '  ' + (t2.fullName||t2.name) + '</span>' +
            '<span class="match-result ' + result + '">' + label + '</span>' +
            '</div>' +
            buildInningTable(r) +
            '</div>'
        );
    }

    const diff = total1 - total2;
    document.getElementById('resultsContent').innerHTML =
        '<h3>' + (t1.fullName||t1.name) + ' vs ' + (t2.fullName||t2.name) + '</h3>' +
        '<div class="summary">' +
        '<p>' + (t1.fullName||t1.name) + '  ' + w + '勝 ' + d + '分 ' + l + '敗  ' + (t2.fullName||t2.name) + '</p>' +
        '<p>' + (t1.fullName||t1.name) + ' 合計 ' + total1 + '-' + total2 + ' ' + (t2.fullName||t2.name) +
        '  (得失点差: ' + (diff >= 0 ? '+' : '') + diff + ')</p>' +
        '<p>' + (t1.fullName||t1.name) + ' 最多連勝: ' + maxWin + '</p>' +
        '</div>' +
        '<div class="match-list">' + matchBlocks.join('') + '</div>';

    showScreen('resultsScreen');
}

function backToMatch() {
    updateHistory();
    showScreen('matchScreen');
}
