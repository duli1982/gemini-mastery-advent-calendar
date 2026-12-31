import {mkdirSync,writeFileSync} from 'node:fs';
import {createAdventWorkbook,adventBookName,type AdventBook} from '../src/lib/adventWorkbook';
mkdirSync('output/pdf',{recursive:true});for(const kind of ['practice','work'] as AdventBook[]){const doc=createAdventWorkbook(kind);const path='output/pdf/'+adventBookName(kind);writeFileSync(path,Buffer.from(doc.output('arraybuffer')));console.log(path+': '+doc.getNumberOfPages()+' pages');}
