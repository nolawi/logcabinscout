// Build four-slide post packages from the plan. Run: npm run instagram:prepare -- [PLAN_ID...]
// Reads data/instagram-plan.json, public/listings.json and post history; writes data/instagram-queue.json, covers in
// public/social/instagram/covers/ and artifacts/. Network: listing pages and photos. Publishes nothing.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {instagramListingGallery} from './lib/instagram-listing-source.mjs';
import {renderInstagramCover} from './lib/social-cover.mjs';
import {buildInstagramCaption} from './lib/social-drafts.mjs';
const plans=JSON.parse(await readFile('data/instagram-plan.json','utf8')).posts;
const reviewed=JSON.parse(await readFile('public/listings.json','utf8'));
const history=JSON.parse(await readFile('data/instagram-post-history.json','utf8'));
const requested=process.argv.slice(2);
if(requested.some(id=>!plans.some(p=>p.id===id)))throw new Error('Unknown queue ID.');
let previous;
try { previous=JSON.parse(await readFile('data/instagram-queue.json','utf8')); } catch(error) { if(error.code!=='ENOENT')throw error;previous={version:1,posts:[]}; }
await mkdir('public/social/instagram/covers',{recursive:true});
for(const plan of plans.filter(p=>!requested.length||requested.includes(p.id))) {
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(plan.id))throw new Error('Invalid queue ID.');
 if(history.posts.some(p=>p.listingId===plan.listingId)){console.log(`Skipped posted property: ${plan.id}`);continue;}
 const row = reviewed.find(p => p.id === plan.listingId)
  ?? previous.posts.find(p => p.id === plan.id && p.listing.id === plan.listingId)?.listing;
 if (!row) throw new Error(`Missing reviewed listing: ${plan.id}`);
 const html=execFileSync('curl',['--fail','--silent','--show-error','--location','--proto','=https','--proto-redir','=https','--max-time','30',row.listingUrl],{encoding:'utf8',maxBuffer:15*1024*1024});
 const source=instagramListingGallery(html,row.listingUrl);
 if (source.listing.id !== row.id) throw new Error(`Source identity changed: ${plan.id}`);
 const listing={...row,price:source.listing.price,acreage:source.listing.acreage,bedrooms:source.listing.bedrooms,bathrooms:source.listing.bathrooms,squareFeet:source.listing.squareFeet};
 const roles=['cover','exterior','land','interior'];
 const selected=roles.map(role=>source.photos[plan.photoIndexes[role]]);
 if(selected.some(x=>!x)||new Set(selected).size!==4)throw new Error(`Four distinct gallery selections required: ${plan.id}`);
 const output=`artifacts/instagram-queue/${plan.id}`;await mkdir(output,{recursive:true});
 const imageUrls = [];
 for (const [index, sourceUrl] of selected.entries()) {
  const webp = new URL(sourceUrl).pathname.toLowerCase().endsWith('.webp');
  if (index !== 0 && !webp) {
   imageUrls.push(sourceUrl);
   continue;
  }
  const photo=execFileSync('curl',['--fail','--silent','--show-error','--proto','=https','--max-time','25','--max-filesize','15000000',sourceUrl],{maxBuffer:15*1024*1024});
  const jpeg = photo[0] === 255 && photo[1] === 216;
  const validWebp = photo.toString('ascii',0,4) === 'RIFF' && photo.toString('ascii',8,12) === 'WEBP';
  if (webp ? !validWebp : !jpeg) throw new Error(`Unexpected photo format: ${plan.id} / ${roles[index]}`);
  const photoData = `data:image/${webp ? 'webp' : 'jpeg'};base64,${photo.toString('base64')}`;
  const file = `${output}/${roles[index]}`;
  const html = index === 0
   ? renderInstagramCover({location:plan.coverLocation,price:listing.price,photoData})
   : `<!doctype html><html><body style="margin:0"><figure style="margin:0;width:1280px"><img style="display:block;width:100%;height:auto" src="${photoData}" alt=""></figure></body></html>`;
  await writeFile(file+'.html',html);
  const mode = index === 0 ? [] : ['--plain'];
  execFileSync('python',['scripts/render-instagram-cover.py',file+'.html',file+'.jpg',...mode],{stdio:'inherit',timeout:90000});
  const image=await readFile(file+'.jpg');
  const filename=`${createHash('sha256').update(image).digest('hex').slice(0,20)}.jpg`;
  await writeFile(`public/social/instagram/covers/${filename}`,image);
  imageUrls.push(`https://raw.githubusercontent.com/nolawi/logcabinscout/main/public/social/instagram/covers/${filename}`);
 }
 const caption=buildInstagramCaption({...listing,socialNotes:plan.notes},{headline:plan.headline,extraTag:plan.extraTag});
 const post={id:plan.id,headline:plan.headline,checkedAt:new Date().toISOString(),listing,caption,slides:roles.map((role,i)=>({role,sourceUrl:selected[i],imageUrl:imageUrls[i]}))};
 await writeFile(`${output}/caption.txt`,caption+'\n');await writeFile(`${output}/post.json`,JSON.stringify(post,null,2)+'\n');
 previous.posts=previous.posts.filter(p=>p.id!==post.id);previous.posts.push(post);
 console.log(`Ready: ${post.id} — ${listing.location} — $${listing.price}`);
}
previous.posts.sort((a,b)=>plans.findIndex(p=>p.id===a.id)-plans.findIndex(p=>p.id===b.id));
await writeFile('data/instagram-queue.json',JSON.stringify(previous,null,2)+'\n');
console.log('Queue packages saved. Nothing published.');
