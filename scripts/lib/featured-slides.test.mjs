import test from 'node:test';
import assert from 'node:assert/strict';
import {renderFeaturedSlides,buildFeaturedCaption,featuredFacts} from './featured-slides.mjs';
const photoData='data:image/jpeg;base64,AAAA';
const listing={title:'1 Main St',location:'Town, VA',price:500000,bedrooms:2,bathrooms:1,squareFeet:764,acreage:62.62,listingUrl:'https://example.com/l'};
const slides=n=>Array.from({length:n},(_,i)=>({photoData,label:`Room ${i}`}));
test('featured slides render a cover plus numbered, labelled photo slides',()=>{
 const pages=renderFeaturedSlides({listing,headline:'Old <Cabin>',where:'Town, Virginia',slides:slides(5)});
 assert.equal(pages.length,5);assert.match(pages[0],/\$500,000/);assert.match(pages[0],/Old &lt;Cabin&gt;/);assert.match(pages[2],/03 \/ 05/);assert.match(pages[2],/Room 2/);
});
test('featured slides reject short or long carousels, missing photos and labels',()=>{
 for(const n of [4,11])assert.throws(()=>renderFeaturedSlides({listing,headline:'H',where:'W',slides:slides(n)}),/5–10/);
 const bad=slides(5);bad[1].label='';assert.throws(()=>renderFeaturedSlides({listing,headline:'H',where:'W',slides:bad}),/label/);
 const nophoto=slides(5);nophoto[0].photoData='https://x';assert.throws(()=>renderFeaturedSlides({listing,headline:'H',where:'W',slides:nophoto}),/photograph/);
});
test('featured caption names the format, facts, link and credit',()=>{
 const c=buildFeaturedCaption({listing,headline:'H',story:'A story.',credit:'Broker.'});
 assert.match(c,/^★ FEATURED CABIN\nH/);assert.ok(c.includes(listing.listingUrl));assert.match(c,/#FeaturedCabin/);assert.match(c,/Photos: Broker\.$/);
 assert.equal(featuredFacts(listing),'2 beds · 1 bath · 764 sq ft · 62.62 acres');
});
