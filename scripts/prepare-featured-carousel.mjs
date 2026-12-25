// Build a featured (framed 4:5, up to 10 slides) Instagram package from a plan entry with format "featured".
// Run: npm run instagram:featured -- PLAN_ID
// Downloads each photo, renders slides to public/social/instagram/featured/PLAN_ID/, and writes the queue entry.
// Network: listing photos. Publishes nothing.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {renderFeaturedSlides,buildFeaturedCaption} from './lib/featured-slides.mjs';
const id=process.argv[2];
const plan=JSON.parse(await readFile('data/instagram-plan.json','utf8')).posts.find(p=>p.id===id);
if(!plan||plan.format!=='featured')throw new Error('Choose a plan entry with format "featured".');
if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(plan.id))throw new Error('Invalid queue ID.');
const listing={...plan.listing,id:plan.listingId};
const work=`artifacts/featured/${id}`,out=`public/social/instagram/featured/${id}`;
await mkdir(work,{recursive:true});await mkdir(out,{recursive:true});
const slides=plan.slides.map((slide,i)=>{
 const photo=execFileSync('curl',['--fail','--silent','--show-error','--proto','=https','--max-time','25','--max-filesize','15000000',slide.sourceUrl],{maxBuffer:15*1024*1024});
 if(photo[0]!==255||photo[1]!==216)throw new Error(`Slide ${i+1} must be a JPEG.`);
 return {...slide,photoData:`data:image/jpeg;base64,${photo.toString('base64')}`};
});
const pages=renderFeaturedSlides({listing,headline:plan.headline,where:plan.where,slides});
const args=[];
for(const [i,html] of pages.entries()){const f=`${work}/${String(i+1).padStart(2,'0')}`;await writeFile(f+'.html',html);args.push(f+'.html',f+'.jpg');}
execFileSync('python',['scripts/render-featured-slides.py',...args],{stdio:'inherit',timeout:180000});
const imageUrls=[];
for(const [i] of pages.entries()){
 const image=await readFile(`${work}/${String(i+1).padStart(2,'0')}.jpg`);
 const name=`${String(i+1).padStart(2,'0')}-${createHash('sha256').update(image).digest('hex').slice(0,12)}.jpg`;
 await writeFile(`${out}/${name}`,image);
 imageUrls.push(`https://raw.githubusercontent.com/nolawi/logcabinscout/main/${out}/${name}`);
}
const caption=buildFeaturedCaption({listing,headline:plan.headline,story:plan.story,credit:plan.credit});
const post={id,format:'featured',headline:plan.headline,checkedAt:new Date().toISOString(),listing,caption,slides:plan.slides.map((s,i)=>({role:i===0?'cover':s.role,label:s.label,sourceUrl:s.sourceUrl,imageUrl:imageUrls[i]}))};
const queue=JSON.parse(await readFile('data/instagram-queue.json','utf8'));
queue.posts=queue.posts.filter(p=>p.id!==id);queue.posts.push(post);
await writeFile('data/instagram-queue.json',JSON.stringify(queue,null,2)+'\n');
console.log(`Featured package ready: ${id} (${imageUrls.length} slides). Nothing published.`);
