import { expect, test } from 'vitest';
import { isPhone } from '../../../src/features/options/preferenceStorage.js';
test('phone eligibility uses mobile user agent independent of width and excludes tablets',()=>{
 expect(isPhone('Mozilla iPhone')).toBe(true); expect(isPhone('Mozilla iPod')).toBe(true); expect(isPhone('Mozilla Android Mobile')).toBe(true); expect(isPhone('Mozilla Android Tablet')).toBe(false); expect(isPhone('Mozilla iPad')).toBe(false); expect(isPhone('Mozilla desktop')).toBe(false);
});
import { createPreferences, defaults } from '../../../src/features/options/preferenceStorage.js';
test('restores bounded valid preferences and rejects invalid records',()=>{
 const storage={getItem:()=>JSON.stringify({version:1,categories:['food'],currencies:['USD'],mode:'fixed',fixed:'USD',lastUsed:'KZT'}),setItem:()=>{},removeItem:()=>{}};
 expect(createPreferences(storage).read()).toEqual({version:1,categories:['food'],currencies:['USD'],mode:'fixed',fixed:'USD',lastUsed:'KZT',categoryMode:'remember'});
 expect(createPreferences({...storage,getItem:()=>'{bad'}).read()).toEqual(defaults());
 expect(createPreferences({...storage,getItem:()=>JSON.stringify({version:2})}).read()).toEqual(defaults());
});
test('writes only the preference record, resets it and reports storage failure',()=>{
 const calls: string[]=[]; const storage={getItem:()=>null,setItem:(key:string)=>{calls.push(key);},removeItem:(key:string)=>{calls.push(key);}}; const adapter=createPreferences(storage);
 expect(adapter.save({...defaults(),categories:['food']})).toBe(true);expect(adapter.reset()).toBe(true);expect(calls).toEqual(['expences-record.expense-preferences','expences-record.expense-preferences']);
 expect(createPreferences(null).save(defaults())).toBe(false);expect(createPreferences(null).reset()).toBe(false);
});

test('rejects a non-string mode even when coercion resembles a valid mode',()=>{
 const storage={getItem:()=>JSON.stringify({version:1,categories:[],currencies:[],mode:['ask']}),setItem:()=>{},removeItem:()=>{}};
 expect(createPreferences(storage).read()).toEqual(defaults());
});
test('bounds records and safely handles blocked storage',()=>{
 const invalidRecords=[{...defaults(),categories:Array.from({length:129},(_,i)=>`item-${i}`)},{...defaults(),currencies:['usd']},{...defaults(),categories:['food','food']}];
 for(const value of invalidRecords){const store={getItem:()=>JSON.stringify(value),setItem:()=>{},removeItem:()=>{}};expect(createPreferences(store).read()).toEqual(defaults());expect(createPreferences(store).save(value)).toBe(false);}
 const blocked={getItem:()=>{throw new Error('blocked');},setItem:()=>{throw new Error('blocked');},removeItem:()=>{throw new Error('blocked');}};expect(createPreferences(blocked).read()).toEqual(defaults());expect(createPreferences(blocked).save(defaults())).toBe(false);expect(createPreferences(blocked).reset()).toBe(false);
 expect(createPreferences({getItem:()=> ' '.repeat(32769),setItem:()=>{},removeItem:()=>{}}).read()).toEqual(defaults());
});

test('validates category settings and migrates legacy records',()=>{
 const base={version:1,categories:['food'],currencies:['USD'],mode:'fixed',fixed:'USD'};
 const read=(v:unknown)=>createPreferences({getItem:()=>JSON.stringify(v),setItem:()=>{},removeItem:()=>{}}).read();
 expect(read(base)).toEqual({...base,categoryMode:'remember'});
 expect(read({...base,categoryMode:'fixed',fixedCategory:'food',lastUsedCategory:'travel'})).toEqual({...base,categoryMode:'fixed',fixedCategory:'food',lastUsedCategory:'travel'});
 expect(read({...base,categoryMode:'bad'})).toEqual(defaults());
 expect(read({...base,categoryMode:'fixed',fixedCategory:'INVALID'})).toEqual(defaults());
 expect(read({...base,categoryMode:'remember',lastUsedCategory:'bad id'})).toEqual(defaults());
});
