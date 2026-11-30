import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeJson, structuredData, cabinMeta, cabinStructuredData, SITE_URL } from '../../src/lib/seo.mjs';
const collection=graph=>graph.find(node=>node['@type']==='CollectionPage');
test('embedded feed and structured data cannot close their script element',()=>{
  const value={title:'</script><script>alert("x")</script>&'};
  const json=serializeJson(value);
  assert.equal(json.includes('<'),false);
  assert.equal(json.includes('>'),false);
  assert.equal(json.includes('&'),false);
  assert.deepEqual(JSON.parse(json),value);
});
test('collection schema lists the generated cabin pages without inventing offers',()=>{
  const rows=[{title:'A log cabin',location:'Example, Colorado',listingUrl:'https://example.com/listing'}];
  const graph=structuredData(rows)['@graph'];
  assert.ok(graph.some(node=>node['@type']==='WebSite'));
  assert.ok(graph.some(node=>node['@type']==='Organization'&&node.sameAs.includes('https://www.instagram.com/logcabinscout/')));
  assert.equal(collection(graph).url,SITE_URL);
  assert.equal(collection(graph).mainEntity.numberOfItems,1);
  assert.equal(collection(graph).mainEntity.itemListElement[0].url,SITE_URL+'cabins/example-co-a-log-cabin/');
  assert.equal(JSON.stringify(graph).includes('Offer'),false);
});
test('empty collections produce truthful zero-item structured data',()=>{
  const list=collection(structuredData([])['@graph']).mainEntity;
  assert.equal(list.numberOfItems,0);
  assert.deepEqual(list.itemListElement,[]);
});

test('retained collection names distinguish sold homes without inventing sale offers',()=>{
 const graph=structuredData([{title:'Old cabin',location:'Virginia',statusLabel:'Sold',listingUrl:'https://example.com/old'}]);
 assert.match(collection(graph['@graph']).mainEntity.itemListElement[0].name,/Sold/);assert.equal(JSON.stringify(graph).includes('Offer'),false);
});

test('cabin pages get a readable title, canonical URL and listing schema; sold homes get no offer',()=>{
 const row={id:'z',title:'287 Dumas Rd',location:'Forsyth, Georgia',price:199900,acreage:5,bedrooms:4,bathrooms:2,squareFeet:1579,saleStatus:'active',listingUrl:'https://example.com/l',photo:{url:'https://example.com/p.jpg',alt:'Front exterior',credit:'GAMLS / Zillow'}};
 const meta=cabinMeta(row);
 assert.equal(meta.url,SITE_URL+'cabins/forsyth-ga-287-dumas-rd/');
 assert.equal(meta.title,'287 Dumas Rd, Forsyth, GA: Log Cabin for Sale | Log Cabin Scout');
 assert.match(meta.description,/\$199,900, 5 acres, 4 beds, 2 baths, 1,579 sq ft/);
 const listing=cabinStructuredData(row)['@graph'].find(node=>node['@type']==='RealEstateListing');
 assert.equal(listing.url,meta.url);assert.equal(listing.offers.price,199900);assert.equal(listing.image.creditText,'GAMLS / Zillow');
 const sold=cabinStructuredData({...row,saleStatus:'sold'})['@graph'].find(node=>node['@type']==='RealEstateListing');
 assert.equal(sold.offers,undefined);assert.ok(!cabinMeta({...row,saleStatus:'sold'}).title.includes('for Sale'));
});
