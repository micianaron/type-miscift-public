const movie=document.querySelector('.watch video')
const cues=document.querySelectorAll('.cue button')
const source=movie.src
let jumpTo=null
function canSeek(){
  return movie.seekable.length && movie.seekable.end(0)>=movie.duration-0.1
}
function jump(seconds){
  movie.currentTime=seconds
  movie.play().catch(()=>movie.focus())
}
// Some static hosts return a complete MP4 with no seekable ranges.
// Use an in-memory copy for these short clips, retaining the public source in HTML.
async function prepare(){
  if(canSeek() || !/^https?:/.test(source))return
  try{
    const response=await fetch(source)
    if(!response.ok)return
    const clip=await response.blob()
    if(canSeek() || !clip.size || clip.type!=='video/mp4')return
    const resume=movie.currentTime
    const playing=!movie.paused
    const url=URL.createObjectURL(clip)
    movie.addEventListener('loadedmetadata',()=>{
      if(jumpTo!==null)jump(jumpTo)
      else if(playing)jump(resume)
      else if(resume)movie.currentTime=resume
      jumpTo=null
    },{once:true})
    movie.addEventListener('error',()=>{
      URL.revokeObjectURL(url)
      movie.src=source
    },{once:true})
    movie.src=url
    movie.load()
  }catch{/* Leave native playback available if fetching a copy fails. */}
}
if(movie.readyState>=1)prepare()
else movie.addEventListener('loadedmetadata',prepare,{once:true})
for(const cue of cues)cue.onclick=()=>{
  const seconds=Number(cue.dataset.time)
  jumpTo=canSeek()?null:seconds
  movie.scrollIntoView({block:'center'})
  jump(seconds)
}
movie.addEventListener('timeupdate',()=>{
 for(const cue of cues)cue.setAttribute('aria-current',String(Math.floor(movie.currentTime/7)===Number(cue.dataset.time)/7))
})
