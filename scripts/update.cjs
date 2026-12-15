const fs=require('node:fs');
const {parseCalendar,through}=require('../web/update');
const csv=new TextDecoder('shift_jis',{fatal:true}).decode(fs.readFileSync(process.argv[2]));
const data=parseCalendar(csv,require('../web/holidays'));
const input=Object.keys(data).sort().map(key=>key+'\t'+data[key]).join('\n');
require('node:child_process').execFileSync('cargo',['run','--locked','--','--update'],{input});
console.log('RJSON verified through',through(data));
