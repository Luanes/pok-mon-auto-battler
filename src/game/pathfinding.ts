interface Cell { row: number; col: number }
/** Breadth-first search to any reachable attack position, including lateral/backward detours. */
export function nextCombatStep(start: Cell, enemies: Cell[], range: number, rows: number, cols: number, occupied: (r: number,c: number)=>boolean, distance: (r1:number,c1:number,r2:number,c2:number)=>number): Cell | null {
  const queue: {cell: Cell; first: Cell | null}[]=[{cell:start,first:null}];
  const visited=new Set([`${start.row},${start.col}`]);
  for(let i=0;i<queue.length;i++) {
    const {cell,first}=queue[i];
    if(first && enemies.some(e=>distance(cell.row,cell.col,e.row,e.col)<=range)) return first;
    const neighbors: Cell[]=[];
    for(let r=cell.row-1;r<=cell.row+1;r++) for(let c=cell.col-1;c<=cell.col+1;c++) {
      if(r<0||r>=rows||c<0||c>=cols||distance(cell.row,cell.col,r,c)!==1||occupied(r,c)||visited.has(`${r},${c}`)) continue;
      neighbors.push({row:r,col:c});
    }
    neighbors.sort((a,b)=>Math.min(...enemies.map(e=>distance(a.row,a.col,e.row,e.col)))-Math.min(...enemies.map(e=>distance(b.row,b.col,e.row,e.col)))||a.row-b.row||a.col-b.col);
    for(const cell of neighbors) {visited.add(`${cell.row},${cell.col}`); queue.push({cell,first:first??cell});}
  }
  return null;
}