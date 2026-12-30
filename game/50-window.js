// Wide is a wider lens on a room. The atlas grid, feet and serialized camera
// track remain in 960-unit cells. UI coordinates have a separate origin.
let wideView=false;
try{wideView=localStorage.getItem('hwm.panorama')==='1'}catch{}
function frameWidth(){
 return wideView&&place!=='title'&&mode!=='end'&&rooms[place]?.wide>=1280?1280:W
}
function leftEdge(){
 const width=frameWidth();
 return width===W?cam:clamp(cam-(width-W)/2,0,span()-width)
}
const uiOrigin=()=>(frameWidth()-W)/2;
let panelWidth=W;
function fitPanel(capture=true){
 const width=frameWidth();
 if(panelWidth!==width){
   panelWidth=width;
   c.parentElement.style.setProperty('--ratio',String(width/H));
   c.style.aspectRatio=width+'/'+H
 }
 detail.begin(capture)
}
function changeLens(){
 wideView=!wideView;resetSight();fitPanel();infoUpdate();
 try{localStorage.setItem('hwm.panorama',wideView?'1':'0')}catch{}
 beep('move')
}
function cameraButton(){
 btn((wideView?'4/3':'Wide')+(wasTouch?'':controller?' LB':' B'),249,647,108,33,false,changeLens,2)
}
window.addEventListener('keydown',e=>{
 if(e.code!=='KeyB'||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 if(mode==='play'||mode==='pause'||mode==='title'){
   changeLens();
   if(mode==='play')note(wideView?'Wide lens':'Classic lens')
 }
});
