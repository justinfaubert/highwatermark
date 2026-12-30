// Wide is a wider lens on a room. The atlas grid, feet and serialized camera
// track remain in 960-unit cells. UI coordinates have a separate origin.
let wideView=true;
try{wideView=localStorage.getItem('hwm.panorama')!=='0'}catch{}
function frameWidth(){
 return wideView&&(place==='title'||mode!=='end'&&rooms[place]?.wide>=1280)?1280:W
}
function leftEdge(){
 const width=frameWidth();
 return width===W?cam:clamp(cam-(width-W)/2,0,span()-width)
}
const uiOrigin=()=>(frameWidth()-W)/2;
let panelWidth=c.width;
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
 btn((wideView?'4:3':'16:9')+(wasTouch?'':controller?' LB':' B'),249,647,108,33,false,changeLens,2)
}
window.addEventListener('keydown',e=>{
 if(e.code!=='KeyB'||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 if(mode==='play'||mode==='pause'||mode==='title'){
   changeLens();
   if(mode==='play')note(wideView?'Wide lens':'Classic lens')
 }
});

// A browser window may already be fullscreen (F11 or the Linux launcher).
// Entering a second fullscreen layer would make leaving it confusing.
const screenKey=document.getElementById('screen');
const fullWindow=matchMedia('(display-mode: fullscreen)');
const pageFull=()=>!!document.fullscreenElement;
function screenState(){
 const page=pageFull(),native=fullWindow.matches&&!page;
 screenKey.disabled=native||!page&&!document.fullscreenEnabled;
 const action=page?'Leave fullscreen':'Enter fullscreen';
 screenKey.title=action+' (F4 or Alt+Enter)';
 screenKey.setAttribute('aria-label',action);
 screenKey.querySelector('path').setAttribute('d',page?
  'M1 5H6V1 M12 1V5H17 M17 9H12V13 M6 13V9H1':
  'M1 5V1H6 M12 1H17V5 M17 9V13H12 M6 13H1V9')
}
async function toggleScreen(){
 c.focus({preventScroll:true});
 try{
   if(pageFull())await document.exitFullscreen();
   else if(!fullWindow.matches)await document.documentElement.requestFullscreen({navigationUI:'hide'})
 }catch{
   const help='Try F11 for fullscreen';
   if(mode==='play')note(help);
   else if(mode==='title'||mode==='pause')registerNotice(help,true)
 }
}
document.addEventListener('fullscreenchange',screenState);
fullWindow.addEventListener('change',screenState);
screenState();
screenKey.addEventListener('click',()=>{wake();toggleScreen()});
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.repeat)return;
 if(e.altKey?e.code==='Enter':e.code==='F4'){
   e.preventDefault();wake();toggleScreen()
 }
});
