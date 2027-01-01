import {buildFrontierGrid} from './dungeon-navigation.js?v=fps49';

self.onmessage=({data:{mask,corridor,footprint}})=>{
  const grid=buildFrontierGrid(mask,corridor,footprint);
  const buffers=[grid.cells.buffer,grid.cellProgress.buffer];
  if(grid.interior)buffers.push(grid.interior.buffer);
  self.postMessage(grid,buffers);
};
