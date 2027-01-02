import {buildFrontierGrid} from './dungeon-navigation.js?v=wk2-fps49';

self.onmessage=({data:{mask,corridor,footprint,gate}})=>{
  const grid=buildFrontierGrid(mask,corridor,footprint,gate);
  const buffers=[grid.cells.buffer,grid.cellProgress.buffer];
  if(grid.interior)buffers.push(grid.interior.buffer);
  self.postMessage(grid,buffers);
};
