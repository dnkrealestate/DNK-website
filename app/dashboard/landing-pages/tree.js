import {uid} from "./templates";

export function locate(nodes,id,parent=null,depth=1){
  for(const [index,node] of nodes.entries()){
    if(node.id===id)return {node,parent,index,depth};
    if(node.type==="container"){
      const found=locate(node.items,id,node,depth+1);
      if(found)return found;
    }
  }
}
export function updateNode(nodes,id,fn){
  return nodes.map(node=>{
    if(node.id===id)return fn(node);
    return node.type==="container"?{...node,items:updateNode(node.items,id,fn)}:node;
  });
}
export function cloneNode(node){
  const copy={...node,id:uid()};
  if(node.type==="container")copy.items=node.items.map(cloneNode);
  return copy;
}
export function depthOf(node){
  return node.type!=="container"?0:1+Math.max(0,...node.items.map(depthOf));
}
