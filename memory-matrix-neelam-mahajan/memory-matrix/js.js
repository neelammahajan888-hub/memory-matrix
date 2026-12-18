(() => {
  const $ = id => document.getElementById(id);
  const board = $('board'), difficulty = $('difficulty');
  let size = 4, sequence = [], selected = new Set(), round = 1, score = 0, tries = 3;
  let phase = 'idle', seconds = 0, clock = null, best = Number(localStorage.getItem('memoryMatrixBest') || 0);
  $('bestScore').textContent = best;
  const cells = () => [...board.children];
  function updateStats() {
    $('round').textContent = round; $('score').textContent = score; $('tries').textContent = tries;
    $('timer').textContent = `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
    $('progressFill').style.width = `${sequence.length ? selected.size / sequence.length * 100 : 0}%`;
  }
  function buildBoard() {
    board.innerHTML = ''; board.style.gridTemplateColumns = `repeat(${size},minmax(0,1fr))`;
    for (let i=0;i<size*size;i++) {
      const b=document.createElement('button'); b.className='cell'; b.type='button'; b.setAttribute('aria-label',`Square ${i+1}`);
      b.addEventListener('click',()=>pick(i,b)); board.appendChild(b);
    }
  }
  function startClock() {
    clearInterval(clock); clock=setInterval(()=>{seconds++;updateStats()},1000);
  }
  function startRound() {
    phase='show'; selected.clear(); sequence=[];
    const count=Math.min(size+round-1,size*size-2);
    while(sequence.length<count){const n=Math.floor(Math.random()*size*size);if(!sequence.includes(n))sequence.push(n)}
    cells().forEach(c=>{c.disabled=true;c.className='cell'});
    $('hint').textContent='Memorize the highlighted squares…';
    $('heading').textContent=`Round ${round}`;
    sequence.forEach(n=>cells()[n].classList.add('active'));
    $('startBtn').disabled=true; updateStats();
    setTimeout(()=>{cells().forEach(c=>c.classList.remove('active'));cells().forEach(c=>c.disabled=false);phase='pick';$('hint').textContent='Now select every square that was highlighted.'},Math.max(1100,2100-round*70));
  }
  function pick(index,cell) {
    if(phase!=='pick'||selected.has(index))return;
    selected.add(index);
    if(sequence.includes(index)){
      cell.classList.add('correct');cell.disabled=true;score+=10; $('hint').textContent='Correct — keep going!';
      if(selected.size===sequence.length){score+=round*5;round++;$('hint').textContent='Perfect! Get ready for the next round.';updateStats();phase='between';setTimeout(startRound,900)}
    }else{
      cell.classList.add('wrong');tries--;score=Math.max(0,score-5);cell.disabled=true;$('hint').textContent='Not quite. Try another square.';
      if(tries<=0){finish(false)}
    }
    updateStats();
  }
  function finish(won) {
    phase='over';clearInterval(clock);cells().forEach(c=>c.disabled=true);
    if(score>best){best=score;localStorage.setItem('memoryMatrixBest',String(best));$('bestScore').textContent=best}
    $('heading').textContent=won?'Excellent memory!':'Game over';
    $('hint').textContent=`${won?'You completed the game.':'No tries left.'} Final score: ${score}. Press Play again to restart.`;
    $('startBtn').disabled=false;$('startBtn').textContent='Play again';
  }
  function reset() {
    clearInterval(clock);size=Number(difficulty.value);round=1;score=0;tries=3;seconds=0;phase='idle';sequence=[];selected.clear();
    buildBoard();$('heading').textContent='Train your visual memory';$('hint').textContent='Press Start game when you are ready.';
    $('startBtn').disabled=false;$('startBtn').textContent='Start game';updateStats();
  }
  $('startBtn').addEventListener('click',()=>{if(phase==='idle'||phase==='over'){reset();startClock()}startRound()});
  $('resetBtn').addEventListener('click',reset);
  difficulty.addEventListener('change',reset);
  reset();
})();